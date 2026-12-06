// =====================================================================
// api/save-response.mjs  ·  fff
// Stores every completed assessment, anonymously, in fff.responses: the
// sixty answers, the server's scoring and the optional background answers.
// No name, no email, no IP address. Returns the row id, which create-run
// uses to link the row to a Pro customer if the person goes on to buy.
// The browser never waits on this: results show whatever happens here.
// =====================================================================

import { readEnv, fffAdmin, parseBody } from '../lib/db.mjs';
import { scoreAnswers } from '../lib/scoring.mjs';
import { cleanBackground } from '../lib/background.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const { values, missing } = readEnv(['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']);
  if (missing.length) {
    console.error('[save-response] Missing environment configuration:', missing.join(', '));
    return res.status(500).json({ error: 'Not configured.' });
  }

  const body = parseBody(req);
  if (!body) return res.status(400).json({ error: 'Invalid JSON.' });

  const scoring = scoreAnswers(body.answers);
  if (!scoring) return res.status(400).json({ error: 'The answers are incomplete.' });

  // Keep only the sixty answers, as integers, whatever else was sent.
  const answers = {};
  for (let i = 1; i <= 60; i++) answers[i] = Number(body.answers[i]);

  const admin = fffAdmin(values.SUPABASE_URL, values.SUPABASE_SERVICE_ROLE_KEY);
  const { data, error } = await admin.from('responses').insert({
    answers,
    scoring,
    scoring_version: scoring.version,
    straight_line: scoring.straightLine,
    ...cleanBackground(body.background),
  }).select('id').single();

  if (error) {
    console.error('[save-response] Insert failed:', error.message);
    return res.status(500).json({ error: 'Could not save.' });
  }
  return res.status(200).json({ id: data.id });
}
