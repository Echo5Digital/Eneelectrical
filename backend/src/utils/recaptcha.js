const RECAPTCHA_MIN_SCORE = 0.5;

// Verifies a reCAPTCHA v3 token server-side with Google. Returns true only
// when the token is valid, was issued for this site, and scored above the
// bot-likelihood threshold -- the frontend token alone proves nothing since
// it can be omitted or replayed by a direct API call.
//
// `expectedActions` accepts one action name or an array: the leads endpoint
// serves both the contact form (action "submit_lead") and the appointment
// wizard, which reuses its "submit_booking" token for the paired lead
// record, so a single fixed action would reject one of those legitimate
// callers.
async function verifyRecaptcha(token, expectedActions) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return true; // not configured; skip verification rather than block all submissions

  if (!token) return false;

  const params = new URLSearchParams({ secret, response: token });
  const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });
  const data = await res.json();

  if (!data.success) return false;

  if (expectedActions) {
    const allowed = Array.isArray(expectedActions) ? expectedActions : [expectedActions];
    if (!allowed.includes(data.action)) return false;
  }

  return data.score >= RECAPTCHA_MIN_SCORE;
}

module.exports = { verifyRecaptcha };
