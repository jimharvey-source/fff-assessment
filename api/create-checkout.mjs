// =====================================================================
// api/create-checkout.mjs  ·  fff-pro
// One-off Stripe Checkout for a stored run, from the Pro card on the page.
// £39 including VAT. The work is in lib/checkout.mjs, shared with api/buy.
// The Presentation Guru email links to /?pro=1&offer=guru; the page passes
// offer:'guru' and the £20 PG-READER code is applied for the buyer.
// Live ids: product prod_VXgCzHl5DZXJMu, price price_1UWaqBPNGM6yegi0lVXKr0Ch.
// =====================================================================

import { readEnv, parseBody } from '../lib/db.mjs';
import { startCheckout } from '../lib/checkout.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const { values, missing } = readEnv(['STRIPE_SECRET_KEY', 'STRIPE_PRICE_PRO', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
  if (missing.length) {
    console.error('[checkout] Missing environment configuration:', missing.join(', '));
    return res.status(500).json({ error: 'Checkout is not configured.' });
  }

  const body = parseBody(req);
  const token = body?.token;
  if (typeof token !== 'string' || token.length < 8 || token.length > 128) {
    return res.status(400).json({ error: 'Missing assessment token.' });
  }

  const out = await startCheckout(values, token, body.offer);
  if (out.url) return res.status(200).json({ url: out.url });
  return res.status(out.status).json({ error: out.error });
}
