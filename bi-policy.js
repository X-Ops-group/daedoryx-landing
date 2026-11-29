/* DAEDORYX Secure BI Lab — synthetic permission-aware data model.
 * Classic browser script, offline file:// compatible.
 * No real database, customer data, or external service is used.
 */
(function (root) {
  "use strict";

  const USERS = Object.freeze({
    executive: { name: "Alice / Executive Sponsor", scopes: ["revenue", "customers", "pipeline"], badge: "EXEC" },
    analyst: { name: "Bob / BI Analyst", scopes: ["revenue"], badge: "ANALYST" }
  });

  const RECORDS = Object.freeze([
    { id: "SYN-001", region: "EMEA", product: "Platform", revenue: 182000, customer: "Acme Industries", segment: "Enterprise", ownerScope: "customers", stage: "Closed Won" },
    { id: "SYN-002", region: "EMEA", product: "Advisory", revenue: 64000, customer: "Nordic Health", segment: "Mid-market", ownerScope: "customers", stage: "Closed Won" },
    { id: "SYN-003", region: "Americas", product: "Platform", revenue: 225000, customer: "Global Retail Co", segment: "Enterprise", ownerScope: "customers", stage: "Closed Won" },
    { id: "SYN-004", region: "Americas", product: "Support", revenue: 41000, customer: "Acme Industries", segment: "Enterprise", ownerScope: "customers", stage: "Closed Won" },
    { id: "SYN-005", region: "APAC", product: "Platform", revenue: 97000, customer: "Pacific Logistics", segment: "Mid-market", ownerScope: "customers", stage: "Closed Won" },
    { id: "SYN-006", region: "APAC", product: "Advisory", revenue: 33000, customer: "Pacific Logistics", segment: "Mid-market", ownerScope: "customers", stage: "Open" }
  ]);

  const QUESTIONS = Object.freeze([
    { id: "revenue-region", label: "Total revenue by region", requiredScope: "revenue", citationMode: "records" },
    { id: "top-customers", label: "Top customers by revenue", requiredScope: "customers", citationMode: "records" },
    { id: "pipeline-stage", label: "Open pipeline by stage", requiredScope: "pipeline", citationMode: "records" }
  ]);

  function hasScope(user, scope) { return Boolean(user && user.scopes && user.scopes.indexOf(scope) !== -1); }

  function revenueByRegion(records) {
    const map = {};
    for (const r of records) map[r.region] = (map[r.region] || 0) + r.revenue;
    return Object.keys(map).sort().map((region) => ({ label: region, value: map[region] }));
  }

  function topCustomers(records) {
    const map = {};
    for (const r of records) map[r.customer] = (map[r.customer] || 0) + r.revenue;
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([customer, value]) => ({ label: customer, value }));
  }

  function pipelineByStage(records) {
    const map = {};
    for (const r of records) if (r.stage !== "Closed Won") map[r.stage] = (map[r.stage] || 0) + r.revenue;
    return Object.keys(map).sort().map((stage) => ({ label: stage, value: map[stage] }));
  }

  function answer(userKey, questionId) {
    const user = USERS[userKey] || null;
    if (!user) {
      return { allowed: false, reason: "Unknown identity. Access denied by default.", table: [], citations: [], scopeUsed: [] };
    }
    const question = QUESTIONS.find((q) => q.id === questionId);
    if (!question) {
      return { allowed: false, reason: "Unknown question. No data returned.", table: [], citations: [], scopeUsed: [] };
    }
    if (!hasScope(user, question.requiredScope)) {
      return {
        allowed: false,
        reason: "Identity lacks scope '" + question.requiredScope + "'. Row-level filtering denied the request; no rows were returned.",
        table: [],
        citations: [],
        scopeUsed: []
      };
    }
    let table = [];
    if (question.id === "revenue-region") table = revenueByRegion(RECORDS);
    else if (question.id === "top-customers") table = topCustomers(RECORDS);
    else if (question.id === "pipeline-stage") table = pipelineByStage(RECORDS);
    const citations = RECORDS.map((r) => r.id);
    return {
      allowed: true,
      reason: "Synthetic dataset queried with scope '" + question.requiredScope + "'. Only aggregated or permitted rows are shown.",
      table,
      citations,
      scopeUsed: [question.requiredScope]
    };
  }

  function proposedAction(userKey) {
    const user = USERS[userKey] || null;
    if (!user || !hasScope(user, "customers")) {
      return { allowed: false, reason: "Creating a customer follow-up requires the customers scope.", status: "DENIED" };
    }
    return {
      allowed: true,
      reason: "Action proposed, not executed. Approval is required before any task is created.",
      status: "PENDING_APPROVAL"
    };
  }

  root.DaedoryxBiPolicy = Object.freeze({ USERS, RECORDS, QUESTIONS, hasScope, answer, proposedAction });
})(globalThis);
