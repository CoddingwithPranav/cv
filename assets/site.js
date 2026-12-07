/* ── Demo videos ─────────────────────────────────────────────
   Paste a YouTube (unlisted is fine) or Loom share link here when a demo
   is recorded. Until then the panel offers a live walkthrough instead. */
const DEMOS = {
  nova: '',
  'super-claude': '',
};

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Figure 1: a production incident, rows flip in place ── */
const board = document.getElementById('board');
const approveEl = document.getElementById('approve');
let run = 0;

const ROWS = [
  ['h', 'Harness', 'Claude Code, run headless in a sandbox', 'super-claude'],
  ['m', 'Model', 'router picks the model for each step', 'Nova'],
  ['r', 'RAG memory', 'runbooks and past incidents', 'Nova'],
  ['s', 'MCP · Sentry', 'error tracker', 'Nova'],
  ['a', 'Subagents', 'three in parallel', 'super-claude'],
  ['k', 'Skill', 'incident-fix', 'super-claude'],
  ['t', 'Tests', 'in a throwaway container', 'Nova'],
  ['g', 'MCP · GitHub', 'pull request, policy: ask', 'Nova'],
];
const STATUS = { idle: 'waiting', run: 'working', done: 'done', fault: 'failed', hold: 'your call' };

function wait(ms, token) {
  return new Promise((res, rej) => setTimeout(() => (token === run ? res() : rej()), reduceMotion ? 0 : ms));
}
function row(id) { return board.querySelector(`[data-id="${id}"]`); }
function set(id, state, detailHTML) {
  const li = row(id);
  li.className = state;
  const st = li.querySelector('.st');
  st.textContent = STATUS[state];
  if (detailHTML != null) {
    const d = li.querySelector('.detail');
    d.innerHTML = `<span class="flip">${detailHTML}</span>`;
  }
}
function build() {
  board.replaceChildren();
  ROWS.forEach(([id, what, detail, tag], i) => {
    const li = document.createElement('li');
    li.dataset.id = id;
    li.className = 'idle';
    li.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span><span class="what"></span><span class="detail"></span><span class="st">${STATUS.idle}</span>`;
    li.querySelector('.what').append(what, Object.assign(document.createElement('span'), { className: 'tag', textContent: tag }));
    li.querySelector('.detail').textContent = detail;
    board.append(li);
  });
}

async function playIncident() {
  const t = ++run;
  build(); approveEl.hidden = true;
  try {
    await wait(500, t);
    set('h', 'run', 'starting a fresh session for this task');
    await wait(700, t);
    set('h', 'done', 'fresh session, sandboxed, <b>can read; must ask to write</b>');
    set('m', 'run');
    await wait(700, t);
    set('m', 'done', 'free model for triage; <b>paid model blocked</b> unless you allow it');
    set('r', 'run', 'searching by meaning…');
    await wait(900, t);
    set('r', 'done', 'found the <b>checkout 5xx runbook</b> and a similar incident from March');
    set('s', 'run', 'reading errors since the deploy…');
    await wait(900, t);
    set('s', 'done', '<b>12,408 errors since 01:12</b>, all <code>TypeError</code> in <code>applyCoupon()</code>');
    set('a', 'run', '<span class="lanes"><span class="lane">logs <i></i></span><span class="lane">deploy diff <i></i></span><span class="lane">code <i></i></span></span>');
    const lanes = [...row('a').querySelectorAll('.lane i')];
    for (let k = 1; k <= 4; k++) {
      lanes.forEach((l, i) => l.style.setProperty('--p', Math.min(1, (k / 4) * (1 - i * 0.08) + (k === 4 ? 1 : 0))));
      await wait(380, t);
    }
    set('a', 'done', 'cause: <b>coupon can be null</b> since commit <code>a91f</code>; each sent back a short summary');
    set('k', 'run');
    await wait(600, t);
    set('k', 'done', 'loaded: reproduce, write a failing test, patch, re-run');
    set('t', 'run', 'running 214 tests…');
    await wait(1000, t);
    set('t', 'fault', '<b>first patch failed 1 test</b>: guest checkout has no cart');
    await wait(1500, t);
    set('t', 'run', 'agent read the failure and repaired the patch…');
    await wait(1100, t);
    set('t', 'done', '<b>214 of 214 pass</b>, new test covers the null coupon <span class="was">first patch failed 1 test, the agent repaired it</span>');
    set('g', 'hold', 'ready: PR #418 “Fix null coupon in applyCoupon”. <b>Opening it needs your approval.</b>');
    approveEl.hidden = false;
  } catch { /* a newer replay took over */ }
}

async function decide(yes) {
  const t = run;
  approveEl.hidden = true;
  try {
    if (!yes) { set('g', 'done', 'declined: nothing was pushed. The patch is saved as a draft.'); return; }
    set('g', 'run', 'opening the pull request…');
    await wait(800, t);
    set('g', 'done', '<b>PR #418 opened</b>, review requested. Nothing merged or deployed without a person.');
  } catch { /* replaced */ }
}

if (board) {
  document.getElementById('go').addEventListener('click', () => decide(true));
  document.getElementById('no').addEventListener('click', () => decide(false));
  document.getElementById('replay').addEventListener('click', playIncident);
  playIncident();
}

/* ── Top bar: mark the section in view ─────────────────── */
const navLinks = [...document.querySelectorAll('.bar nav a[href^="#"]')];
if ('IntersectionObserver' in window && navLinks.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s));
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
      <a class="btn primary" href="mailto:pranavmishra632@gmail.com?subject=${subject}">Book a live walkthrough</a>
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
const svgs = document.querySelectorAll('svg.anim');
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
