// =====================================================================
// lib/checkout.mjs  ·  fff-pro
// Starts a Stripe Checkout for a stored run. Shared by api/create-checkout
// (the Pro card on the page) and api/buy (the link in the free PDF).
// Returns { url } or { status, error }.
// =====================================================================

import Stripe from 'stripe';
import { fffAdmin, SITE_URL } from './db.mjs';

// Offer name from the email link -> Stripe promotion code id.
export const OFFERS = {
  guru: 'promo_1UgqVgPNGM6yegi0mJpWVTe6',   // PG-READER, Presentation Guru list
};

export async function startCheckout(values, token, offer) {
  const stripe = new Stripe(values.STRIPE_SECRET_KEY);
  const admin = fffAdmin(values.SUPABASE_URL, values.SUPABASE_SERVICE_ROLE_KEY);

  try {
    const { data: run, error: runError } = await admin
      .from('runs').select('token, email').eq('token', token).maybeSingle();
    if (runError) {
      console.error('[checkout] Run lookup failed:', runError.message);
      return { status: 500, error: 'Could not start checkout. Please try again.' };
    }
    if (!run) return { status: 404, error: 'That assessment could not be found. Please run it again.' };

    const promo = OFFERS[typeof offer === 'string' ? offer : ''];
    const params = discount => ({
      mode: 'payment',
      line_items: [{ price: values.STRIPE_PRICE_PRO, quantity: 1 }],
      // Stripe allows a pre-applied discount or the code box, not both.
      ...(discount ? { discounts: [{ promotion_code: discount }] } : { allow_promotion_codes: true }),
      // VAT is inside the £39 (tax_behavior inclusive). Stripe Tax shows it on
      // the receipt once the GB registration is added in Stripe Tax.
      automatic_tax: { enabled: true },
      customer_email: run.email,
      client_reference_id: token,
      metadata: { run_token: token, product: 'fff-pro' },
      payment_intent_data: {
        metadata: { run_token: token, product: 'fff-pro' },
        statement_descriptor_suffix: 'FFF PRO',
      },
      success_url: `${SITE_URL}/pro-report.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/?checkout=cancelled`,
      consent_collection: { terms_of_service: 'required' },
      custom_text: {
        terms_of_service_acceptance: {
          message: 'I accept the [FFF Pro terms of sale](https://fff-assessment.themessagebusiness.com/terms) and I ask for my report to be generated straight away. I understand that once it is generated I lose my fourteen day right to cancel.',
        },
      },
    });

    let session;
    try {
      session = await stripe.checkout.sessions.create(params(promo));
    } catch (e) {
      // An offer that has expired or run out must never block a sale.
      if (!promo) throw e;
      console.error('[checkout] Offer could not be applied, selling at full price:', e?.message || e);
      session = await stripe.checkout.sessions.create(params(null));
    }

    // Bookkeeping only. Entitlement comes from Stripe.
    const { error: orderError } = await admin.from('orders').insert({
      stripe_session_id: session.id, token, status: 'pending', email: run.email,
    });
    if (orderError) console.error('[checkout] Could not record pending order:', orderError.message);

    return { url: session.url };
  } catch (e) {
    console.error('[checkout] Stripe error', e?.type || '', e?.message || e);
    return { status: 500, error: 'Could not start checkout. Please try again.' };
  }
}
