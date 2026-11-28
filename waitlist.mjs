const form = document.getElementById('waitlist-form');
const status = document.getElementById('waitlist-status');
const submitButton = form?.querySelector('button[type="submit"]');
const languageInput = document.getElementById('waitlist-language');

function setStatus(message, state) {
  if (!status) return;
  status.textContent = message;
  status.classList.remove('success', 'error');
  if (state) status.classList.add(state);
}

async function submit(event) {
  event.preventDefault();
  if (!form || !status) return;
  if (!form.reportValidity()) return;

  const language = document.documentElement.lang === 'es' ? 'es' : 'en';
  if (languageInput) languageInput.value = language;

  const payload = {
    email: document.getElementById('waitlist-email')?.value?.trim() || '',
    company: document.getElementById('waitlist-company')?.value?.trim() || '',
    website: document.getElementById('website')?.value || '',
    language,
  };

  const pending = submitButton?.dataset.pendingText || 'Submitting…';
  const originalLabel = submitButton?.textContent || '';
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = pending;
  }
  setStatus(language === 'es' ? 'Enviando…' : 'Submitting…');

  try {
    const response = await fetch('/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.ok) {
      throw new Error(body.message || (language === 'es' ? 'No se pudo enviar.' : 'Could not submit.'));
    }
    setStatus(body.message, 'success');
    form.reset();
  } catch (error) {
    setStatus(error?.message || (language === 'es' ? 'No se pudo enviar.' : 'Could not submit.'), 'error');
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = originalLabel;
    }
  }
}

form?.addEventListener('submit', submit);
