// =====================================================================
// lib/report.mjs  ·  fff-pro
//
// Lays out the FFF Pro report as an A4 PDF with pdfkit. Every word comes
// from content/advice.json (the advice bank Jim approves) or from the three
// personal paragraphs the model writes. Nothing here invents copy.
//
// renderReport({ name, scoring, content, personal, storyUrl, date }) -> Buffer
// =====================================================================

import { BOOK, ONLINE } from './reading-notes.mjs';
import PDFDocument from 'pdfkit';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { you, youLower, doName } from './names.mjs';
import { readFileSync } from 'node:fs';

// Item wording, so the report can quote the reader's own answers (fff-1.2).
const ITEMS = JSON.parse(readFileSync(new URL('./items.json', import.meta.url), 'utf8'));
const NORMS = JSON.parse(readFileSync(new URL('./norms.json', import.meta.url), 'utf8'));
const AGREED = { 1: 'strongly disagreed with', 2: 'disagreed with', 3: 'neither agreed nor disagreed with', 4: 'agreed with', 5: 'strongly agreed with' };
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'].map(w => w[0].toUpperCase() + w.slice(1));
const ANSWER = { 1: 'Strongly disagree', 2: 'Disagree', 3: 'Neither', 4: 'Agree', 5: 'Strongly agree' };
// Percentage of the norm group scoring below this reader on one habit.
const subPct = sub => { const t = NORMS.belowSub?.[sub.name]; return t ? t[Math.max(0, Math.min(100, sub.pct))] : null; };
const higherThan = p => (p == null ? '' : p >= 10 ? `higher than ${p}% of presenters` : 'most room to grow among presenters');
// The reader's answers to one habit's statements, lowest first.
function answersFor(answers, subName) {
  if (!answers) return [];
  return ITEMS.filter(it => it.sub === subName)
    .map(it => ({ id: it.id, text: it.text, raw: Number(answers[it.id] ?? answers[String(it.id)]) }))
    .filter(a => a.raw >= 1 && a.raw <= 5)
    .sort((a, b) => a.raw - b.raw || a.id - b.id);
}
// Suggested reading pool, each article tagged to the statements it helps with.
const POOL = Object.values(JSON.parse(readFileSync(new URL('./reading-pool.json', import.meta.url), 'utf8')).articles);
const RANK = { 'Jim Harvey': 2, 'John Zimmer': 1 };
// Three articles for one habit, chosen from the reader's answers: the lowest
// answer first, then the next, so the reading follows what they told us.
// Without answers, or if the pool runs dry, the advice bank's list fills in.
function pickReading(subName, entry, n = 3) {
  const own = ITEMS.filter(it => it.sub === subName).map(it => it.id);
  const order = ANSWERS ? answersFor(ANSWERS, subName).map(a => a.id) : own;
  const out = [], seen = new Set([...PRINTED]);
  const fit = a => a.items.filter(i => own.includes(i)).length;
  for (let pass = 0; pass < 2 && out.length < n; pass++) {
    for (const id of order) {
      if (out.length >= n) break;
      const best = POOL.filter(a => a.items.includes(id) && !seen.has(a.url))
        .sort((a, b) => fit(b) - fit(a) || (RANK[b.author] || 0) - (RANK[a.author] || 0))[0];
      if (best) { out.push(best); seen.add(best.url); }
    }
  }
  for (const r of entry.reading || []) if (out.length < n && !seen.has(r.url)) { out.push(r); seen.add(r.url); }
  return out;
}
// URLs already printed in this report, so no article appears twice.
let PRINTED = new Set();

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FONTS = path.join(HERE, '..', 'fonts');

// The free tool's palette, so the report looks like the tool that sold it.
const C = {
  red: '#E8231A', navy: '#1A1A2E', ink: '#111111', muted: '#666666',
  line: '#DDDDDD', soft: '#F7F7F7', white: '#FFFFFF',
  fit: '#E8231A', focus: '#1A1A2E', 'flair-msg': '#B85C00', 'flair-del': '#006B5B',
};
const DIM_LABEL = { fit: 'Fit', focus: 'Focus', 'flair-msg': 'Flair: Message', 'flair-del': 'Flair: Delivery' };
const DIM_ORDER = ['fit', 'focus', 'flair-msg', 'flair-del'];

const PAGE_W = 595.28, PAGE_H = 841.89, M = 64, W = PAGE_W - 2 * M;
const BOTTOM = PAGE_H - 80;

function setupFonts(doc) {
  doc.registerFont('body', path.join(FONTS, 'Barlow-Regular.ttf'));
  doc.registerFont('medium', path.join(FONTS, 'Barlow-Medium.ttf'));
  doc.registerFont('semi', path.join(FONTS, 'Barlow-SemiBold.ttf'));
  doc.registerFont('bold', path.join(FONTS, 'Barlow-Bold.ttf'));
  doc.registerFont('italic', path.join(FONTS, 'Barlow-Italic.ttf'));
  doc.registerFont('display', path.join(FONTS, 'BarlowCondensed-Bold.ttf'));
}

// ---- text helpers -----------------------------------------------------
let BODY = 10.5;
// The line between a small f and a capital F. Read from the stored scoring
// in renderReport: 70 from fff-1.1, 60 for runs scored under fff-1.0.
let THRESH = 70;
const hi = sub => sub.pct >= THRESH;

function ensure(doc, h) { if (doc.y + h > BOTTOM) doc.addPage(); }
function eyebrow(doc, text, colour = C.red) {
  doc.font('semi').fontSize(9).fillColor(colour).text(text.toUpperCase(), M, doc.y, { characterSpacing: 1.5, width: W });
  doc.moveDown(0.3);
}
function title(doc, text, size = 30) {
  doc.font('display').fontSize(size).fillColor(C.navy).text(text.toUpperCase(), M, doc.y, { width: W, lineGap: -2 });
  doc.moveDown(0.25);
  doc.rect(M, doc.y, 56, 3).fill(C.red);
  doc.moveDown(1);
}
function h2(doc, text, colour = C.navy) {
  ensure(doc, 60);
  doc.moveDown(0.3);
  doc.font('bold').fontSize(12.5).fillColor(colour).text(text, M, doc.y, { width: W });
  doc.moveDown(0.3);
}
function para(doc, text, opts = {}) {
  ensure(doc, 40);
  doc.font(opts.font || 'body').fontSize(opts.size || BODY).fillColor(opts.colour || C.ink)
     .text(text, opts.x || M, doc.y, { width: opts.width || W, lineGap: 3 });
  doc.moveDown(0.55);
}
function labelled(doc, label, text) {
  if (!text) { h2(doc, label); return; }
  ensure(doc, 50);
  doc.font('bold').fontSize(11).fillColor(C.navy).text(label + '. ', M, doc.y, { continued: true, width: W, lineGap: 3.5 })
     .font('body').fillColor(C.ink).text(text);
  doc.moveDown(0.6);
}
function list(doc, items, numbered) {
  items.forEach((it, i) => {
    ensure(doc, 36);
    const y = doc.y;
    doc.font('semi').fontSize(BODY).fillColor(C.red).text(numbered ? `${i + 1}.` : '•', M, y, { width: 18 });
    doc.font('body').fontSize(BODY).fillColor(C.ink).text(it, M + 20, y, { width: W - 20, lineGap: 3 });
    doc.moveDown(BODY < 10.5 ? 0.25 : 0.4);
  });
  doc.moveDown(0.3);
}
function personal(doc, text) {
  // The model's paragraph sits in a quiet panel, so the reader sees it is theirs.
  doc.font('body').fontSize(BODY);
  const h = doc.heightOfString(text, { width: W - 32, lineGap: 3 }) + 40;
  ensure(doc, h + 10);
  const y = doc.y;
  doc.rect(M, y, W, h).fill(C.soft);
  doc.rect(M, y, 3, h).fill(C.red);
  doc.font('semi').fontSize(8.5).fillColor(C.red).text('SPECIFIC FEEDBACK FOR YOU', M + 16, y + 12, { characterSpacing: 1.2 });
  doc.font('body').fontSize(BODY).fillColor(C.ink).text(text, M + 16, y + 27, { width: W - 32, lineGap: 3 });
  doc.y = y + h + 14;
}
function blocks(doc, list_, fill) {
  for (const b of list_) {
    if (b.type === 'p') para(doc, fill(b.text));
    else if (b.type === 'labelled') labelled(doc, fill(b.label), fill(b.text));
    else if (b.type === 'bullets') list(doc, b.items.map(fill), false);
    else if (b.type === 'numbers') list(doc, b.items.map(fill), true);
  }
}

// ---- charts -------------------------------------------------------------
function bar(doc, x, y, w, pct, colour, h = 8) {
  doc.rect(x, y, w, h).fill('#EEEEEE');
  doc.rect(x, y, Math.max(2, w * pct / 100), h).fill(colour);
  // The threshold line: where a small f becomes a capital F.
  doc.save().lineWidth(1).strokeColor(C.navy).dash(2, { space: 2 })
     .moveTo(x + w * THRESH / 100, y - 3).lineTo(x + w * THRESH / 100, y + h + 3).stroke().restore();
}

function dimensionTiles(doc, s) {
  const vals = { fit: s.fitP, focus: s.focusP, 'flair-msg': s.fmP, 'flair-del': s.fdP };
  const pc = s.percentiles ? { fit: s.percentiles.fit, focus: s.percentiles.focus, 'flair-msg': s.percentiles.fm, 'flair-del': s.percentiles.fd } : null;
  const th = pc ? 116 : 92;
  const gap = 10, tw = (W - 3 * gap) / 4, y = doc.y;
  DIM_ORDER.forEach((d, i) => {
    const x = M + i * (tw + gap);
    doc.rect(x, y, tw, th).fill(C.soft);
    doc.rect(x, y, tw, 3).fill(C[d]);
    doc.font('semi').fontSize(8.5).fillColor(C[d]).text(DIM_LABEL[d].toUpperCase(), x + 10, y + 12, { width: tw - 20, characterSpacing: 1 });
    doc.font('display').fontSize(32).fillColor(C.navy).text(String(vals[d]), x + 10, y + 26, { width: tw - 20 });
    doc.font('body').fontSize(8.5).fillColor(C.muted).text('out of 100', x + 10, y + 62, { width: tw - 20 });
    bar(doc, x + 10, y + 78, tw - 20, vals[d], C[d], 5);
    if (pc && pc[d] != null) {
      doc.font('body').fontSize(8).fillColor(C.muted)
         .text(pc[d] >= 10 ? `Higher than ${pc[d]}% of presenters` : 'Most room to grow among presenters', x + 10, y + 92, { width: tw - 20 });
    }
  });
  doc.y = y + th + 8;
  if (pc) {
    doc.font('body').fontSize(8.5).fillColor(C.muted)
       .text(`The comparison is with ${s.percentiles.n} presenters who took an earlier version of the assessment between 2021 and 2026.`, M, doc.y, { width: W });
    doc.moveDown(0.9);
  }
}

function subscaleChart(doc, s, priorities) {
  // Every subscale, ranked from most to gain to strongest, coloured by dimension.
  const labelW = 230, barX = M + labelW + 10, barW = W - labelW - 50;
  for (const sub of s.subscales) {
    ensure(doc, 20);
    const y = doc.y, isP = priorities.includes(sub.name);
    doc.font(isP ? 'bold' : 'body').fontSize(9.5).fillColor(C.ink).text(doName(sub.name), M, y, { width: labelW, lineBreak: false, ellipsis: true });
    bar(doc, barX, y + 2, barW, sub.pct, C[sub.dim], 7);
    doc.font(isP ? 'bold' : 'medium').fontSize(9.5).fillColor(C.navy).text(String(sub.pct), barX + barW + 8, y, { width: 30 });
    doc.y = y + 17;
  }
  doc.moveDown(0.4);
  doc.font('body').fontSize(8.5).fillColor(C.muted)
     .text(`The dashed line marks ${THRESH}. Bold rows are your two development priorities. Colours show the dimension: red Fit, navy Focus, amber Flair: Message, green Flair: Delivery.`, M, doc.y, { width: W });
}

// ---- pages ----------------------------------------------------------------
function cover(doc, { name, s, date, label = 'FFF PRO\nREPORT' }) {
  doc.rect(0, 0, PAGE_W, PAGE_H).fill(C.navy);
  doc.rect(0, 0, PAGE_W, 10).fill(C.red);
  doc.font('semi').fontSize(10).fillColor(C.red).text('FIT  ·  FOCUS  ·  FLAIR', M, 150, { characterSpacing: 3 });
  doc.font('display').fontSize(54).fillColor(C.white).text(label, M, 172, { lineGap: -8 });
  doc.rect(M, doc.y + 12, 64, 4).fill(C.red);
  doc.font('semi').fontSize(10).fillColor(C.red).text('PREPARED FOR', M, 430, { characterSpacing: 2 });
  doc.font('medium').fontSize(24).fillColor(C.white).text(name, M, 448, { width: W });
  doc.font('body').fontSize(11).fillColor('#BBBBCC').text(date, M, 482);
  doc.font('body').fontSize(9).fillColor('#9999AA')
     .text('Jim Harvey  ·  The Message Business\nwww.themessagebusiness.com', M, PAGE_H - 110, { lineGap: 3 });
}

// The reader's own shape across Fit, Focus and Flair, so two people with the
// same three letters still read different first lines.
function pattern(s) {
  const d = [['Fit', s.fitP], ['Focus', s.focusP], ['Flair', s.flairP]];
  const top = [...d].sort((a, b) => b[1] - a[1])[0], low = [...d].sort((a, b) => a[1] - b[1])[0];
  if (top[1] === low[1]) return `Your Fit, Focus and Flair scores are all ${top[1]}. `;
  if (top[1] - low[1] < 5) return `Your Fit, Focus and Flair scores sit within ${top[1] - low[1]} points of each other. `;
  return `Your strongest dimension is ${top[0]}, at ${top[1]}. Your lowest is ${low[0]}, at ${low[1]}. `;
}

function onePage(doc, { s, content, priorities }) {
  eyebrow(doc, 'Your results on one page');
  title(doc, s.profileName);
  para(doc, `Your profile is ${s.key}: ${content.profiles[s.key].tag.toLowerCase()}. ${pattern(s)}Your two development priorities are ${youLower(priorities[0])} and ${youLower(priorities[1])}.`, { font: 'medium' });
  dimensionTiles(doc, s);
  subscaleChart(doc, s, priorities);
}

// "What you told us": the reader's own answers to a habit's statements.
function toldUs(doc, list_, colour) {
  if (!list_.length) return;
  doc.font('body').fontSize(9.5);
  const h = 28 + list_.reduce((a, x) => a + doc.heightOfString(x.text, { width: W - 120 }) + 6, 0);
  ensure(doc, h);
  h2(doc, 'What you told us', colour);
  for (const a of list_) {
    const y = doc.y;
    doc.font('semi').fontSize(9).fillColor(a.raw >= 5 ? C.muted : colour).text(ANSWER[a.raw].toUpperCase(), M, y + 1, { width: 104, characterSpacing: 0.6 });
    doc.font('body').fontSize(9.5).fillColor(C.ink).text(a.text, M + 112, y, { width: W - 112, lineGap: 2 });
    doc.y = Math.max(doc.y, y + 12) + 3;
  }
  doc.moveDown(0.4);
}

// Which of the four bands this reader falls in (advice bank: Your report in context).
function bandOf(s) {
  const p = s.percentiles || {};
  const pcs = [p.fit, p.focus, p.fm, p.fd].filter(x => x != null);
  const caps = s.key.replace(/f/g, '').length;
  if (s.key === 'FFF' && pcs.length === 4 && Math.min(...pcs) >= 80) return 'highly skilled';
  if (s.key === 'FFF') return 'strong';
  if (caps === 0) return 'developing';
  return 'mixed';
}

// The first page after the cover: the reader in context, in plain words,
// before any method. Band, strongest habits, two priorities with the reader's
// own lowest answer for each, and how their sixty answers fell.
function youPage(doc, { s, content, priorities, firstName }) {
  const cx = content.context;
  const band = bandOf(s);
  const p = s.percentiles || {};
  const pcs = [p.fit, p.focus, p.fm, p.fd].filter(x => x != null);
  const dimsF = [['Fit', s.fitP], ['Focus', s.focusP], ['Flair', s.flairP]];
  const strong = dimsF.filter(d => d[1] >= THRESH).map(d => d[0]), growth = dimsF.filter(d => d[1] < THRESH).map(d => d[0]);
  const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
  const pcts = s.subscales.map(x => x.pct), spread = Math.max(...pcts) - Math.min(...pcts);
  const fill = t => t.replace('[Name]', firstName)
    .replace('[lowest]', String(pcs.length ? Math.min(...pcs) : '')).replace('[overall]', String(pcs.length ? Math.round(pcs.reduce((a, b) => a + b, 0) / pcs.length) : ''))
    .replace('[n]', String(p.n || 439)).replaceAll('[strengths]', and(strong)).replaceAll('[growth]', and(growth)).replace('Your fifteen scores sit within [spread] of each other.', spread === 0 ? 'All fifteen of your scores are the same.' : 'Your fifteen scores sit within [spread] of each other.').replace('within [spread] of each other', `within ${WORDS[spread]?.toLowerCase() || spread} point${spread === 1 ? '' : 's'} of each other`);

  eyebrow(doc, 'Your report');
  doc.font('display').fontSize(28);
  title(doc, cx[band].headline, doc.widthOfString(cx[band].headline.toUpperCase()) > W ? 22 : 28);
  const opener = content.preface[0].blocks[0];
  // Jim's opening line, without the name: the band paragraph that follows opens with it.
  if (opener?.type === 'p') para(doc, opener.text.replace(/^\[Name\], this/, 'This'), { font: 'medium' });
  cx[band].paras.forEach(t => para(doc, fill(t)));
  if (spread < 5) para(doc, fill(cx['even scores'].paras[0]));

  // Strongest habits: skipped when the scores are even, where any pick would be arbitrary.
  if (spread >= 5) {
    const rest = [...s.subscales].filter(x => !priorities.includes(x.name)).sort((a, b) => b.pct - a.pct || (subPct(b) ?? 0) - (subPct(a) ?? 0));
    const best = rest[0].pct, tied = rest.filter(x => x.pct === best);
    // Below the line, these are not strengths yet: call them steadiest (8 Dec 2026).
    h2(doc, best >= THRESH ? 'Where you are strongest' : 'Where you are steadiest');
    // A tie at the top is named in full, so no habit is picked at random.
    const top = tied.length > 3 ? tied : rest.slice(0, 3);
    if (tied.length > 3) para(doc, `${WORDS[tied.length] || tied.length} of your habits score ${best}:`);
    list(doc, top.map(x => tied.length > 3 ? doName(x.name) : `${doName(x.name)}, ${x.pct}${subPct(x) != null && x.pct < 100 ? `: ${higherThan(subPct(x))}` : ''}`), false);
  }

  h2(doc, 'Where to start');
  priorities.forEach((n, i) => {
    const sub = s.subscales.find(x => x.name === n);
    const low = answersFor(ANSWERS, n)[0];
    const line = `${doName(n)}, ${sub.pct}.` + (low ? ` Your lowest answer here: you ${AGREED[low.raw]} "${low.text.replace(/\.$/, '')}".` : '');
    labelled(doc, `Priority ${i + 1}`, line);
  });
  // Explain the tie rule only where a tie decided a priority.
  const ranked = s.subscales.map(x => x.pct);
  if (ranked[0] === ranked[1] || ranked[1] === ranked[2]) para(doc, cx['why these two'].paras[0], { colour: C.muted, size: 9.5 });

  if (ANSWERS) {
    const counts = [5, 4, 3, 2, 1].map(r => [r, ITEMS.filter(it => Number(ANSWERS[it.id] ?? ANSWERS[String(it.id)]) === r).length]).filter(c => c[1]);
    const words = counts.map(([r, n]) => `${ANSWER[r].toLowerCase()} to ${n}`);
    const said = counts.length === 1 ? `You answered ${ANSWER[counts[0][0]].toLowerCase()} to all sixty statements.`
      : `Of the sixty statements, you answered ${and(words)}.`;
    const sharpen = band === 'highly skilled' && counts.length > 1
      ? ` The statements where you held back from strongly agree are where the sharpening sits. The priority pages show you yours.` : '';
    h2(doc, 'How you answered');
    para(doc, said + sharpen);
  }
  const use = content.preface[3]?.blocks?.[0];
  // Only where it fits: on its own it left a page with one line on it (8 Dec 2026).
  if (use?.type === 'p') {
    doc.font('medium').fontSize(BODY);
    if (doc.y + 0.4 * doc.currentLineHeight() + Math.max(40, doc.heightOfString(use.text, { width: W, lineGap: 3 })) <= BOTTOM) { doc.moveDown(0.4); para(doc, use.text, { font: 'medium' }); }
  }
}

// The method, after the results: Fit, Focus and Flair, how to read the
// scores, and how to use the report (advice bank preface, pages 2 to 4).
function aboutPages(doc, { content, fill }) {
  content.preface.slice(1, 3).forEach((pg, i) => {
    if (i === 0) { doc.addPage(); eyebrow(doc, 'About this report'); }
    else doc.moveDown(1.2);
    title(doc, pg.title, 24); blocks(doc, pg.blocks, fill);
  });
}

function profilePage(doc, { s, content, personal: text }) {
  const p = content.profiles[s.key];
  eyebrow(doc, "Your profile");
  title(doc, p.name);
  para(doc, p.tag, { font: 'italic', colour: C.muted });
  h2(doc, 'What your profile says');
  for (const x of p.says) x === '[[PERSONAL]]' ? personal(doc, text) : para(doc, x);
  h2(doc, 'Questions to reflect on');
  list(doc, p.questions, true);
  h2(doc, 'One thing to try');
  para(doc, p.tryThis, { font: 'medium' });
}

const STATUS = { 1: 'Your first focus', 2: 'Your second focus' };
function statusLabel(sub, priorityNo) {
  if (priorityNo) return STATUS[priorityNo];
  return hi(sub) ? 'A strength you can rely on, and still develop' : 'Next in line';
}
function notebook(doc, note, colour) {
  if (!note) return;
  doc.font('italic').fontSize(12);
  const qh = doc.heightOfString(`"${note.text}"`, { width: W - 24, lineGap: 3 });
  ensure(doc, qh + 34);
  const y = doc.y + 4;
  doc.rect(M, y, 3, qh + 20).fill(colour);
  doc.font('italic').fontSize(12).fillColor(C.navy).text(`"${note.text}"`, M + 16, y, { width: W - 24, lineGap: 3 });
  doc.font('semi').fontSize(8.5).fillColor(C.muted).text(`FROM JIM'S NOTEBOOK  ·  ${note.source.toUpperCase()}`, M + 16, doc.y + 4, { characterSpacing: 1 });
  doc.y = y + qh + 26;
}
// "Further development": the workbook, then one or two articles, each with a line on
// why it is worth reading. Kept together on one page.
function reading(doc, entry, alsoRead = false, colour = C.navy) {
  const key = entry.name;
  const book = BOOK[key] || entry.deeper;
  const online = entry.online ? { ...entry.online, ...(ONLINE[key] || {}) } : null;
  const also = alsoRead && (entry.reading || []).find(r => !entry.online || r.url !== entry.online.url);
  const items = [];
  if (online && !PRINTED.has(online.url)) items.push({ label: 'READ ONLINE', ...online, site: 'Presentation Guru' });
  if (also && !PRINTED.has(also.url)) items.push({ label: 'ALSO READ', ...also });
  items.forEach(it => PRINTED.add(it.url));

  doc.font('body').fontSize(9.5);
  let h = 44 + doc.heightOfString(book, { width: W - 20, lineGap: 2 });
  for (const it of items) {
    doc.font('semi').fontSize(10); h += 16 + doc.heightOfString(it.title, { width: W - 20 });
    if (it.why) { doc.font('body').fontSize(9.5); h += 4 + doc.heightOfString(it.why, { width: W - 20, lineGap: 2 }); }
  }
  ensure(doc, h + 12);
  doc.moveDown(0.6);
  const y0 = doc.y;
  const x = M + 14, w = W - 20;
  doc.font('semi').fontSize(8.5).fillColor(colour).text('FURTHER DEVELOPMENT', x, y0, { characterSpacing: 1.2 });
  doc.moveDown(0.35);
  doc.font('semi').fontSize(8).fillColor(C.muted).text('FROM THE FFF WORKBOOK', x, doc.y, { characterSpacing: 1 });
  doc.font('body').fontSize(9.5).fillColor(C.ink).text(`Fit, Focus and Flair, ${book}`, x, doc.y + 1, { width: w, lineGap: 2 });
  if (items.length) { doc.moveDown(0.5); doc.font('semi').fontSize(8).fillColor(C.muted).text('ARTICLES THAT WILL HELP', x, doc.y, { characterSpacing: 1, width: w }); }
  for (const it of items) {
    doc.moveDown(0.3);
    const by = [it.author, it.site].filter(Boolean).join(', ');
    doc.font('body').fontSize(8).fillColor(C.muted).text(by, x, doc.y, { width: w });
    doc.font('semi').fontSize(10).fillColor(C.navy).text(it.title, x, doc.y + 1, { width: w, link: it.url, underline: true });
    if (it.why) doc.font('body').fontSize(9.5).fillColor(C.ink).text(it.why, x, doc.y + 2, { width: w, lineGap: 2, link: null, underline: false });
  }
  const y1 = doc.y + 4;
  doc.save().rect(M, y0 - 2, 3, y1 - y0 + 2).fill(colour).restore();
  doc.y = y1;
}

// Priority pages end with one section, Further development: a story from
// the book, the workbook exercise, and three articles chosen from the
// reader's answers. The articles stay together; the rest can break a page.
function goFurther(doc, entry, colour) {
  const book = BOOK[entry.name] || entry.deeper;
  const fresh = pickReading(entry.name, entry);
  const label = t => { doc.moveDown(0.3); doc.font('semi').fontSize(8.5).fillColor(colour).text(t.toUpperCase(), M, doc.y, { characterSpacing: 1.2, width: W }); doc.moveDown(0.3); };
  ensure(doc, 140);
  doc.moveDown(0.8);
  doc.moveTo(M, doc.y).lineTo(M + W, doc.y).lineWidth(0.5).strokeColor(C.line).stroke();
  doc.moveDown(0.6);
  h2(doc, 'Further development', colour);
  // If the story and exercise would spill a few lines onto a new page, set
  // them a little smaller so they finish on this one.
  const keep = BODY;
  const artH = () => { doc.font('body').fontSize(9.5); return 40 + fresh.reduce((a, r) => a + 22 + doc.heightOfString(`${r.author}, ${r.site}. ${r.why}`, { width: W, lineGap: 2 }), 0); };
  const rest = size => { doc.font('body').fontSize(size); return 120 + (entry.story ? doc.heightOfString(entry.story, { width: W, lineGap: 3 }) : 0)
    + doc.heightOfString(`Fit, Focus and Flair, ${book}`, { width: W, lineGap: 3 })
    + (entry.tool ? entry.tool.steps.reduce((a, t) => a + doc.heightOfString(t, { width: W - 20, lineGap: 3 }) + size * 0.4 * 1.2, 0) : 0) + artH(); };
  const over = doc.y + rest(BODY) - BOTTOM;
  if (over > 0 && over < 160) { for (BODY = keep; BODY > 9.5 && doc.y + rest(BODY) > BOTTOM; BODY -= 0.25); }
  if (entry.story) { label('A story from the book'); para(doc, entry.story); }
  label('From the FFF workbook');
  para(doc, `Fit, Focus and Flair, ${book}`);
  if (entry.tool) {
    doc.font('italic').fontSize(9.5).fillColor(C.muted).text(entry.tool.source, M, doc.y, { width: W });
    doc.moveDown(0.4);
    list(doc, entry.tool.steps, true);
  }
  if (fresh.length) {
    ensure(doc, artH());
    label('Articles that will help');
    for (const r of fresh) {
      PRINTED.add(r.url);
      doc.font('semi').fontSize(BODY).fillColor(C.navy).text(r.title, M, doc.y, { width: W, link: r.url, underline: true });
      doc.font('body').fontSize(9.5).fillColor(C.muted).text(`${r.author}, ${r.site}. ${r.why}`, M, doc.y + 1, { width: W, lineGap: 2, link: null, underline: false });
      doc.moveDown(0.6);
    }
  }
  BODY = keep;
}

function priorityHeight(doc, sub, entry, personalText, size, withNote = true) {
  const band = hi(sub) ? 'high' : 'low';
  const tx = (s, w = W) => { doc.font('body').fontSize(size); return doc.heightOfString(s, { width: w, lineGap: 3 }) + size * 0.55 * 1.2; };
  let h = 125;                                             // eyebrow, title, score block
  h += 4 * 26;                                             // four headings
  h += tx(entry.measures) + tx(entry.score[band]) + tx(entry.matters);
  if (personalText) h += tx(personalText, W - 32) + 54;
  if (withNote && entry.note) { doc.font('italic').fontSize(12); h += doc.heightOfString(`"${entry.note.text}"`, { width: W - 24, lineGap: 3 }) + 30; }
  for (const it of entry.practiseList[band]) h += tx(it, W - 20);
  if (ANSWERS) h += 40 + answersFor(ANSWERS, sub.name).reduce((a, x) => { doc.font('body').fontSize(9.5); return a + doc.heightOfString(x.text, { width: W - 120 }) + 6; }, 0);
  return h + 36;                                           // reading lines
}

function subscalePage(doc, { sub, entry, rank, priorityNo, personalText }) {
  // Fit the page: step the body size down so a priority fits on one page if it can.
  let showNote = true;
  const fits = () => M + priorityHeight(doc, sub, entry, personalText, BODY, showNote) <= BOTTOM;
  BODY = 10.5;
  while (BODY > 9.5 && !fits()) BODY -= 0.25;
  // Still too long at the smallest size: keep the notebook line, go back to
  // full size, and let the priority page run onto a second page.
  if (!fits()) BODY = 10.5;
  const band = hi(sub) ? 'high' : 'low';
  const colour = C[sub.dim];
  eyebrow(doc, priorityNo ? `Development priority ${priorityNo}  ·  ${entry.dimLabel}` : `${entry.dimLabel}  ·  ranked ${rank} of 15`, colour);
  // Long subscale names drop a size so the title stays on one line.
  doc.font('display').fontSize(30);
  title(doc, doName(sub.name), doc.widthOfString(doName(sub.name).toUpperCase()) > W ? 24 : 30);
  doc.y -= 8;
  const y = doc.y;
  doc.font('display').fontSize(30).fillColor(colour).text(String(sub.pct), M, y - 4, { width: 60 });
  doc.font('body').fontSize(9).fillColor(C.muted).text('out of 100', M, y + 28, { width: 60 });
  bar(doc, M + 70, y + 12, W - 70, sub.pct, colour, 9);
  const hp = higherThan(subPct(sub));
  doc.font('semi').fontSize(9).fillColor(C.navy)
     .text(statusLabel(sub, priorityNo) + (hp ? `  ·  ${hp[0].toUpperCase() + hp.slice(1)}` : ''), M + 70, y + 30, { width: W - 70 });
  doc.y = y + 46;
  h2(doc, 'What this measures', colour); para(doc, entry.measures);
  if (priorityNo) toldUs(doc, answersFor(ANSWERS, sub.name), colour);
  h2(doc, 'What your score tells you', colour); para(doc, entry.score[band]);
  if (personalText) personal(doc, personalText);
  h2(doc, 'Why it matters in the room', colour); para(doc, entry.matters);
  if (showNote) notebook(doc, entry.note, colour);
  h2(doc, 'What to practise next', colour); list(doc, entry.practiseList[band], true);
  if (priorityNo) goFurther(doc, entry, colour); else reading(doc, entry, false, colour);
  BODY = 10.5;
}

// The other thirteen subscales flow on, as many to a page as fit, under the
// same four headers set as run-in labels. A block never splits across pages.
function compactParts(entry, sub) {
  const band = hi(sub) ? 'high' : 'low';
  return [
    ['What this measures', entry.measures],
    ['What your score tells you', entry.score[band]],
    ['Why it matters in the room', entry.matters],
  ];
}
function compactHeight(doc, sub, entry) {
  let h = 14;                                                             // eyebrow
  doc.font('display').fontSize(20); h += doc.heightOfString(doName(sub.name).toUpperCase(), { width: W - 80 }) + 2;
  h += 26;                                                                // score line
  for (const [l, x] of compactParts(entry, sub)) { doc.font('body').fontSize(10); h += doc.heightOfString(`${l}. ${x}`, { width: W, lineGap: 2.5 }) + 4; }
  h += 15;                                                                // practise label
  for (const it of entry.practiseList[hi(sub) ? 'high' : 'low']) { doc.font('body').fontSize(10); h += doc.heightOfString(it, { width: W - 18, lineGap: 2.5 }) + 3; }
  return h + 50;                                                          // reading lines and gap
}
function compactSubscale(doc, { sub, entry, rank }) {
  const colour = C[sub.dim], band = hi(sub) ? 'high' : 'low';
  const sep = doc.y > 120 ? 20 : 0;
  const need = compactHeight(doc, sub, entry) + sep;
  // A block may run onto the next page, but only after its headers, its three
  // run-in paragraphs and its first two practice steps are on this one.
  const items = entry.practiseList[band];
  doc.font('body').fontSize(10);
  const tail = items.slice(2).reduce((a, it) => a + doc.heightOfString(it, { width: W - 18, lineGap: 2.5 }) + 3, 0) + 36;
  if (doc.y + need > BOTTOM && doc.y + need - tail > BOTTOM) doc.addPage();
  else if (doc.y > 120) {                                                 // a rule between blocks on the same page
    doc.moveTo(M, doc.y + 2).lineTo(M + W, doc.y + 2).lineWidth(0.5).strokeColor(C.line).stroke();
    doc.y += 18;
  }
  doc.font('semi').fontSize(8.5).fillColor(colour).text(`${entry.dimLabel}  ·  ranked ${rank} of 15`.toUpperCase(), M, doc.y, { characterSpacing: 1.4 });
  doc.moveDown(0.25);
  doc.font('display').fontSize(20).fillColor(C.navy).text(doName(sub.name).toUpperCase(), M, doc.y, { width: W - 80 });
  const y = doc.y + 4;
  doc.font('display').fontSize(18).fillColor(colour).text(String(sub.pct), M, y - 2, { width: 34 });
  bar(doc, M + 40, y + 5, 200, sub.pct, colour, 6);
  const hp = higherThan(subPct(sub));
  doc.font('semi').fontSize(8.5).fillColor(C.navy).text(statusLabel(sub) + (hp ? `. Your score is ${hp}.` : ''), M + 252, y - 1, { width: W - 252, lineGap: 1 });
  doc.y = y + 26;
  for (const [l, x] of compactParts(entry, sub)) {
    doc.font('bold').fontSize(10).fillColor(colour).text(l + '. ', M, doc.y, { continued: true, width: W, lineGap: 2.5 })
       .font('body').fillColor(C.ink).text(x);
    doc.moveDown(0.35);
  }
  doc.font('bold').fontSize(10).fillColor(colour).text('What to practise next', M, doc.y);
  doc.moveDown(0.2);
  entry.practiseList[band].forEach((it, i) => {
    doc.font('body').fontSize(10);
    // The last step keeps the reading lines with it.
    const keep = 0; // the reading panel keeps itself together
    if (doc.y + doc.heightOfString(it, { width: W - 18, lineGap: 2.5 }) + keep > BOTTOM) doc.addPage();
    const yy = doc.y;
    doc.font('semi').fontSize(10).fillColor(colour).text(`${i + 1}.`, M, yy, { width: 16 });
    doc.font('body').fontSize(10).fillColor(C.ink).text(it, M + 18, yy, { width: W - 18, lineGap: 2.5 });
    doc.moveDown(0.25);
  });
  doc.moveDown(0.3);
  reading(doc, entry, true, colour);
  doc.moveDown(0.6);
}

function planPage(doc, { s, content, priorities }) {
  const [p1, p2] = priorities.map(n => s.subscales.find(x => x.name === n));
  const prac = sub => content.subscales[sub.name].practise[hi(sub) ? 'high' : 'low'];
  eyebrow(doc, 'Your 90-day plan');
  title(doc, 'Ninety days, two habits');
  BODY = 9.5;                                              // six practice steps and the plan text on one page
  const fill = t => t
    .replace('[Priority 1 name]', doName(p1.name)).replace('[Priority 2 name]', doName(p2.name))
    .replace('[Priority 1 score]', String(p1.pct)).replace('[Priority 2 score]', String(p2.pct));
  const steps = sub => content.subscales[sub.name].practiseList[hi(sub) ? 'high' : 'low'];
  // Space between the month headings is what pushes long plans over a page.
  const h2Plan = text => { doc.moveDown(0.15); doc.font('bold').fontSize(11.5).fillColor(C.navy).text(text, M, doc.y, { width: W }); doc.moveDown(0.15); };
  for (const b of content.plan) {
    if (b.type === 'p' && /^\[Steps 1 to 3 from the Priority 1/i.test(b.text)) list(doc, steps(p1).slice(0, 3), true);
    else if (b.type === 'p' && /^\[Steps 1 to 3 from the Priority 2/i.test(b.text)) list(doc, steps(p2).slice(0, 3), true);
    else if (b.type === 'p' && /^\[Steps 4 and 5 from both/i.test(b.text)) list(doc, [...steps(p1).slice(3), ...steps(p2).slice(3)], false);
    else if (b.type === 'p' && /^\[What to practise next, from the Priority 1/i.test(b.text)) para(doc, prac(p1), { font: 'medium' });
    else if (b.type === 'p' && /^\[What to practise next, from the Priority 2/i.test(b.text)) para(doc, prac(p2), { font: 'medium' });
    else if (b.type === 'labelled' && !b.text) h2Plan(fill(b.label));
    else blocks(doc, [b], fill);
  }
  BODY = 10.5;
}

function nextPage(doc, { s, content, priorities, storyUrl }) {
  eyebrow(doc, 'What next');
  title(doc, 'Where to go from here');
  // The full story-building pitch only when a priority sits in Fit or Focus.
  // Where both priorities are Flair habits, the shorter line fits better.
  const storyFirst = priorities.some(n => ['fit', 'focus'].includes(s.subscales.find(x => x.name === n).dim));
  for (const b of content.next) {
    if (b.type === 'labelled' && b.label === 'StoryMachine') {
      const full = b.text.replace(/^\[[^\]]*\]\s*/, '');
      const alt = content.next.find(x => x.type === 'p' && /^\[Shown when both/i.test(x.text));
      const text = storyFirst ? full : alt.text.replace(/^\[[^\]]*\]\s*/, '');
      // Name where this reader's priorities actually sit (fff-1.1).
      // Name the reader's two priorities themselves (fff-1.2): a label for
      // the dimension can say something the priorities do not.
      const said = `Your two priorities are ${youLower(priorities[0])} and ${youLower(priorities[1])}.`;
      const fitted = text.replace('Your priorities sit in building the story.', said);
      labelled(doc, 'StoryMachine', fitted.replace('storymachine.themessagebusiness.com/fffpro', storyUrl));
      continue;
    }
    if (b.type === 'p' && /^\[Shown when both/i.test(b.text)) continue;
    if (b.type === 'p' && b.text === 'Jim Harvey') { para(doc, 'Jim Harvey', { font: 'semi' }); continue; }
    blocks(doc, [b], t => t);
  }
}

function stamp(doc, name, product = 'FFF Pro Report') {
  const range = doc.bufferedPageRange();
  for (let i = range.start + 1; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const mb = doc.page.margins.bottom; doc.page.margins.bottom = 0;
    doc.rect(0, 0, PAGE_W, 4).fill(C.red);
    doc.font('body').fontSize(8).fillColor(C.muted)
       .text(`${name}  ·  ${product}  ·  Private and confidential`, M, 30, { width: W, align: 'left', lineBreak: false });
    doc.text(`© Jim Harvey, The Message Business 2026`, M, PAGE_H - 40, { width: W / 2, lineBreak: false });
    doc.text(`Page ${i + 1} of ${range.count}`, M + W / 2, PAGE_H - 40, { width: W / 2, align: 'right', lineBreak: false });
    doc.page.margins.bottom = mb;
  }
}

let ANSWERS = null;
export function renderReport({ name, scoring: s, content, personal: P, storyUrl, date, answers = null }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margins: { top: 64, bottom: 64, left: M, right: M }, bufferPages: true,
      info: { Title: `FFF Pro Report: ${name}`, Author: 'Jim Harvey, The Message Business', Subject: `${s.key} ${s.profileName}` } });
    const chunks = [];
    doc.on('data', c => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    setupFonts(doc);

    THRESH = Number.isFinite(s.threshold) ? s.threshold : 60;
    ANSWERS = answers; PRINTED = new Set();
    const priorities = s.priorities;
    const firstName = name.split(/\s+/)[0];
    const fillPreface = t => t.replace('[Name]', firstName).replace('[code]', s.key).replace('[profile name]', s.profileName).replaceAll('[threshold]', String(THRESH));

    cover(doc, { name, s, date });
    // fff-1.2: the reader first, the method later. Content built before the
    // "Your report in context" section existed falls back to the old preface.
    if (content.context) { doc.addPage(); youPage(doc, { s, content, priorities, firstName }); }
    else content.preface.forEach((pg, i) => {
      if (i % 2 === 0) { doc.addPage(); eyebrow(doc, 'Preface'); }
      else doc.moveDown(1.2);
      title(doc, pg.title); blocks(doc, pg.blocks, fillPreface);
    });
    doc.addPage(); onePage(doc, { s, content, priorities });
    doc.addPage(); profilePage(doc, { s, content, personal: P.profile });
    priorities.forEach((n, i) => {
      doc.addPage();
      subscalePage(doc, { sub: s.subscales.find(x => x.name === n), entry: content.subscales[n], priorityNo: i + 1, personalText: i === 0 ? P.priority1 : P.priority2 });
    });
    doc.addPage();
    eyebrow(doc, 'The other thirteen');
    title(doc, 'Your full results');
    para(doc, 'Every other habit the assessment measured, from the one with most to gain to your strongest. Read these in a second sitting.', { colour: C.muted });
    s.subscales.forEach((sub, i) => {
      if (priorities.includes(sub.name)) return;
      compactSubscale(doc, { sub, entry: content.subscales[sub.name], rank: i + 1 });
    });
    if (content.context) aboutPages(doc, { content, fill: fillPreface });
    doc.addPage(); planPage(doc, { s, content, priorities });
    doc.addPage(); nextPage(doc, { s, content, priorities, storyUrl });
    stamp(doc, name);
    doc.end();
  });
}


// =====================================================================
// The free results PDF: the reader's gift for registering. Cover, results
// on one page, profile, the two priorities in brief, and what FFF Pro adds.
// No personal paragraphs and no model call.
// =====================================================================
function freeProfile(doc, { s, content }) {
  const p = content.profiles[s.key];
  eyebrow(doc, "Your profile");
  title(doc, p.name);
  para(doc, p.tag, { font: 'italic', colour: C.muted });
  h2(doc, 'What your profile says');
  for (const x of p.says) if (x !== '[[PERSONAL]]') para(doc, x);
  h2(doc, 'Questions to reflect on');
  list(doc, p.questions, true);
  h2(doc, 'One thing to try');
  para(doc, p.tryThis, { font: 'medium' });
}

function freePriorities(doc, { s, content, priorities }) {
  eyebrow(doc, 'Your two development priorities');
  title(doc, 'Where to start');
  para(doc, 'These two habits are where practice will pay back fastest. Here is the first step for each.', { colour: C.muted });
  priorities.forEach((n, i) => {
    const sub = s.subscales.find(x => x.name === n), e = content.subscales[n];
    const band = hi(sub) ? 'high' : 'low', colour = C[sub.dim];
    ensure(doc, 200);
    doc.moveDown(0.6);
    doc.font('semi').fontSize(9).fillColor(colour).text(`PRIORITY ${i + 1}  ·  ${e.dimLabel.toUpperCase()}  ·  ${sub.pct} OUT OF 100`, M, doc.y, { characterSpacing: 1.2, width: W });
    doc.moveDown(0.2);
    doc.font('display').fontSize(22).fillColor(C.navy).text(doName(n).toUpperCase(), M, doc.y, { width: W });
    doc.moveDown(0.3);
    labelled(doc, 'What this measures', e.measures);
    labelled(doc, 'What your score tells you', e.score[band]);
    labelled(doc, 'Your first step', e.practiseList[band][0]);
  });
}

function freeUpgrade(doc, { proUrl, buyUrl }) {
  eyebrow(doc, 'FFF Pro');
  title(doc, 'Your full report');
  para(doc, 'This summary shows where you stand. FFF Pro shows you what to do about it, in a personal report of about twenty-five pages written to your own scores.');
  list(doc, [
    'Specific feedback for you on your profile and on each of your two priorities',
    'Two pages on each priority: five steps to practise, a story from the book, a workbook exercise and further reading',
    'All fifteen habits ranked, each with five steps to practise',
    'A 90-day plan built on your two priorities',
    'A free story in StoryMachine to build your next presentation',
  ], false);
  if (buyUrl) {
    para(doc, 'The link below takes you straight to checkout. Your report is written from the answers you have just given, so you do not need to take the assessment again.', { colour: C.muted });
    doc.moveDown(0.4);
    doc.font('bold').fontSize(13).fillColor(C.red).text('Get my full report', M, doc.y, { width: W, link: buyUrl, underline: true });
  } else {
    para(doc, 'Your answers are kept for one visit only, so take the assessment again to buy the report. It takes about ten minutes.', { colour: C.muted });
    doc.moveDown(0.4);
    doc.font('bold').fontSize(13).fillColor(C.red).text('Get your full report at fff-assessment.themessagebusiness.com', M, doc.y, { width: W, link: proUrl, underline: true });
  }
}

export function renderFreeReport({ name, scoring: s, content, date, proUrl, buyUrl }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margins: { top: 64, bottom: 64, left: M, right: M }, bufferPages: true,
      info: { Title: `FFF Results: ${name}`, Author: 'Jim Harvey, The Message Business', Subject: `${s.key} ${s.profileName}` } });
    const chunks = [];
    doc.on('data', c => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    setupFonts(doc);
    BODY = 10.5;
    THRESH = Number.isFinite(s.threshold) ? s.threshold : 60;
    const priorities = s.priorities;
    cover(doc, { name, s, date, label: 'YOUR FFF\nRESULTS' });
    doc.addPage(); onePage(doc, { s, content, priorities });
    doc.addPage(); freeProfile(doc, { s, content });
    doc.addPage(); freePriorities(doc, { s, content, priorities });
    doc.addPage(); freeUpgrade(doc, { proUrl, buyUrl });
    stamp(doc, name, 'FFF Results');
    doc.end();
  });
}
