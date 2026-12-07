import { you, youLower, YOU_NAMES } from './names.mjs';
import { readFileSync } from 'node:fs';
// =====================================================================
// lib/narrative.mjs  ·  fff-pro
//
// Writes the three personal paragraphs: one for the profile page, one for
// each development priority. Rules from the advice bank: 80 to 120 words,
// UK English, second person, no contractions, dashes, antithesis, questions
// or exclamation marks; never invent facts about the reader's job.
//
// Each paragraph gets one corrective retry. If it still breaks a rule, the
// report uses a fixed paragraph. A paying reader always gets a report.
// =====================================================================

const BANNED = ['not just', 'not only', 'rather than', 'instead of', 'journey', 'leverage', 'unlock',
  'game-changer', 'delve', 'carefully crafted', 'judgment', 'utilize', 'utilise', 'color', 'behavior',
  'genuine', 'genuinely', 'real opportunity', 'opportunity lies', 'solid foundation', 'foundation',
  'dual focus', 'coherent', 'development path', 'momentum', 'empower', 'holistic', 'robust',
  'seamless', 'synergy', 'key to success', 'take it to the next level', 'elevate', 'transform',
  'solid', 'vital', 'crucial', 'pivotal', 'underpins', 'underpin', 'amplifies', 'amplify', 'mastery', 'resonate', 'resonates',
  'navigate', 'landscape', 'harness', 'foster', 'communicator', 'room to gain'];
const CONTRACTIONS = /\b(you're|you've|you'll|you'd|it's|that's|there's|here's|what's|who's|they're|we're|i'm|don't|doesn't|didn't|isn't|aren't|wasn't|weren't|won't|can't|couldn't|wouldn't|shouldn't|hasn't|haven't|hadn't|let's)\b/i;
// "not X but Y", "not X. It is Y": the antithesis shapes Jim bans.
const ANTITHESIS = /\bnot\b[^.]{0,60}\bbut\b|\bis not\b[^.]{0,60}\.\s+(it|this) is\b/i;

const HABITS = Object.values(YOU_NAMES).map(n => n[0].toLowerCase() + n.slice(1));
// Hyphens the model drops: "self awareness", "mid presentation".
export const tidy = t => t.replace(/\bself (awareness|knowledge|doubt|belief)/gi, 'self-$1').replace(/\bmid (presentation|sentence|flow)/gi, 'mid-$1');

export function violations(text) {
  const v = [];
  if (/[—–]/.test(text) || /\s-\s/.test(text)) v.push('no dashes');
  const c = text.match(CONTRACTIONS); if (c) v.push(`no contractions ("${c[0]}")`);
  if (ANTITHESIS.test(text)) v.push('no antithesis ("not ... but")');
  for (const b of BANNED) if (new RegExp('\\b' + b + '\\b', 'i').test(text)) v.push(`banned word ("${b}")`);
  if (/[!?]/.test(text)) v.push('no questions or exclamation marks');
  // A habit name dropped into a sentence after "your" or a verb reads badly:
  // "deepening your understanding your subject", "strengthen understanding yourself".
  for (const n of HABITS) if (new RegExp(`\\b(your|to|\\w+ing|strengthen|improve|deepen|build|sharpen) ${n}`, 'i').test(text)) v.push(`habit name used as an object ("${n}")`);
  const words = text.trim().split(/\s+/).length;
  if (words < 50 || words > 110) v.push(`length ${words} words, aim for 60 to 90`);
  return v;
}

const ITEMS = JSON.parse(readFileSync(new URL('./items.json', import.meta.url), 'utf8'));
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'];
const ANSWER = { 1: 'strongly disagree', 2: 'disagree', 3: 'neither', 4: 'agree', 5: 'strongly agree' };

// The reader's answers to one habit's statements, lowest first.
function answersFor(answers, subName) {
  if (!answers) return [];
  return ITEMS.filter(it => it.sub === subName)
    .map(it => ({ id: it.id, text: it.text, raw: Number(answers[it.id] ?? answers[String(it.id)]) }))
    .filter(a => a.raw >= 1 && a.raw <= 5)
    .sort((a, b) => a.raw - b.raw || a.id - b.id);
}

// Who the reader is, in the same four bands the report's first page uses.
function band(s) {
  const p = s.percentiles || {};
  const pcs = [p.fit, p.focus, p.fm, p.fd].filter(x => x != null);
  if (s.key === 'FFF' && pcs.length === 4 && Math.min(...pcs) >= 80)
    return `An experienced and skilled presenter: higher than ${Math.min(...pcs)}% of presenters on every dimension. Talk to them as one professional to another. For them the work is sharpening: small areas they already know about, or hear about from their audiences. Never explain basics to them or suggest they lack skill.`;
  if (s.key === 'FFF') return 'A strong all-round presenter, above the line on Fit, Focus and Flair. The gains come from a few habits done more deliberately.';
  if (!/F/.test(s.key)) return 'A developing presenter, below the line on Fit, Focus and Flair. Be encouraging and practical: habits can be learned, and the first ones pay back quickly.';
  return 'Strong in some dimensions, with clear room to grow in others.';
}

function habit(s, sub, content, answers) {
  const e = content?.subscales?.[sub.name];
  const lines = [`Habit: ${you(sub.name)}. Score ${sub.pct} out of 100.`];
  if (e?.measures) lines.push(`What it measures: ${e.measures}`);
  const a = answersFor(answers, sub.name);
  if (a.length) lines.push('The reader\'s own answers to its statements, lowest first:\n' + a.map(x => `- ${ANSWER[x.raw]}: "${x.text}"`).join('\n'));
  return lines.join('\n');
}

function brief(s) {
  const dims = `Fit ${s.fitP}, Focus ${s.focusP}, Flair: Message ${s.fmP}, Flair: Delivery ${s.fdP}`;
  const subs = s.subscales.map(x => `${you(x.name)} ${x.pct}`).join('; ');
  return `Profile ${s.key}, ${s.profileName}. Dimension scores out of 100: ${dims}. A score of ${s.threshold ?? 60} or above is a strength. All fifteen habits, lowest first: ${subs}.\nWho this reader is: ${band(s)}`;
}

const RULES = `Write one paragraph of 60 to 90 words in UK English, in the second person, addressed to the reader by first name once.
Rules you must follow:
- No contractions. No dashes of any kind. No exclamation marks. No questions.
- No antithesis: never write "not X but Y", "not X. It is Y", "rather than" or "instead of".
- Always address the reader as you and your. Never call the reader a presenter, a speaker, a communicator or they.
- Name a habit either exactly as given, in lower case ("testing and refining your draft"), or in plain words of your own ("trying your draft on other people"). Never put "your" or another verb straight in front of a habit name.
- Stay inside what each habit measures, as defined above. Never give a habit a meaning its definition does not have.
- Build the paragraph on the reader's own answers: refer to the statement they rated lowest, in plain words. Never quote a score you were not given.
- Say what a score or answer suggests. Never state as fact what the reader does, what their audiences think, or what effect a habit already has in the room (never "so the room already has your attention").
- Plain, specific, concrete words. Short sentences. No cliches, no business jargon, no consultant phrases, no filler such as "room to gain from focused work".
- Never use these words: genuine, foundation, momentum, journey, coherent, opportunity lies, dual focus, development path, solid, vital, crucial, underpin, amplify, mastery, command, gift, resonate, leverage, navigate, landscape, empower, elevate, unlock, harness, foster, robust, seamless.
- Write like an experienced coach talking to one person after a session: direct, warm, concrete.
- End with one specific thing to do in the reader's next presentation. It must practise the habit on this page.
- Frame low scores as the place with most to gain. Never call anything a weakness or a deficit.
- Never invent facts about the reader's job, industry or audience. Never describe the reader's feelings, nerves, fears or anxieties.
- Return the paragraph only, with no heading or quotation marks.`;

// The strength to build on is the highest subscale outside the two priorities.
// When every score sits within five points, there is no strength to name.
function shape(s) {
  const [p1, p2] = s.priorities.map(n => s.subscales.find(x => x.name === n));
  const others = s.subscales.filter(x => !s.priorities.includes(x.name)).sort((a, b) => b.pct - a.pct);
  const pcts = s.subscales.map(x => x.pct);
  const lo = Math.min(...pcts), hi = Math.max(...pcts);
  const topTied = others.filter(x => x.pct === others[0].pct);
  return { p1, p2, strongest: others[0], topTied, even: hi - lo < 5, lo, hi };
}

export function prompts(s, firstName, answers, content) {
  const { p1, p2, strongest, topTied, even, lo, hi } = shape(s);
  const coach = `You are Jim Harvey, a presentation coach with thirty years' experience, writing a short personal note inside a reader's FFF Pro report.\n${brief(s)}\nReader's first name: ${firstName}.`;
  const strengthLine = even
    ? `The reader's fifteen scores all sit ${lo === hi ? `at ${lo}` : `between ${lo} and ${hi}`}, so name no single strength. Say plainly that with scores this even, the two priorities mark where to start.`
    : topTied.length > 1
      ? `${topTied.length} habits share the top score of ${strongest.pct}: ${topTied.map(x => you(x.name)).join('; ')}. Treat them as a group of strengths and do not single one out. Connect them to the first priority only in a way the definitions support.`
      : `Their strongest habit outside the two priorities:\n${habit(s, strongest, content, answers)}\nName it as something to build on, and connect it to the first priority in a way its definition supports.`;
  return {
    profile: `${coach}\nTask: write the personal paragraph on the profile page. Say what this combination of scores means in practice for this reader.\n${strengthLine}\nFirst priority:\n${habit(s, p1, content, answers)}\n${RULES}`,
    priority1: `${coach}\nTask: write the personal paragraph on the page for development priority 1.\n${habit(s, p1, content, answers)}\nSay why practice here will pay back for this reader, using what their answers show.\n${RULES}`,
    priority2: `${coach}\nTask: write the personal paragraph on the page for development priority 2.\n${habit(s, p2, content, answers)}\nPriority 1 is ${you(p1.name)}. Where the two definitions connect, say how working on both helps. If they do not, say nothing about the connection.\n${RULES}`,
  };
}

// Fixed paragraphs, used when the model is unavailable or breaks a rule twice.
// They draw on the reader's lowest answer, so even these speak to the reader.
export function fallbacks(s, firstName, answers) {
  const { p1, p2, strongest, topTied, even, lo, hi } = shape(s);
  const low = sub => answersFor(answers, sub.name)[0];
  const AGREED = { 1: 'strongly disagreed with', 2: 'disagreed with', 3: 'neither agreed nor disagreed with', 4: 'agreed with', 5: 'strongly agreed with' };
  const said = sub => { const a = low(sub); return a ? ` Your lowest answer there: you ${AGREED[a.raw]} "${a.text.replace(/\.$/, '')}".` : ''; };
  const profile = even
    ? `${firstName}, all fifteen of your scores sit close together, ${lo === hi ? `at ${lo}` : `between ${lo} and ${hi}`}. With scores this even, your two priorities mark where to start, and the habits just below them are close behind. Begin with ${youLower(p1.name)}.${said(p1)} Read the two priority pages next, then pick one real presentation in the coming fortnight and try the first step.`
    : topTied.length > 1
    ? `${firstName}, ${NUM[topTied.length] || topTied.length} of your habits share your top score of ${strongest.pct}, so you have plenty to build on. Your first priority is ${youLower(p1.name)}, at ${p1.pct}.${said(p1)} Read the two priority pages next, then pick one real presentation in the coming fortnight and try the first step on the page.`
    : `${firstName}, your strongest habit outside your priorities is ${youLower(strongest.name)}, at ${strongest.pct}. You already rely on it, so build from there. Your first priority is ${youLower(p1.name)}, at ${p1.pct}.${said(p1)} Read the two priority pages next, then pick one real presentation in the coming fortnight and try the first step on the page.`;
  const priority1 = `${firstName}, ${youLower(p1.name)} scored ${p1.pct}, your first focus.${said(p1)} That statement is the place to start. Use the first step on this page in your next two presentations, however routine. After each one, write one line on what changed. Those notes will show you the habit taking hold faster than any score.`;
  const priority2 = `${firstName}, ${youLower(p2.name)} scored ${p2.pct} and is your second focus.${said(p2)} Start on it in the second month of your plan, once the first habit has settled. Use it in at least two presentations, and ask a colleague to watch one and tell you what they noticed. Their answer will tell you more than your own impression.`;
  return { profile, priority1, priority2 };
}

async function callModel(apiKey, model, prompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    // Short paragraphs. Current models think by default; low effort keeps it quick.
    // Older models (an ANTHROPIC_MODEL override such as claude-haiku-4-5) take no effort setting.
    body: JSON.stringify({ model, max_tokens: 4000, messages: [{ role: 'user', content: prompt }],
      ...(/^claude-(opus|sonnet|haiku|fable)-5/.test(model) ? { output_config: { effort: 'low' } } : {}) }),
  });
  if (!res.ok) {
    console.error('[narrative] Anthropic non-OK', res.status, (await res.text()).slice(0, 300));
    return null;
  }
  const data = await res.json();
  if (data.stop_reason === 'refusal') return null;
  // Thinking blocks come first on current models: join the text blocks only.
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim();
  return tidy(text.replace(/^["']|["']$/g, ''));
}

// Model: Claude Opus 5.5 unless ANTHROPIC_MODEL says otherwise (fff-1.2; was claude-haiku-4-5).
export const DEFAULT_MODEL = 'claude-opus-5-5';
export async function writePersonal(s, firstName, { apiKey, model, answers = null, content = null } = {}) {
  model = model || DEFAULT_MODEL;
  const fixed = fallbacks(s, firstName, answers);
  if (!apiKey) return { ...fixed, source: 'fallback' };
  const ps = prompts(s, firstName, answers, content);
  const out = { source: 'model' };
  await Promise.all(Object.keys(ps).map(async key => {
    let text = await callModel(apiKey, model, ps[key]);
    let v = text ? violations(text) : ['no response'];
    if (text && v.length) {
      const retry = await callModel(apiKey, model, `${ps[key]}\n\nYour last draft broke these rules: ${v.join('; ')}. It was rejected. Here it is:\n${text}\nWrite it again, keeping to every rule.`);
      if (retry) { text = retry; v = violations(text); }
    }
    if (!text || v.length) {
      console.error('[narrative] Using fixed paragraph for', key, '-', v.join('; '));
      out[key] = fixed[key]; out.source = 'mixed';
    } else out[key] = text;
  }));
  return out;
}
