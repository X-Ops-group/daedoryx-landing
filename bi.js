(function () {
  "use strict";
  const policy = window.DaedoryxBiPolicy;
  if (!policy) throw new Error("DAEDORYX BI policy must load before the BI UI.");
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

  function renderIdentities() {
    const list = $("identity-list");
    list.replaceChildren(...Object.entries(policy.USERS).map(([key, u]) => {
      const card = make("article", "scenario-button");
      const top = make("span", "scenario-top");
      top.append(make("span", "scenario-index", u.badge));
      top.append(make("span", "scenario-outcome", "TRUSTED"));
      card.append(top, make("strong", "", u.name), make("small", "", "scopes: " + u.scopes.join(", ")));
      return card;
    }));
  }

  function runQuery() {
    const userKey = $("user-select").value;
    const questionId = $("question-select").value;
    const user = policy.USERS[userKey];
    const out = policy.answer(userKey, questionId);
    const decision = out.allowed ? "ALLOW" : "DENY";
    $("decision-pill").className = "status-pill status-" + (out.allowed ? "allow" : "deny");
    setText("decision-pill", decision);
    $("result").className = "result result-" + (out.allowed ? "allow" : "deny");
    setText("result-glyph", out.allowed ? "✓" : "×");
    setText("result-heading", out.allowed ? "Query allowed" : "Query denied");
    setText("result-reason", out.reason);
    const tableArea = $("table-area");
    if (out.allowed && out.table.length) {
      const rows = out.table.map((r) => {
        const row = make("div", "check-row");
        row.append(make("strong", "", r.label), make("span", "", " $" + r.value.toLocaleString("en-US")));
        return row;
      });
      tableArea.replaceChildren(...rows);
    } else {
      tableArea.replaceChildren(make("p", "empty-state", out.allowed ? "No rows returned." : "No data returned due to scope restriction."));
    }
    const cit = $("citations");
    cit.textContent = out.allowed ? "Citations: " + out.citations.join(", ") + " (synthetic records)" : "No citations (query denied).";
    const ev = {
      id: "BI-QRY-" + String(state.events.length + 1).padStart(5, "0"),
      timestamp: new Date().toISOString(),
      simulated: true,
      engine: "DAEDORYX secure BI rule model",
      actor: user.name,
      action: "query:" + questionId,
      decision,
      reason: out.reason,
      scopes: user.scopes,
      citations: out.citations
    };
    state.events.push(ev);
    state.evaluations++;
    if (!out.allowed) state.denied++;
    setText("hero-runs", pad(state.evaluations));
    setText("metric-denied", pad(state.denied));
    setText("metric-events", pad(state.events.length));
    setText("audit-count", pad(state.events.length));
    const list = $("audit-list");
    const items = state.events.slice().reverse().slice(0, 18).map((e) => {
      const row = make("article", "audit-item");
      const header = make("div", "audit-item-top");
      const time = make("time", "", new Date(e.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      header.append(time, make("span", "audit-outcome " + (e.decision === "ALLOW" ? "allow" : "deny"), e.decision));
      row.append(header, make("strong", "", e.actor + " / " + e.action), make("p", "", e.reason), make("small", "", e.id + " · " + (e.citations && e.citations.length ? e.citations.join(",") : "no-citations")));
      return row;
    });
    list.replaceChildren(...items);
    $("download-audit").disabled = state.events.length === 0;
    $("clear-audit").disabled = state.events.length === 0;
    setText("request-id", "/ QRY-" + String(state.evaluations + 1).padStart(3, "0"));
  }

  function proposeAction() {
    const userKey = $("user-select").value;
    const user = policy.USERS[userKey];
    const out = policy.proposedAction(userKey);
    const decision = out.allowed ? "REVIEW" : "DENY";
    $("result").className = "result result-" + (out.allowed ? "review" : "deny");
    setText("result-glyph", out.allowed ? "◈" : "×");
    setText("result-heading", out.allowed ? "Action proposed (pending approval)" : "Action denied");
    setText("result-reason", out.reason);
    const ev = {
      id: "BI-ACT-" + String(state.events.length + 1).padStart(5, "0"),
      timestamp: new Date().toISOString(),
      simulated: true,
      engine: "DAEDORYX secure BI rule model",
      actor: user.name,
      action: "propose:customer-followup",
      decision,
      reason: out.reason
    };
    state.events.push(ev);
    state.evaluations++;
    if (!out.allowed) state.denied++;
    setText("hero-runs", pad(state.evaluations));
    setText("metric-denied", pad(state.denied));
    setText("metric-events", pad(state.events.length));
    setText("audit-count", pad(state.events.length));
    const list = $("audit-list");
    const items = state.events.slice().reverse().slice(0, 18).map((e) => {
      const row = make("article", "audit-item");
      const header = make("div", "audit-item-top");
      const time = make("time", "", new Date(e.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      header.append(time, make("span", "audit-outcome " + (e.decision === "ALLOW" ? "allow" : e.decision === "DENY" ? "deny" : "review"), e.decision));
      row.append(header, make("strong", "", e.actor + " / " + e.action), make("p", "", e.reason), make("small", "", e.id));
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
    a.href = url; a.download = "daedoryx-bi-audit.json"; a.click();
    URL.revokeObjectURL(url);
  }
  function clearAudit() {
    state.events = []; state.denied = 0; state.evaluations = 0;
    setText("hero-runs", "00"); setText("metric-denied", "00"); setText("metric-events", "00"); setText("audit-count", "00");
    $("audit-list").replaceChildren(make("div", "audit-empty", "No queries yet"));
    $("download-audit").disabled = true; $("clear-audit").disabled = true;
  }

  window.addEventListener("DOMContentLoaded", () => {
    renderIdentities();
    $("run-button").addEventListener("click", runQuery);
    $("propose-button").addEventListener("click", proposeAction);
    $("run-exec").addEventListener("click", () => {
      $("user-select").value = "executive"; $("question-select").value = "top-customers"; runQuery();
    });
    $("run-analyst").addEventListener("click", () => {
      $("user-select").value = "analyst"; $("question-select").value = "top-customers"; runQuery();
    });
    $("download-audit").addEventListener("click", downloadAudit);
    $("clear-audit").addEventListener("click", clearAudit);
  });
})();
