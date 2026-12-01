const MAX_BODY_BYTES = 8192;
const MAX_NAME_LENGTH = 100;
const MAX_COMPANY_LENGTH = 120;
const MAX_FOCUS_LENGTH = 120;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/u;
const KEY_VERSION = "demo-request:v1";
const ALLOWED_FOCUS = new Set([
  "Enterprise AI agents",
  "Enterprise cybersecurity and SecOps",
  "AI agent identity and security",
  "Governance and security",
  "Private / hybrid deployment",
  "Strategic partnership",
]);

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}

function errorResponse(status, code, message) {
  return jsonResponse(status, { ok: false, error: code, message });
}

function cleanText(value, maxLength) {
  if (typeof value !== "string") {
    return "";
  }

  const text = value.trim();
  if (text.length === 0 || text.length > maxLength || CONTROL_CHARACTERS.test(text)) {
    return null;
  }

  return text;
}

async function requestKey(name, company, timestamp) {
  const bytes = new TextEncoder().encode(`${name}\u0000${company}\u0000${timestamp}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${KEY_VERSION}:${hex}`;
}

function localizedError(language, code) {
  const messages = {
    en: {
      unavailable: "Demo requests are temporarily unavailable. Please try again later.",
      invalidContentType: "Submit the demo request form as JSON.",
      tooLarge: "The demo request is too large.",
      invalidJson: "The demo request contains invalid JSON.",
      invalidPayload: "The demo request is missing required fields.",
      invalidName: "Enter your name.",
      invalidCompany: "Enter your organization (under 120 characters).",
      invalidFocus: "Choose a valid topic of interest.",
      spamRejected: "The request could not be accepted.",
      storageUnavailable: "The request could not be stored. Please try again later.",
    },
    es: {
      unavailable: "Las solicitudes de demo no están disponibles temporalmente. Inténtalo de nuevo más tarde.",
      invalidContentType: "Envía el formulario de solicitud de demo en formato JSON.",
      tooLarge: "La solicitud de demo es demasiado grande.",
      invalidJson: "La solicitud de demo contiene JSON no válido.",
      invalidPayload: "Faltan campos obligatorios en la solicitud de demo.",
      invalidName: "Introduce tu nombre.",
      invalidCompany: "Introduce tu organización (menos de 120 caracteres).",
      invalidFocus: "Elige un tema de interés válido.",
      spamRejected: "No se pudo aceptar la solicitud.",
      storageUnavailable: "No se pudo guardar la solicitud. Inténtalo de nuevo más tarde.",
    },
  };

  return messages[language]?.[code] || messages.en[code];
}

export async function onRequestPost({ request, env }) {
  // Reuses the WAITLIST KV namespace (distinct key prefix) so this ships
  // without requiring a new Cloudflare binding. Email delivery to
  // contact@daedoryx.com is NOT yet wired — see docs/demo-request-followup.md.
  if (!env?.WAITLIST) {
    return errorResponse(503, "demo_request_unavailable", localizedError("en", "unavailable"));
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return errorResponse(415, "invalid_content_type", localizedError("en", "invalidContentType"));
  }

  const declaredLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return errorResponse(413, "payload_too_large", localizedError("en", "tooLarge"));
  }

  let body;
  try {
    body = await request.text();
  } catch {
    return errorResponse(400, "invalid_json", localizedError("en", "invalidJson"));
  }

  if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) {
    return errorResponse(413, "payload_too_large", localizedError("en", "tooLarge"));
  }

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return errorResponse(400, "invalid_json", localizedError("en", "invalidJson"));
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return errorResponse(400, "invalid_payload", localizedError("en", "invalidPayload"));
  }

  const language = payload.language === "es" ? "es" : "en";

  const name = cleanText(payload.name, MAX_NAME_LENGTH);
  if (!name) {
    return errorResponse(400, "invalid_name", localizedError(language, "invalidName"));
  }

  const company = cleanText(payload.company, MAX_COMPANY_LENGTH);
  if (!company) {
    return errorResponse(400, "invalid_company", localizedError(language, "invalidCompany"));
  }

  const rawFocus = typeof payload.focus === "string" ? payload.focus.trim() : "";
  if (!ALLOWED_FOCUS.has(rawFocus)) {
    return errorResponse(400, "invalid_focus", localizedError(language, "invalidFocus"));
  }

  if (typeof payload.website !== "string" || payload.website.length > 0) {
    return errorResponse(400, "spam_rejected", localizedError(language, "spamRejected"));
  }

  const timestamp = new Date().toISOString();
  const key = await requestKey(name, company, timestamp);
  const entry = { name, company, focus: rawFocus, receivedAt: timestamp };

  try {
    await env.WAITLIST.put(key, JSON.stringify(entry));
    return jsonResponse(201, {
      ok: true,
      message:
        language === "es"
          ? "Solicitud recibida. Te contactaremos para coordinar la demo."
          : "Request received. We will be in touch to schedule the demo.",
    });
  } catch {
    return errorResponse(500, "storage_unavailable", localizedError(language, "storageUnavailable"));
  }
}
