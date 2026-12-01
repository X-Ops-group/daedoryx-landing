import assert from "node:assert/strict";
import test from "node:test";

import { onRequestPost } from "../functions/api/demo-request.js";

function createKv({ failPut = false } = {}) {
  const store = new Map();
  return {
    store,
    binding: {
      async get(key, type) {
        const value = store.get(key) ?? null;
        return type === "json" && value ? JSON.parse(value) : value;
      },
      async put(key, value) {
        if (failPut) {
          throw new Error("KV write unavailable");
        }
        store.set(key, value);
      },
    },
  };
}

function request(payload, headers = {}) {
  return new Request("https://daedoryx.com/api/demo-request", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof payload === "string" ? payload : JSON.stringify(payload),
  });
}

const validPayload = {
  name: "Jordan Lee",
  company: "Example Company",
  focus: "Enterprise AI agents",
  website: "",
  language: "en",
};

test("returns a clear 503 when the WAITLIST binding is missing", async () => {
  const response = await onRequestPost({ request: request(validPayload), env: {} });
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.equal(body.error, "demo_request_unavailable");
  assert.match(body.message, /temporarily unavailable/i);
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("rejects non-JSON requests", async () => {
  const { binding } = createKv();
  const response = await onRequestPost({
    request: request(validPayload, { "Content-Type": "text/plain" }),
    env: { WAITLIST: binding },
  });

  assert.equal(response.status, 415);
  assert.equal((await response.json()).error, "invalid_content_type");
});

test("rejects oversized declared and actual payloads", async () => {
  const { binding } = createKv();
  const declared = await onRequestPost({
    request: request(validPayload, { "Content-Length": "9000" }),
    env: { WAITLIST: binding },
  });
  assert.equal(declared.status, 413);

  const actual = await onRequestPost({
    request: request({ ...validPayload, company: "x".repeat(9000) }),
    env: { WAITLIST: binding },
  });
  assert.equal(actual.status, 413);
});

test("rejects malformed JSON and non-object payloads", async () => {
  const { binding } = createKv();
  for (const payload of ["{", "null", "[]"]) {
    const response = await onRequestPost({ request: request(payload), env: { WAITLIST: binding } });
    assert.equal(response.status, 400);
  }
});

test("validates name, company and focus", async () => {
  const { binding, store } = createKv();

  const noName = await onRequestPost({
    request: request({ ...validPayload, name: "  " }),
    env: { WAITLIST: binding },
  });
  assert.equal(noName.status, 400);
  assert.equal((await noName.json()).error, "invalid_name");

  const noCompany = await onRequestPost({
    request: request({ ...validPayload, company: "" }),
    env: { WAITLIST: binding },
  });
  assert.equal(noCompany.status, 400);
  assert.equal((await noCompany.json()).error, "invalid_company");

  const badFocus = await onRequestPost({
    request: request({ ...validPayload, focus: "Not a real option" }),
    env: { WAITLIST: binding },
  });
  assert.equal(badFocus.status, 400);
  assert.equal((await badFocus.json()).error, "invalid_focus");

  assert.equal(store.size, 0);
});

test("rejects a populated honeypot without storing a record", async () => {
  const { binding, store } = createKv();
  const response = await onRequestPost({
    request: request({ ...validPayload, website: "https://spam.example" }),
    env: { WAITLIST: binding },
  });

  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "spam_rejected");
  assert.equal(store.size, 0);
});

test("stores name, company, focus and a server-side timestamp, keyed under the demo-request prefix", async () => {
  const { binding, store } = createKv();
  const response = await onRequestPost({
    request: request({ ...validPayload, language: "es" }),
    env: { WAITLIST: binding },
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.ok, true);
  assert.match(body.message, /demo/iu);
  assert.equal(store.size, 1);
  const [key, value] = [...store.entries()][0];
  assert.match(key, /^demo-request:v1:[a-f0-9]{64}$/);
  const entry = JSON.parse(value);
  assert.deepEqual(Object.keys(entry).sort(), ["company", "focus", "name", "receivedAt"]);
  assert.equal(entry.name, "Jordan Lee");
  assert.equal(entry.company, "Example Company");
  assert.equal(entry.focus, "Enterprise AI agents");
  assert.match(entry.receivedAt, /^\d{4}-\d{2}-\d{2}T/);
});

test("reports a KV write failure without claiming success", async () => {
  const { binding } = createKv({ failPut: true });
  const response = await onRequestPost({ request: request(validPayload), env: { WAITLIST: binding } });
  assert.equal(response.status, 500);
  assert.equal((await response.json()).error, "storage_unavailable");
});
