// ApplyWise site - the five scenes of the scroll story, played inside the sticky browser.
// Each scene builds its mock-up into `stage` and animates it; `signal` aborts it when the visitor
// scrolls to another step. All data is sample data. Styles: css/story.css (sc- classes).

import { el, eraseText, press, sleep, typeText } from './dom.js';

/** The size the stage is designed at; js/story.js scales it to fit the page. */
export const STAGE_SIZE = Object.freeze({ width: 600, height: 420 });

/* ---------- shared pieces ---------- */

/** Grey placeholder lines standing in for paragraph text. `widths` are percentages. */
function textLines(widths) {
  return el('div', { class: 'sc-lines' }, widths.map((w) => {
    const line = el('span');
    line.style.width = `${w}%`;
    return line;
  }));
}

/** A labelled form field. Returns its parts so a scene can fill it. */
function field(label, { prefix = '', wide = false, select = false, textarea = false, value = '' } = {}) {
  const valueNode = el('span', { text: value });
  const classes = ['sc-input', select && 'is-select', textarea && 'sc-textarea', value && 'is-filled'].filter(Boolean).join(' ');
  const box = el('div', { class: classes }, prefix ? el('span', { class: 'sc-prefix', text: prefix }) : null, valueNode);
  const wrap = el('div', { class: wide ? 'sc-field is-wide' : 'sc-field' }, el('span', { class: 'sc-label', text: label }), box);
  return { wrap, box, value: valueNode };
}

/** Types into a field the way ApplyWise does: focus ring, text, then the "filled" tint. */
async function fillField(f, text, signal, cps = 45) {
  f.box.classList.add('is-active');
  await typeText(f.value, text, signal, { cps });
  f.box.classList.remove('is-active');
  f.box.classList.add('is-filled');
}

const toast = (text) => el('div', { class: 'sc-toast', text });

/* ---------- 1. score ---------- */

const SCORE_PARTS = [
  ['Skills', 85, 'Java, Kafka and AWS found in the post'],
  ['Experience', 100, 'Asks 4–7 years, you have 5'],
  ['Location', 100, 'Bengaluru, hybrid, as you prefer'],
  ['Pay', 90, 'Posted 30–45 LPA, you want 40'],
  ['Meaning match (AI)', 88, 'Your payments work fits this team'],
];

async function scoreScene(stage, signal) {
  const rows = SCORE_PARTS.map(([name, score, why]) => {
    const bar = el('i');
    const node = el('div', { class: 'sc-part' },
      el('div', { class: 'sc-part-head' }, el('span', { text: name }), el('b', { text: String(score) })),
      el('div', { class: 'sc-bar' }, bar),
      el('small', { text: why }));
    return { score, bar, node };
  });
  const badge = el('div', { class: 'sc-badge' }, el('b', { text: '82' }), el('span', { text: 'Apply' }));
  const panel = el('div', { class: 'sc-panel' },
    el('div', { class: 'sc-panel-head' }, el('span', { class: 'sc-big', text: '82' }), el('span', { class: 'sc-chip', text: 'Apply' })),
    rows.map((r) => r.node));

  stage.append(
    el('p', { class: 'sc-kicker', text: 'Acme Payments · Bengaluru · Hybrid' }),
    el('h4', { class: 'sc-title', text: 'Senior Backend Engineer' }),
    textLines([48, 44, 46, 30]),
    el('p', { class: 'sc-sub', text: 'What we look for' }),
    textLines([45, 40, 34]),
    badge,
    panel);

  await sleep(400, signal);
  badge.classList.add('is-in');
  await sleep(800, signal);
  await press(badge, signal);
  panel.classList.add('is-in');
  await sleep(250, signal);
  for (const row of rows) {
    row.bar.style.width = `${row.score}%`;
    await sleep(240, signal);
  }
}

/* ---------- 2. autofill ---------- */

async function autofillScene(stage, signal) {
  const name = field('Full name');
  const email = field('Email');
  const current = field('Current CTC', { prefix: '₹' });
  const expected = field('Expected CTC', { prefix: '₹' });
  const notice = field('Notice period', { select: true });
  const phone = field('Phone');
  const company1 = field('Company 1');
  const company2 = field('Company 2');
  const button = el('div', { class: 'sc-autofill', text: 'Autofill' });
  const salaryNote = el('div', { class: 'sc-note', text: 'Box wants rupees: 40,00,000, not 40' });
  salaryNote.style.top = '178px';
  salaryNote.style.left = '24px';
  const done = toast('✓ Filled 8 fields');

  stage.append(
    el('div', { class: 'sc-form-title', text: 'Apply: Senior Backend Engineer' }),
    el('div', { class: 'sc-grid' }, [name, email, current, expected, notice, phone, company1, company2].map((f) => f.wrap)),
    salaryNote, button, done);

  await sleep(500, signal);
  await press(button, signal);
  button.style.opacity = '0';
  await fillField(name, 'John Doe', signal);
  await fillField(email, 'john.doe@example.com', signal, 60);
  await fillField(current, '40,00,000', signal, 30);
  salaryNote.classList.add('is-in');
  await fillField(expected, '60,00,000', signal, 30);
  await fillField(notice, '30 days', signal);
  await fillField(phone, '+91 90000 00000', signal, 60);
  await fillField(company1, 'Initech · Senior Engineer', signal, 60);
  await fillField(company2, 'Globex · Software Engineer', signal, 60);
  await sleep(300, signal);
  salaryNote.classList.remove('is-in');
  done.classList.add('is-in');
}

/* ---------- 3. AI draft ---------- */

const DRAFT = "I've spent two years building payment services at Initech, including a Kafka migration that cut "
  + "checkout latency by 30%. Acme's payment work is the same problem at a bigger scale, which is exactly what I want next.";

async function draftScene(stage, signal) {
  const question = field('Why do you want to join Acme Payments? *', { wide: true, textarea: true });
  const draft = el('div', { class: 'sc-draft' });
  const button = el('div', { class: 'sc-btn', text: 'Draft with AI' });
  const hint = el('p', { class: 'sc-hint', text: 'Runs on your laptop.' });
  const card = el('div', { class: 'sc-card' },
    el('div', { class: 'sc-card-head' }, el('span', { text: 'ApplyWise needs 1 answer' }), el('span', { class: 'sc-local', text: 'Local AI' })),
    el('p', { class: 'sc-card-q', text: 'Why do you want to join Acme Payments?' }),
    draft,
    el('div', { class: 'sc-row' }, hint, button));

  stage.append(
    el('div', { class: 'sc-form-title', text: 'Apply: Senior Backend Engineer' }),
    el('div', { class: 'sc-grid' },
      field('Full name', { value: 'John Doe' }).wrap,
      field('Email', { value: 'john.doe@example.com' }).wrap,
      question.wrap),
    card);

  await sleep(400, signal);
  card.classList.add('is-in');
  await sleep(700, signal);
  await press(button, signal);
  button.replaceChildren(el('span', { class: 'sc-spinner' }), 'Drafting');
  await sleep(1100, signal);
  button.textContent = 'Fill';
  hint.textContent = 'Edit it, then press Fill.';
  await typeText(draft, DRAFT, signal, { cps: 80 });
  await sleep(700, signal);
  await press(button, signal);
  question.value.textContent = DRAFT;
  question.box.classList.add('is-filled');
  card.classList.remove('is-in');
}

/* ---------- 4. learning from edits ---------- */

async function learnScene(stage, signal) {
  const notice = field('Notice period (days)', { value: '30' });
  const update = el('div', { class: 'sc-btn', text: 'Update profile' });
  const card = el('div', { class: 'sc-card' },
    el('div', { class: 'sc-card-head', text: 'Remember this change?' }),
    el('div', { class: 'sc-change' }, el('span', { text: 'Notice period' }), el('s', { text: '30' }), el('span', { text: '→' }), el('b', { text: '60 days' })),
    el('p', { class: 'sc-hint', text: 'Saved when you press Next or Submit.' }),
    el('div', { class: 'sc-row' }, el('div', { class: 'sc-btn is-ghost', text: 'Not now' }), update));
  const done = toast('✓ Saved. Next forms get 60 days.');

  stage.append(
    el('div', { class: 'sc-form-title', text: 'Apply: Platform Engineer' }),
    el('div', { class: 'sc-grid' },
      notice.wrap,
      field('Current city', { value: 'Bengaluru' }).wrap,
      field('Expected CTC', { prefix: '₹', value: '60,00,000' }).wrap,
      field('Current company', { value: 'Initech' }).wrap),
    card, done);

  await sleep(700, signal);
  notice.box.classList.add('is-active');
  await sleep(300, signal);
  await eraseText(notice.value, signal);
  await typeText(notice.value, '60', signal, { cps: 6 });
  notice.box.classList.remove('is-active');
  await sleep(400, signal);
  card.classList.add('is-in');
  await sleep(1300, signal);
  await press(update, signal);
  card.classList.remove('is-in');
  await sleep(250, signal);
  done.classList.add('is-in');
}

/* ---------- 5. tracker ---------- */

const TRACKED = [
  ['Globex', 'Platform Engineer', 'Interview', '76', '12 Dec'],
  ['Initrode', 'Backend Engineer', 'Applied', '71', '2 Dec'],
  ['Umbrella', 'SDE II', 'Saved', '64', '28 Nov'],
];

function trackerRow([company, role, status, score, date], extraClass = '') {
  return el('div', { class: `sc-tr ${extraClass}`.trim() },
    el('b', { text: company }), el('span', { text: role }), el('span', { class: 'sc-status', text: status }),
    el('span', { text: score }), el('span', { text: date }));
}

async function trackerScene(stage, signal) {
  const header = el('div', { class: 'sc-tr' }, ['Company', 'Role', 'Status', 'Score', 'Date'].map((h) => el('span', { text: h })));
  const table = el('div', { class: 'sc-table' }, header, TRACKED.map((row) => trackerRow(row)));
  const warning = el('div', { class: 'sc-warn' }, el('strong', { text: 'Heads up: ' }), 'you applied to Globex 12 days ago for a similar role.');

  stage.append(el('div', { class: 'sc-form-title', text: 'Your applications' }), table, warning);

  await sleep(700, signal);
  header.after(trackerRow(['Acme Payments', 'Senior Backend Engineer', 'Applied', '82', 'Today'], 'is-new'));
  await sleep(1300, signal);
  warning.classList.add('is-in');
}

/** In story order; must match the steps in index.html. */
export const SCENES = Object.freeze([
  { id: 'score', url: 'jobs.lever.co/acme-payments/senior-backend-engineer', run: scoreScene },
  { id: 'autofill', url: 'acme-payments.myworkdayjobs.com/apply', run: autofillScene },
  { id: 'draft', url: 'acme-payments.myworkdayjobs.com/apply', run: draftScene },
  { id: 'learn', url: 'globex.greenhouse.io/apply', run: learnScene },
  { id: 'tracker', url: 'ApplyWise · Tracker', run: trackerScene },
]);
