/**
 * Cloudflare Pages Function: /api/inquiry
 * Keeps GOOGLE_SCRIPT_URL completely hidden in Cloudflare environment variables.
 *
 * Cloudflare Setup:
 * 1. Deploy google-apps-script/Code.gs as a Google Apps Script Web App.
 * 2. In Cloudflare Pages -> Settings -> Variables and Secrets:
 *    Add variable `GOOGLE_SCRIPT_URL` = your deployed Apps Script Web App URL.
 */

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

export async function onRequestPost(context) {
  const scriptUrl = (context.env.GOOGLE_SCRIPT_URL || '').trim();
  if (!scriptUrl) {
    return json({ status: 'error', message: 'GOOGLE_SCRIPT_URL is not configured.' }, 503);
  }

  let form;
  try {
    const contentType = context.request.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      form = await context.request.json();
    } else {
      const fd = await context.request.formData();
      form = Object.fromEntries(fd.entries());
    }
  } catch {
    return json({ status: 'error', message: 'Invalid request body.' }, 400);
  }

  // Silently ignore bot submissions that fill the hidden honeypot
  if (String(form.company || '').trim() !== '') {
    return json({ status: 'success' }, 200);
  }

  const fullName = String(form.fullName || '').trim().slice(0, 100);
  const phone = String(form.phone || '').replace(/\D/g, '');
  const eventDate = String(form.eventDate || '').trim().slice(0, 40);
  const location = String(form.location || '').trim().slice(0, 150);
  const details = String(form.details || '').trim().slice(0, 1000);

  if (fullName.length < 2 || !/^\d{10}$/.test(phone) || !eventDate || location.length < 2) {
    return json({ status: 'error', message: 'Please fill in all required fields with a valid 10-digit phone number.' }, 400);
  }

  const payload = new URLSearchParams({
    fullName,
    phone,
    eventDate,
    location,
    details,
    company: ''
  });

  try {
    const upstream = await fetch(scriptUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: payload.toString()
    });

    if (!upstream.ok) {
      return json({ status: 'error', message: 'Upstream sheet service error.' }, 502);
    }

    const resultText = await upstream.text();
    try {
      const parsed = JSON.parse(resultText);
      if (parsed.status !== 'success') {
        return json({ status: 'error', message: parsed.message || 'Sheet save failed.' }, 502);
      }
    } catch {
      // If Apps Script returned HTML (e.g., permission prompt), fail explicitly
      return json({ status: 'error', message: 'Unexpected response from sheet endpoint.' }, 502);
    }

    return json({ status: 'success' }, 200);
  } catch {
    return json({ status: 'error', message: 'Could not reach sheet service.' }, 502);
  }
}
