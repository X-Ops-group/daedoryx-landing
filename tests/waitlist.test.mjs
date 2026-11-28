import assert from "node:assert/strict";
import test from "node:test";

import { onRequestPost } from "../functions/api/waitlist.js";

function createKv({ existing = null, failGet = false, failPut = false } = {}) {
  const store = new Map();
  if (existing) {
    store.set(existing.key, typeof existing.value === "string" ? existing.value : JSON.stringify(existing.value));
  }

  return {
    store,
    binding: {
      async get(key, type) {
        if (failGet) {
          throw new Error("KV read unavailable");
        }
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
  return new Request("https://daedoryx.com/api/waitlist", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof payload === "string" ? payload : JSON.stringify(payload),
  });
}

const validPayload = {
  email: "person@example.com",
  company: "Example Company",
  website: "",
  language: "en",
};

test("returns a clear 503 when the WAITLIST binding is missing", async () => {
  const response = await onRequestPost({ request: request(validPayload), env: {} });
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.equal(body.error, "waitlist_unavailable");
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
    request: request({ email: "person@example.com", company: "x".repeat(9000), website: "" }),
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

test("validates email and optional company length", async () => {
  const { binding, store } = createKv();
  const invalidEmail = await onRequestPost({
    request: request({ ...validPayload, email: "not-an-email" }),
    env: { WAITLIST: binding },
  });
  assert.equal(invalidEmail.status, 400);
  assert.equal((await invalidEmail.json()).error, "invalid_email");

  const invalidCompany = await onRequestPost({
    request: request({ ...validPayload, company: "x".repeat(121) }),
    env: { WAITLIST: binding },
  });
  assert.equal(invalidCompany.status, 400);
  assert.equal((await invalidCompany.json()).error, "invalid_company");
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

test("stores only email and optional company, and normalizes the email", async () => {
  const { binding, store } = createKv();
  const response = await onRequestPost({
    request: request({ ...validPayload, email: " Person@Example.com ", language: "es" }),
    env: { WAITLIST: binding },
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.ok, true);
  assert.equal(store.size, 1);
  const [key, value] = [...store.entries()][0];
  assert.match(key, /^waitlist:v1:[a-f0-9]{64}$/);
  const entry = JSON.parse(value);
  assert.deepEqual(Object.keys(entry).sort(), ["company", "email"]);
  assert.equal(entry.email, "person@example.com");
  assert.equal(entry.company, "Example Company");
});

test("accepts an omitted optional company and defaults unknown locales in the response to English", async () => {
  const { binding, store } = createKv();
  const response = await onRequestPost({
    request: request({ email: "minimal@example.com", website: "", language: "fr" }),
    env: { WAITLIST: binding },
  });

  assert.equal(response.status, 201);
  assert.match((await response.json()).message, /private preview/u);
  const entry = JSON.parse([...store.values()][0]);
  assert.deepEqual(entry, { email: "minimal@example.com", company: null });
});

test("returns success without duplicating an existing registration", async () => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(validPayload.email));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const key = `waitlist:v1:${hex}`;
  const { binding, store } = createKv({
    existing: {
      key,
      value: { email: "person@example.com", company: "Example Company" },
    },
  });

  const response = await onRequestPost({ request: request(validPayload), env: { WAITLIST: binding } });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.alreadyRegistered, true);
  assert.equal(store.size, 1);
});

test("reports KV read and write failures without claiming success", async () => {
  const readFailure = createKv({ failGet: true });
  const readResponse = await onRequestPost({
    request: request(validPayload),
    env: { WAITLIST: readFailure.binding },
  });
  assert.equal(readResponse.status, 500);
  assert.equal((await readResponse.json()).error, "storage_unavailable");

  const writeFailure = createKv({ failPut: true });
  const writeResponse = await onRequestPost({
    request: request(validPayload),
    env: { WAITLIST: writeFailure.binding },
  });
  assert.equal(writeResponse.status, 500);
  assert.equal((await writeResponse.json()).error, "storage_unavailable");
});
