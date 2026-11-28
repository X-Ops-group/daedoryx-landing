const MAX_BODY_BYTES = 8192;
const MAX_EMAIL_LENGTH = 254;
const MAX_COMPANY_LENGTH = 120;
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/u;
const KEY_VERSION = "waitlist:v1";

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
  if (text.length > maxLength || CONTROL_CHARACTERS.test(text)) {
    return null;
  }

  return text;
}

function isValidEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= MAX_EMAIL_LENGTH &&
    !CONTROL_CHARACTERS.test(value) &&
    EMAIL_PATTERN.test(value)
  );
}

async function waitlistKey(email) {
  const bytes = new TextEncoder().encode(email);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${KEY_VERSION}:${hex}`;
}

function localizedError(language, code) {
  const messages = {
    en: {
      unavailable: "The waitlist is temporarily unavailable. Please try again later.",
      invalidContentType: "Submit the waitlist form as JSON.",
      tooLarge: "The waitlist request is too large.",
      invalidJson: "The waitlist request contains invalid JSON.",
      invalidPayload: "The waitlist request is missing required fields.",
      invalidEmail: "Enter a valid email address.",
      invalidCompany: "Keep the company name under 120 characters.",
      spamRejected: "The request could not be accepted.",
      storageUnavailable: "The waitlist could not store your request. Please try again later.",
    },
    es: {
      unavailable: "La lista de espera no está disponible temporalmente. Inténtalo de nuevo más tarde.",
      invalidContentType: "Envía el formulario de la lista de espera en formato JSON.",
      tooLarge: "La solicitud de la lista de espera es demasiado grande.",
      invalidJson: "La solicitud de la lista de espera contiene JSON no válido.",
      invalidPayload: "Faltan campos obligatorios en la solicitud de la lista de espera.",
      invalidEmail: "Introduce una dirección de email válida.",
      invalidCompany: "Limita el nombre de la empresa a 120 caracteres.",
      spamRejected: "No se pudo aceptar la solicitud.",
      storageUnavailable: "No se pudo guardar tu solicitud. Inténtalo de nuevo más tarde.",
    },
  };

  return messages[language]?.[code] || messages.en[code];
}

export async function onRequestPost({ request, env }) {
  if (!env?.WAITLIST) {
    return errorResponse(503, "waitlist_unavailable", localizedError("en", "unavailable"));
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
  const rawEmail = payload.email;
  if (typeof rawEmail !== "string") {
    return errorResponse(400, "invalid_email", localizedError(language, "invalidEmail"));
  }

  const email = rawEmail.trim().toLowerCase();
  if (!isValidEmail(email)) {
    return errorResponse(400, "invalid_email", localizedError(language, "invalidEmail"));
  }

  const company = cleanText(payload.company, MAX_COMPANY_LENGTH);
  if (company === null) {
    return errorResponse(400, "invalid_company", localizedError(language, "invalidCompany"));
  }

  if (typeof payload.website !== "string" || payload.website.length > 0) {
    return errorResponse(400, "spam_rejected", localizedError(language, "spamRejected"));
  }

  const key = await waitlistKey(email);
  const entry = {
    email,
    company: company || null,
  };

  try {
    const existing = await env.WAITLIST.get(key, "json");
    if (existing?.email === email) {
      return jsonResponse(200, {
        ok: true,
        alreadyRegistered: true,
        message: language === "es" ? "Ya estás en la lista." : "You are already on the list.",
      });
    }

    await env.WAITLIST.put(key, JSON.stringify(entry));
    return jsonResponse(201, {
      ok: true,
      message:
        language === "es"
          ? "Ya estás en la lista. Te contactaremos sobre la vista previa privada."
          : "You are on the list. We will be in touch about the private preview.",
    });
  } catch {
    return errorResponse(500, "storage_unavailable", localizedError(language, "storageUnavailable"));
  }
}
