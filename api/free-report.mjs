// =====================================================================
// api/free-report.mjs  ·  fff
//
// The free results PDF, given in return for an email address. Scores the
// answers on the server, stores the run, tags the reader in Mailchimp and
// returns the PDF. The reader joins the Presentation Guru list only if they
// ticked the box (PECR). Everyone else is recorded, not mailed.
// =====================================================================

import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readEnv, fffAdmin, parseBody, SITE_URL } from '../lib/db.mjs';
import { scoreAnswers } from '../lib/scoring.mjs';
import { renderFreeReport } from '../lib/report.mjs';
import { tagBuyer } from '../lib/mailchimp.mjs';

const CONTENT = JSON.parse(readFileSync(new URL('../content/advice.json', import.meta.url), 'utf8'));
const ukDate = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
const fileName = name => `FFF-Results-${(name || '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') }.pdf`.replace('-.pdf', '.pdf');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const body = parseBody(req);
  if (!body) return res.status(400).json({ error: 'Invalid request.' });
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
  const marketing = body.marketing === true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return res.status(400).json({ error: 'Please add a valid email address.' });
  }

  const scoring = scoreAnswers(body.answers);
  if (!scoring) return res.status(400).json({ error: 'The answers are incomplete. Please finish the assessment.' });

  // Record the registration. A storage failure must not cost the reader their PDF.
  // When the run is stored, the PDF links straight to checkout for it.
  let buyUrl = null;
  const { values, missing } = readEnv(['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
  if (!missing.length) {
    const admin = fffAdmin(values.SUPABASE_URL, values.SUPABASE_SERVICE_ROLE_KEY);
    const token = 'free_' + crypto.randomBytes(12).toString('base64url');
    const { error } = await admin.from('runs').insert({
      token,
      name: name || email, email, answers: body.answers, scoring,
      scoring_version: scoring.version, marketing_opt_in: marketing,
    });
    if (error) console.error('[free-report] Could not store run:', error.message);
    else buyUrl = `${SITE_URL}/buy/${token}`;
    // Link the anonymous research row to this run, if the browser saved one.
    const responseId = typeof body.response_id === 'string' && /^[0-9a-f-]{36}$/i.test(body.response_id) ? body.response_id : null;
    if (!error && responseId) {
      const { error: linkError } = await admin.from('responses').update({ run_token: token }).eq('id', responseId).is('run_token', null);
      if (linkError) console.error('[free-report] Could not link response', responseId, linkError.message);
    }
  } else console.error('[free-report] Missing environment configuration:', missing.join(', '));

  await tagBuyer({ email, name, optIn: marketing, tag: 'FFF free PDF' });

  let pdf;
  try {
    pdf = await renderFreeReport({ name: name || 'Your results', scoring, content: CONTENT, date: ukDate(new Date()), proUrl: SITE_URL, buyUrl });
  } catch (e) {
    console.error('[free-report] Render failed:', e?.stack || e);
    return res.status(500).json({ error: 'Your PDF could not be built. Please try again in a minute.' });
  }
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName(name)}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  return res.status(200).send(pdf);
}
