import { readFileSync, writeFileSync } from 'node:fs';
import { scoreAnswers } from '../lib/scoring.mjs';
import { renderFreeReport } from '../lib/report.mjs';
const content = JSON.parse(readFileSync(new URL('../content/advice.json', import.meta.url)));
const items = JSON.parse(readFileSync(new URL('../lib/items.json', import.meta.url)));
const a = {}; items.forEach((it, i) => a[it.id] = 2 + (i % 4));
const s = scoreAnswers(a);
writeFileSync('samples/sample-free-results.pdf', await renderFreeReport({ name: 'Alex Morgan', scoring: s, content, date: '30 November 2026', proUrl: 'https://fff-assessment.themessagebusiness.com' }));
console.log(s.key, s.profileName, s.priorities.join(' | '));
