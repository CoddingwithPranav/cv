/* ── Demo videos ─────────────────────────────────────────────
   Paste a YouTube (unlisted is fine) or Loom share link here when a demo
   is recorded. Until then the panel offers a live walkthrough instead. */
const DEMOS = {
  nova: '',
  'super-claude': '',
};

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Drawing frames: zone letters and numbers round every sheet ── */
document.querySelectorAll('.sheet').forEach((sheet) => {
  const make = (cls, labels) => {
    const z = document.createElement('div');
    z.className = `zones ${cls}`;
    z.setAttribute('aria-hidden', 'true');
    labels.forEach((l) => z.append(Object.assign(document.createElement('span'), { textContent: l })));
    sheet.append(z);
  };
  const cols = ['8', '7', '6', '5', '4', '3', '2', '1'];
  const rows = ['F', 'E', 'D', 'C', 'B', 'A'];
  make('h top', cols); make('h bot', cols); make('v l', rows); make('v r', rows);
});

/* ── Sheet 1: Nova's turn drawn live ──────────────────────── */
const NS = 'http://www.w3.org/2000/svg';
const live = document.getElementById('live');
const notesEl = document.getElementById('notes');
const approveEl = document.getElementById('approve');
let run = 0;

function el(tag, attrs, parent = live, text) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  parent.append(e);
  return e;
}
function drawIn(path) {
  if (reduceMotion) return path;
  const l = Math.ceil(path.getTotalLength?.() || 400);
  path.style.setProperty('--l', l);
  path.classList.add('draw');
  return path;
}
function note(n, title, text, kind = '') {
  const li = document.createElement('li');
  if (kind) li.className = kind;
  li.innerHTML = `<span class="bal">${n}</span><span><b></b></span>`;
  li.querySelector('b').textContent = title;
  li.lastChild.append(text);
  notesEl.append(li);
}
function balloon(n, x, y, tx, ty, err) {
  const g = el('g', { class: `bl fade${err ? ' err' : ''}` });
  el('path', { class: 'leader', d: `M${tx} ${ty} L${x} ${y}` }, g);
  el('circle', { cx: x, cy: y, r: 14 }, g);
  el('text', { x, y: y + 5 }, g, n);
  return g;
}

const W = 196, H = 64;
const WIDE = {
  view: '0 52 790 380',
  nodes: [[24, 112], [282, 112], [540, 112], [540, 262]],
  edges: [`M220 144 H282`, `M478 144 H540`, `M638 176 V262`],
  mem: [40, 236, 160], port: [540, 316], repair: 'M200 270 C 340 270, 420 316, 534 316',
  red: [236, 372], tri: [462, 342],
  b: [[236, 222, 200, 238], [410, 226, 380, 176], [470, 404, 486, 344], [730, 214, 736, 176]],
  dim: 'M24 72 V92 M736 72 V92 M24 82 H736', dimT: [380, 86, 180], tick: 'M700 282 l7 9 l14 -20',
};
const NARROW = {
  view: '0 0 360 520',
  nodes: [[16, 44], [16, 144], [16, 244], [16, 380]],
  edges: [`M114 108 V144`, `M114 208 V244`, `M114 308 V380`],
  mem: [236, 250, 104], port: [212, 412], repair: 'M288 314 C 288 380, 260 412, 218 412',
  red: [16, 478], tri: [250, 470],
  b: [[344, 220, 326, 242], [250, 176, 212, 176], [290, 498, 262, 470], [250, 76, 212, 76]],
  dim: '', dimT: [114, 26, 0], tick: 'M170 386 l7 9 l14 -20',
};
const LABELS = [
  ['n1', 'Find the news', 'top AI stories, 7 days'], ['n2', 'Write the script', '75 words, free model'],
  ['n3', 'Make the video', '30 s, vertical, voice'], ['n4', 'Post to YouTube', 'privacy: ?'],
];

function node([id, t, s], [x, y]) {
  const g = el('g', { class: 'node fade', id: `lv-${id}` });
  el('rect', { x, y, width: W, height: H }, g);
  const tx = x + (id === 'n4' && L === WIDE ? 34 : 14);
  el('text', { x: tx, y: y + 27 }, g, t);
  el('text', { x: tx, y: y + 49, class: 'small' }, g, s);
  return g;
}

function wait(ms, token) {
  return new Promise((res, rej) => setTimeout(() => (token === run ? res() : rej()), reduceMotion ? 0 : ms));
}

let L = WIDE;
async function drawTurn() {
  const t = ++run;
  L = matchMedia('(max-width: 720px)').matches ? NARROW : WIDE;
  live.setAttribute('viewBox', L.view);
  live.replaceChildren(); notesEl.replaceChildren(); approveEl.hidden = true;
  try {
    const [mx, my, mw] = L.mem, r = mw / 2;
    const mem = el('g', { class: 'mem fade' });
    el('path', { d: `M${mx} ${my} v58 a${r} 14 0 0 0 ${mw} 0 v-58` }, mem);
    el('path', { d: `M${mx} ${my} a${r} 14 0 0 1 ${mw} 0 a${r} 14 0 0 1 -${mw} 0` }, mem);
    el('text', { x: mx + r, y: my + 38, 'text-anchor': 'middle' }, mem, 'Memory');
    el('text', { x: mx + r, y: my + 56, 'text-anchor': 'middle', class: 'small' }, mem, mw > 120 ? 'your upload rule' : 'upload rule');
    balloon(1, ...L.b[0]);
    note(1, 'Recall', 'Searched memory for “YouTube” and “video”. Found your channel and a rule you set once: “upload as private first, I check before it goes public.”');
    await wait(1400, t);

    for (let i = 0; i < 4; i++) { node(LABELS[i], L.nodes[i]); await wait(260, t); }
    L.edges.forEach((d) => drawIn(el('path', { class: 'edge', d, 'marker-end': 'url(#ah)' })));
    balloon(2, ...L.b[1]);
    note(2, 'Propose', 'Picked four tools out of 120+ and drew a workflow: find the news, write a script, make the video, post it. Dashed means proposed, not yet checked.');
    await wait(1700, t);

    const [px, py] = L.port;
    el('circle', { class: 'port', cx: px, cy: py, r: 5 }, document.getElementById('lv-n4'));
    const cg = el('g', { transform: `translate(${px - 540} ${py - 316})` });
    drawIn(el('path', { class: 'cloud', d: 'M506 300 q6 -14 18 -10 q8 -12 22 -4 q14 -4 16 10 q12 6 4 18 q4 14 -12 16 q-6 12 -20 6 q-12 8 -20 -4 q-14 0 -12 -14 q-10 -10 4 -18z' }, cg));
    const rt = el('text', { x: L.red[0], y: L.red[1], class: 'redtxt fade' }, live, 'privacy is not set');
    el('path', { class: 'cloud fade', d: `M${L.tri[0]} ${L.tri[1]} l10 -18 l10 18z` });
    balloon(3, ...L.b[2], true);
    note(3, 'Redline', 'The validator caught it: “Post to YouTube” has no privacy setting, so the video could go public by default. The plan is not allowed to run.', 'err');
    await wait(1900, t);

    drawIn(el('path', { class: 'edge inked', d: L.repair, 'marker-end': 'url(#ah)' }));
    document.querySelector('#lv-n4 .small').textContent = L === WIDE ? 'privacy: private (your rule)' : 'privacy: private';
    rt.textContent = 'fixed: private, from your rule';
    await wait(900, t);
    live.querySelectorAll('.node').forEach((n) => n.classList.add('inked'));
    live.querySelectorAll('.edge').forEach((e) => e.classList.add('inked'));
    const dim = el('g', { class: 'fade' });
    if (L.dim) el('path', { class: 'dim', d: L.dim }, dim);
    const [dx, dy, dw] = L.dimT;
    if (dw) el('rect', { x: dx - dw / 2, y: dy - 16, width: dw, height: 22, fill: '#FCFDFC' }, dim);
    el('text', { x: dx, y: dy, class: 'dimt' }, dim, '4 nodes · 3 edges · no cycles');
    balloon(4, ...L.b[3]);
    note(4, 'Checked', 'Repaired: privacy comes from your rule, so it uploads as private. The graph is valid, so it is inked in.', 'ok');
    await wait(1100, t);

    note(5, 'Ask first', 'Posting to your channel is public-facing and uses the GPU, so Nova stops and asks you first. Your turn: press Go ahead or No on the drawing.');
    approveEl.hidden = false;
  } catch { /* a newer replay took over */ }
}

async function afterApproval(yes) {
  const t = run;
  approveEl.hidden = true;
  try {
    if (!yes) {
      note(6, 'Declined', 'Nothing ran and nothing was posted. The plan is kept as a draft you can change.');
      live.querySelectorAll('.node, .edge').forEach((n) => n.classList.remove('inked'));
      return;
    }
    for (const id of ['n1', 'n2', 'n3', 'n4']) {
      const g = document.getElementById(`lv-${id}`);
      g.classList.add('run');
      await wait(650, t);
      g.classList.remove('run');
      g.classList.add('lit');
    }
    drawIn(el('path', { class: 'tick', d: L.tick }));
    note(6, 'Approved and ran', 'Made the video and posted it to your channel as private, with a link to watch it. Making it public is your call. Highlighted means approved.', 'ok');
  } catch { /* replaced */ }
}

if (live) {
  document.getElementById('go').addEventListener('click', () => afterApproval(true));
  document.getElementById('no').addEventListener('click', () => afterApproval(false));
  document.getElementById('replay').addEventListener('click', drawTurn);
  drawTurn();
}

/* ── Register: mark the sheet in view ─────────────────────── */
const regLinks = [...document.querySelectorAll('.register nav a')];
if ('IntersectionObserver' in window && regLinks.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      regLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.sheet').forEach((s) => io.observe(s));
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
