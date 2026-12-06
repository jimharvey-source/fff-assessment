// =====================================================================
// lib/scoring.mjs  ·  fff-pro
//
// Scores the sixty answers on the server, exactly as the free tool does in
// the browser (index.html, calcScores). The browser sends raw answers, never
// scores, so a report always matches what was answered.
//
// If calcScores in index.html ever changes, change this file in the same
// commit. items.json is extracted from the free tool's QUESTIONS array.
// =====================================================================

import { readFileSync } from 'node:fs';

const ITEMS = JSON.parse(readFileSync(new URL('./items.json', import.meta.url), 'utf8'));
const NORMS = JSON.parse(readFileSync(new URL('./norms.json', import.meta.url), 'utf8'));

// fff-1.1 (December 2026): the line between a small f and a capital F moved
// from 60 to 70. At 60, 71% of 439 earlier respondents came out as Complete
// Presenters. Runs scored under fff-1.0 keep their stored scoring, and the
// report reads the threshold from it, so an old report never changes.
export const SCORING_VERSION = 'fff-1.1';
export const THRESHOLD = 70;
export const NORM_N = NORMS.n;

// Percentage of the norm group scoring below this score. The norm group is
// the 439 cleaned Presentation Guru submissions (lib/norms.json).
export function percentile(dim, score) {
  const t = NORMS.below[dim];
  if (!t || !Number.isFinite(score)) return null;
  return t[Math.max(0, Math.min(100, Math.round(score)))];
}

export const PROFILE_NAMES = {
  FFF: 'Complete Presenter',
  FFf: 'Solid Presenter',
  FfF: 'Compelling Presenter',
  Fff: 'Knowledgeable Presenter',
  fFF: 'Natural Presenter',
  fFf: 'Clear Presenter',
  ffF: 'Engaging Presenter',
  fff: 'Developing Presenter',
};

// answers: object keyed by item id (1 to 60), each an integer 1 to 5.
// Returns null if the answers are incomplete or out of range.
export function scoreAnswers(answers) {
  if (!answers || typeof answers !== 'object') return null;
  const dims = { fit: [], focus: [], 'flair-msg': [], 'flair-del': [] };
  const subs = {};
  for (const item of ITEMS) {
    const raw = Number(answers[item.id]);
    if (!Number.isInteger(raw) || raw < 1 || raw > 5) return null;
    const sc = item.rev ? 6 - raw : raw;
    dims[item.dim].push(sc);
    if (!subs[item.sub]) subs[item.sub] = { dim: item.dim, scores: [] };
    subs[item.sub].scores.push(sc);
  }
  const pct = arr => Math.round((arr.reduce((a, b) => a + (b - 1), 0) / (arr.length * 4)) * 100);
  const fitP = pct(dims.fit), focusP = pct(dims.focus);
  const fmP = pct(dims['flair-msg']), fdP = pct(dims['flair-del']);
  const flairP = Math.round((fmP + fdP) / 2);
  const key = (fitP >= THRESHOLD ? 'F' : 'f') + (focusP >= THRESHOLD ? 'F' : 'f') + (flairP >= THRESHOLD ? 'F' : 'f');

  const subscales = Object.entries(subs).map(([name, d]) => ({
    name, dim: d.dim, items: d.scores.length, pct: pct(d.scores),
    band: pct(d.scores) >= THRESHOLD ? 'strength' : 'opportunity',
  }));
  // Lowest first, so the report names the same two priorities the reader
  // has just seen on the free results page.
  // Ties (fff-1.1): where two habits score the same, the one where this
  // reader sits lower against the norm group comes first. Ties beyond
  // that keep question order. The free results page sorts the same way.
  const subPct = sub => { const t = NORMS.belowSub?.[sub.name]; return t ? t[sub.pct] : 50; };
  const ranked = [...subscales].sort((a, b) => a.pct - b.pct || subPct(a) - subPct(b));
  const priorities = ranked.slice(0, 2).map(s => s.name);

  const raws = ITEMS.map(item => Number(answers[item.id]));
  const straightLine = raws.every(r => r === raws[0]);

  return {
    version: SCORING_VERSION,
    threshold: THRESHOLD,
    fitP, focusP, fmP, fdP, flairP, key,
    percentiles: {
      fit: percentile('fit', fitP), focus: percentile('focus', focusP),
      fm: percentile('flair-msg', fmP), fd: percentile('flair-del', fdP), flair: percentile('flair', flairP),
      n: NORM_N,
    },
    straightLine,
    profileName: PROFILE_NAMES[key],
    subscales: ranked,
    priorities,
  };
}
