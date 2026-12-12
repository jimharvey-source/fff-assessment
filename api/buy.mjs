// =====================================================================
// api/buy.mjs  ·  fff-pro
// The link in the free results PDF: /buy/<token> (rewritten here as ?t=).
// The free PDF stored the reader's answers, so this goes straight to Stripe
// Checkout. The reader does not take the assessment again.
// Optional ?offer=guru applies the Presentation Guru reader offer.
// Anything wrong sends the reader to the home page, never to an error page.
// =====================================================================

import { readEnv, SITE_URL } from '../lib/db.mjs';
import { startCheckout } from '../lib/checkout.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const fallback = `${SITE_URL}/?checkout=unavailable`;
  res.setHeader('Cache-Control', 'private, no-store');

  const token = typeof req.query?.t === 'string' ? req.query.t : '';
  if (!/^free_[A-Za-z0-9_-]{8,40}$/.test(token)) return res.redirect(303, fallback);

  const { values, missing } = readEnv(['STRIPE_SECRET_KEY', 'STRIPE_PRICE_PRO', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
  if (missing.length) {
    console.error('[buy] Missing environment configuration:', missing.join(', '));
    return res.redirect(303, fallback);
  }

  const out = await startCheckout(values, token, req.query?.offer);
  if (!out.url) console.error('[buy] No checkout for', token, out.error);
  return res.redirect(303, out.url || fallback);
}
