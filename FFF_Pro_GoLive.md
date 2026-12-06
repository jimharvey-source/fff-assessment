# FFF Pro: go-live checklist (2 November 2026)

## Done by Claude
- Supabase: fff tables, programme codes, test code FFFTEST26, marketing opt-in column
- Code merged into ~/FFF-assessment; Pro card hidden unless ?pro=1
- Terms, privacy and cookies pages; cookie banner gates Google Analytics
- Mailchimp: buyers tagged "FFF Pro buyer" or "FFF Pro programme"; added to the list only if they tick the box
- GA4: purchase event with value on every paid download
- OSCI Pro terms now say VAT registered (push that repo too)

## Jim: 1. Supabase (2 minutes)
1. supabase.com/dashboard/project/fdiitxhgfytvlbtokbok/settings/api
2. Data API settings, Exposed schemas: add `fff` next to `osci`. Save.
3. On the API Keys page, copy the service_role secret. Paste it only into Vercel, step 3.

## Jim: 2. Stripe (10 minutes)
1. Developers, API keys, Create restricted key. Name "FFF Pro". Checkout Sessions: Write. Everything else: None. Copy the rk_live_ key.
2. Developers, Webhooks, Add endpoint: https://fff-assessment.themessagebusiness.com/api/stripe-webhook
   Events: checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded. Copy the whsec_ signing secret.
3. Tax, Registrations, Add: United Kingdom, VAT, with your registration date.
4. Settings, Tax, Head office: delete "Muswell Hill" from line 2.

## Jim: 3. Mailchimp (2 minutes)
Profile, Extras, API keys, Create key "FFF Pro". Copy it (ends -us5).

## Jim: 4. Vercel (5 minutes)
vercel.com, project fff-assessment, Settings, Environment Variables. Add each for Production. Tick Sensitive for the secrets.
| Key | Value |
|---|---|
| STRIPE_SECRET_KEY | rk_live_ key from Stripe step 1 |
| STRIPE_WEBHOOK_SECRET | whsec_ from Stripe step 2 |
| STRIPE_PRICE_PRO | price_1UWaqBPNGM6yegi0lVXKr0Ch |
| SUPABASE_URL | https://fdiitxhgfytvlbtokbok.supabase.co |
| SUPABASE_SERVICE_ROLE_KEY | from Supabase step 3 |
| ANTHROPIC_API_KEY | a new key from console.anthropic.com named "FFF Pro" |
| MAILCHIMP_API_KEY | from Mailchimp |
| MAILCHIMP_LIST_ID | 7ed36e13c8 |

## Jim: 5. VAT number
Done: VAT number GB894385372 is in terms.html.

## Jim: 6. Push (one command at a time)
cd ~/FFF-assessment
git add index.html vercel.json package.json package-lock.json pro-report.html terms.html privacy.html cookies.html consent.js api lib content fonts db scripts
git commit -m "FFF Pro: paid report, programme codes, legal pages, cookie consent"
git push origin main

## Jim: 7. Test, then tell Claude
1. https://fff-assessment.themessagebusiness.com/?pro=1 : finish, unlock with FFFTEST26.
2. Run again, tick the email box, pay with GURU19 (19 pounds). Refund it in Stripe.
Claude then checks Supabase, Stripe, Mailchimp and GA, and switches PRO_LIVE on.

## To set up next
- StoryMachine link and landing page at storymachine.themessagebusiness.com/fffpro. The report and the sales card already promise five free stories there.
