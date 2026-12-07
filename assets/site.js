/* ── Demo videos ─────────────────────────────────────────────
   Paste a YouTube (unlisted is fine) or Loom share link here when a demo
   is recorded. Until then the panel offers a live walkthrough instead. */
const DEMOS = {
  nova: '',
  'super-claude': '',
};

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── The hero trace: the visitor plays the operator ───────── */
const BEFORE = [
  ['read', 'recall', 'Searched memory: “email digest”, “schedule”. Found the email tool notes and your saved address.'],
  ['read', 'find_tools', 'news, summarise, email.send, trigger.schedule'],
  ['agent', 'propose_workflow', 'schedule 07:00 → web.search → ai.summarize → email.send'],
  ['fail', 'validator', 'email.send needs “to”. It is not bound to anything.'],
  ['agent', 'propose_workflow', 'Repaired: bound “to” to your saved address.'],
  ['pass', 'validator', 'Graph valid: 4 nodes, 3 edges, no cycles.'],
];
const AFTER_YES = [
  ['agent', 'run_workflow', 'Saved “Morning AI digest”. Next run tomorrow at 07:00.'],
  ['pass', 'done', 'Saved. You can open it on the canvas, pause it or change the time.'],
];
const AFTER_NO = [
  ['read', 'declined', 'Nothing ran and nothing was scheduled.'],
  ['pass', 'done', 'The plan is kept as a draft. Ask me to change anything and I will check it again.'],
];

const log = document.getElementById('trace-log');
const replay = document.getElementById('trace-replay');
let timer = null;

function row(kind, label, text) {
  const li = document.createElement('li');
  const k = document.createElement('span');
  k.className = `k ${kind}`;
  k.textContent = label;
  const t = document.createElement('span');
  t.textContent = text;
  li.append(k, t);
  log.append(li);
}

function play(lines, then) {
  let i = 0;
  const step = () => {
    if (i >= lines.length) { then?.(); return; }
    row(...lines[i++]);
    timer = setTimeout(step, reduceMotion ? 0 : 620);
  };
  step();
}

function confirmCard() {
  const li = document.createElement('li');
  li.innerHTML = `
    <div class="confirm" role="group" aria-labelledby="cf-title">
      <strong id="cf-title">Nova wants to schedule a workflow</strong>
      <p>Runs every day at 07:00. Uses free-tier search and a free model. Estimated cost: $0.00 a day.</p>
      <div class="row">
        <button type="button" data-a="yes">Approve and schedule</button>
        <button type="button" class="no" data-a="no">Decline</button>
      </div>
    </div>`;
  log.append(li);
  li.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const yes = b.dataset.a === 'yes';
    li.querySelector('.row').replaceWith(Object.assign(document.createElement('p'), {
      textContent: yes ? 'You approved.' : 'You declined.',
    }));
    li.querySelector('.confirm').style.background = yes ? 'var(--pass-soft)' : '#eceeed';
    play(yes ? AFTER_YES : AFTER_NO);
  });
}

function start() {
  clearTimeout(timer);
  log.replaceChildren();
  play(BEFORE, confirmCard);
}

if (log) {
  replay.addEventListener('click', start);
  start();
}

/* ── Tabs in the "check the work" panels ──────────────────── */
document.querySelectorAll('.verify').forEach((panel) => {
  const tabs = [...panel.querySelectorAll('[role=tab]')];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
});

/* ── Demo slots ───────────────────────────────────────────── */
function embedUrl(url) {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const loom = url.match(/loom\.com\/(?:share|embed)\/([\w]+)/);
  if (loom) return `https://www.loom.com/embed/${loom[1]}`;
  return null;
}

document.querySelectorAll('.demo').forEach((slot) => {
  const name = slot.dataset.demo;
  const src = DEMOS[name] && embedUrl(DEMOS[name]);
  if (src) {
    slot.innerHTML = `<div class="video"><iframe src="${src}" title="${name} demo video" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
    return;
  }
  const subject = encodeURIComponent(`Live walkthrough of ${name}`);
  slot.innerHTML = `
    <div class="video-empty">
      <p><strong>The recorded demo is on its way.</strong> Until it's up, I'll show you ${name} running live on a call: a real request, the agent planning, the approval card and the result. It takes 15 minutes.</p>
      <a class="btn solid" href="mailto:pranavmishra632@gmail.com?subject=${subject}">Book a live walkthrough</a>
    </div>`;
});

/* ── Open a glossary card when linked to directly ─────────── */
function openFromHash() {
  const el = location.hash && document.querySelector(location.hash);
  if (el && el.tagName === 'DETAILS') el.open = true;
}
addEventListener('hashchange', openFromHash);
openFromHash();

/* ── Animated SVGs: honour reduced motion, pause when off screen ── */
const svgs = document.querySelectorAll('svg.anim, svg.backdrop');
if (reduceMotion) {
  svgs.forEach((s) => s.pauseAnimations?.());
} else if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? e.target.unpauseAnimations?.() : e.target.pauseAnimations?.()));
  });
  svgs.forEach((s) => io.observe(s));
}

/* ── Load the embedded demo only when its tab is opened ── */
document.querySelectorAll('[role=tab]').forEach((tab) => {
  tab.addEventListener('click', () => {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    panel.querySelectorAll('iframe[data-src]').forEach((f) => { f.src = f.dataset.src; f.removeAttribute('data-src'); });
  });
});
