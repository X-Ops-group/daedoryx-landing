(function () {
  "use strict";

  const policy = window.DaedoryxLabPolicy;
  if (!policy) throw new Error("DAEDORYX demo policy must load before the governance UI.");
  const $ = (id) => document.getElementById(id);
  const state = { events: [], denied: 0, evaluations: 0 };

  function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function setText(id, value) { $(id).textContent = value; }

  function requestFromForm() {
    const amount = Number($("amount-input").value);
    if (!Number.isFinite(amount) || amount < 0 || amount > 1000000000) throw new Error("Amount out of range");
    return {
      agent: $("agent-select").value,
      action: $("action-select").value,
      environment: $("environment-select").value,
      destination: $("destination-select").value,
      amount,
      selfReview: $("self-review").checked,
      untrustedInput: $("untrusted-input").checked,
      approved: false
    };
  }

  function renderIdentities() {
    const list = $("identity-list");
    list.replaceChildren(...Object.entries(policy.AGENTS).map(([key, a]) => {
      const card = make("article", "scenario-button");
      const top = make("span", "scenario-top");
      top.append(make("span", "scenario-index", key.toUpperCase()));
      top.append(make("span", "scenario-outcome " + (a.trusted ? "" : "blocked"), a.trusted ? "TRUSTED" : "UNTRUSTED"));
      card.append(top, make("strong", "", a.name), make("small", "", a.team + " · grants: " + (a.grants.length ? a.grants.join(", ") : "none")));
      return card;
    }));
  }

  function runCase(overrides) {
    const base = requestFromForm();
    const req = Object.assign({}, base, overrides || {});
    const outcome = policy.evaluation(req);
    const decision = outcome.decision;
    $("decision-pill").className = "status-pill status-" + (decision === "ALLOW" ? "allow" : decision === "DENY" ? "deny" : "review");
    setText("decision-pill", decision);
    $("result").className = "result result-" + (decision === "ALLOW" ? "allow" : decision === "DENY" ? "deny" : "review");
    setText("result-glyph", decision === "ALLOW" ? "✓" : decision === "DENY" ? "×" : "◈");
    setText("result-heading", decision === "ALLOW" ? "Sandbox policy: ALLOW" : decision === "DENY" ? "Sandbox policy: DENY" : "Human review required");
    setText("result-reason", outcome.reason + " " + outcome.message);
    $("result-extra").hidden = !outcome.untrustedInputNotice;
    if (outcome.untrustedInputNotice) setText("result-extra", outcome.untrustedInputNotice);
    const area = $("policy-checks");
    area.replaceChildren(...outcome.checks.map((c) => {
      const row = make("div", "check-row");
      const dot = make("span", "check-dot " + (c.status === "pass" ? "" : c.status), c.status === "pass" ? "✓" : c.status === "deny" ? "×" : "!");
      const body = make("div", "check-row-main");
      const header = make("div", "check-row-title");
      header.append(make("strong", "", c.title), make("span", "", c.id + " / " + c.status.toUpperCase()));
      body.append(header, make("p", "", c.detail));
      row.append(dot, body);
      return row;
    }));
    setText("check-summary", outcome.checks.length + " / 6 CHECKS EVALUATED");
    const ev = {
      id: "GOV-EVT-" + String(state.events.length + 1).padStart(5, "0"),
      timestamp: new Date().toISOString(),
      simulated: true,
      engine: "DAEDORYX governance rule model",
      actor: outcome.agent,
      action: outcome.actionName,
      decision,
      reason: outcome.reason,
      checks: outcome.checks.map((c) => ({ ...c }))
    };
    state.events.push(ev);
    state.evaluations++;
    if (decision === "DENY") state.denied++;
    setText("hero-runs", pad(state.evaluations));
    setText("metric-denied", pad(state.denied));
    setText("metric-events", pad(state.events.length));
    $("audit-count") && setText("audit-count", pad(state.events.length));
    const list = $("audit-list");
    const items = state.events.slice().reverse().slice(0, 18).map((e) => {
      const row = make("article", "audit-item");
      const header = make("div", "audit-item-top");
      const time = make("time", "", new Date(e.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      header.append(time, make("span", "audit-outcome " + (e.decision === "ALLOW" ? "allow" : e.decision === "DENY" ? "deny" : "review"), e.decision));
      row.append(header, make("strong", "", e.actor + " / " + e.action), make("p", "", e.reason), make("small", "", e.id + " · rule-evaluation"));
      return row;
    });
    list.replaceChildren(...items);
    $("download-audit").disabled = state.events.length === 0;
    $("clear-audit").disabled = state.events.length === 0;
  }

  function downloadAudit() {
    const blob = new Blob([JSON.stringify({ simulated: true, events: state.events }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "daedoryx-governance-audit.json"; a.click();
    URL.revokeObjectURL(url);
  }

  function clearAudit() {
    state.events = []; state.denied = 0; state.evaluations = 0;
    setText("hero-runs", "00"); setText("metric-denied", "00"); setText("metric-events", "00"); setText("audit-count", "00");
    $("audit-list").replaceChildren(make("div", "audit-empty", "No decisions yet"));
    $("download-audit").disabled = true; $("clear-audit").disabled = true;
  }

  window.addEventListener("DOMContentLoaded", () => {
    renderIdentities();
    $("run-button").addEventListener("click", () => {
      try { runCase(); } catch (e) { alert(e.message); }
    });
    $("run-allowed").addEventListener("click", () => {
      $("agent-select").value = "delivery"; $("action-select").value = "deploy"; $("environment-select").value = "staging";
      $("destination-select").value = "internal"; $("amount-input").value = "0"; $("self-review").checked = false; $("untrusted-input").checked = false;
      runCase();
    });
    $("run-blocked").addEventListener("click", () => {
      $("agent-select").value = "analyst"; $("action-select").value = "export"; $("environment-select").value = "production";
      $("destination-select").value = "external"; $("amount-input").value = "0"; $("self-review").checked = false; $("untrusted-input").checked = true;
      runCase();
    });
    $("reset-case").addEventListener("click", () => {
      $("agent-select").value = "delivery"; $("action-select").value = "read"; $("environment-select").value = "staging";
      $("destination-select").value = "internal"; $("amount-input").value = "0"; $("self-review").checked = false; $("untrusted-input").checked = false;
      $("result").className = "result result-idle"; setText("decision-pill", "READY"); setText("result-heading", "Ready to evaluate"); setText("result-glyph", "◇"); setText("result-reason", "Nothing has been executed. Evaluate a request."); $("policy-checks").replaceChildren(make("p", "empty-state", "Run a request to view all six rule outcomes.")); setText("check-summary", "0 / 6 CHECKS EVALUATED");
    });
    $("download-audit").addEventListener("click", downloadAudit);
    $("clear-audit").addEventListener("click", clearAudit);
  });
})();
