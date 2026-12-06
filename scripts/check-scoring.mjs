// Checks that the browser (index.html, calcScores) and the server
// (lib/scoring.mjs) score the same answers the same way: profile, the four
// dimension scores, the percentiles and the two priorities. Run after any change to either.
//   node scripts/check-scoring.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { scoreAnswers } from '../lib/scoring.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const el = () => ({ textContent: '', style: {}, classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {} });
const ctx = { document: { getElementById: el, querySelectorAll: () => [], addEventListener() {} }, window: { location: { search: '' }, addEventListener() {} }, console, setTimeout, clearTimeout, requestAnimationFrame: () => {} };
vm.createContext(ctx);
vm.runInContext(script + '\nthis.__score = a => { answers = a; const s = calcScores(); s.ranked = rankSubs(s).map(x => x[0]); return s; };', ctx);

let fails = 0;
const flat = {}; for (let i = 1; i <= 60; i++) flat[i] = 4;
console.log('All 4s: priorities are', scoreAnswers(flat).priorities.join(' and '));
for (let n = 0; n < 2000; n++) {
  const a = {}; const base = 1 + Math.floor(Math.random() * 5);
  for (let i = 1; i <= 60; i++) a[i] = Math.max(1, Math.min(5, base + Math.floor(Math.random() * 3) - 1));
  const b = ctx.__score(a), s = scoreAnswers(a);
  const same = b.key === s.key && b.fitP === s.fitP && b.focusP === s.focusP && b.fmP === s.fmP && b.fdP === s.fdP
    && b.pctiles.fit === s.percentiles.fit && b.pctiles.focus === s.percentiles.focus
    && b.pctiles.flairmsg === s.percentiles.fm && b.pctiles.flairdel === s.percentiles.fd
    && b.ranked[0] === s.priorities[0] && b.ranked[1] === s.priorities[1];
  if (!same && fails++ < 5) console.log('MISMATCH', JSON.stringify(a), b, s);
}
console.log(fails ? `${fails} mismatches` : 'Browser and server agree on 2,000 random answer sets.');
process.exit(fails ? 1 : 0);
