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

/* Positions for each part, wide (desktop) and narrow (phone). [x, y, w, h] */
const WIDE = {
  view: '0 0 800 462',
  H: [10, 26, 500, 282], model: [30, 62, 210, 60], mem: [30, 150, 210, 96], skill: [280, 62, 210, 60],
  sa0: [280, 144, 210, 40], sa1: [280, 194, 210, 40], sa2: [280, 244, 210, 40],
  scr: [10, 352, 160, 60], vid: [196, 352, 160, 60], post: [382, 352, 196, 60],
  Z: [600, 330, 186, 98], mcp: [614, 352, 154, 60],
  plan: 'M260 308 C 260 330, 90 326, 90 352', repair: 'M135 246 C 135 300, 470 300, 470 352',
  red: [382, 454], tick: 'M548 372 l7 9 l15 -20',
};
const NARROW = {
  view: '0 0 360 822',
  H: [6, 26, 348, 438], model: [20, 58, 320, 56], mem: [20, 128, 320, 92], skill: [20, 234, 320, 56],
  sa0: [20, 304, 320, 40], sa1: [20, 350, 320, 40], sa2: [20, 396, 320, 40],
  scr: [6, 494, 168, 60], vid: [186, 494, 168, 60], post: [6, 588, 230, 60],
  Z: [6, 716, 348, 96], mcp: [20, 740, 320, 60],
  plan: 'M180 464 C 180 480, 90 476, 90 494', repair: 'M340 176 C 358 176, 358 618, 242 618',
  red: [354, 690], tick: 'M206 606 l7 9 l15 -20',
};

const box = (id, title, sub, tag, cls = '') => {
  const [x, y, w, h] = L[id];
  const g = el('g', { class: `node fade ${cls}`, id: `lv-${id}` });
  el('rect', { x, y, width: w, height: h }, g);
  el('text', { x: x + 12, y: y + (sub ? 25 : h / 2 + 6) }, g, title);
  if (sub) el('text', { x: x + 12, y: y + 46, class: 'small' }, g, sub);
  if (tag) el('text', { x: x + w - 8, y: L === WIDE ? y + 17 : y + h - 7, class: 'tag' }, g, tag);
  return g;
};
const cylinder = (id, title, sub, tag) => {
  const [x, y, w, h] = L[id], r = w / 2;
  const g = el('g', { class: 'node fade', id: `lv-${id}` });
  el('path', { d: `M${x} ${y + 12} v${h - 24} a${r} 12 0 0 0 ${w} 0 v-${h - 24}` }, g);
  el('path', { d: `M${x} ${y + 12} a${r} 12 0 0 1 ${w} 0 a${r} 12 0 0 1 -${w} 0` }, g);
  el('text', { x: x + 12, y: y + 46 }, g, title);
  el('text', { x: x + 12, y: y + 68, class: 'small' }, g, sub);
  el('text', { x: x + w - 8, y: L === WIDE ? y + 44 : y + h - 18, class: 'tag' }, g, tag);
  return g;
};
const corner = (id, n, err) => {
  const [x, y, w] = L[id];
  const g = el('g', { class: `bl fade${err ? ' err' : ''}` });
  const cx = x + w + (L === WIDE ? 14 : id === 'sa0' ? -100 : -16), cy = y + (L === WIDE || id === 'H' ? 0 : 24);
  el('circle', { cx, cy, r: 13 }, g);
  el('text', { x: cx, y: cy + 5 }, g, n);
};
const frame = (id, label, cls) => {
  const [x, y, w, h] = L[id];
  const g = el('g', { class: `frame-z fade ${cls}` });
  el('rect', { x, y, width: w, height: h }, g);
  el('text', { x: x + 10, y: y - 8, class: 'small' }, g, label);
  return g;
};
const ink = (id, on = true) => document.getElementById(`lv-${id}`)?.classList.toggle('inked', on);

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
    frame('H', 'Harness: the agent loop around the model', 'harness');
    corner('H', 1);
    note(1, 'Harness', 'The request enters the harness: the loop around the model that gives it tools, memory and rules, and stops it when it must. Nova has its own loop; super-claude runs Claude Code headless.');
    await wait(1200, t);

    box('model', 'Model router', 'free model picked, paid blocked', 'Nova');
    corner('model', 2);
    note(2, 'LLM models', 'A router picks the model for each step: a free model for planning and writing, paid models only if you allow them. Nova routes across Gemini, Groq, Cloudflare and OpenAI-compatible APIs.');
    await wait(1300, t);

    cylinder('mem', 'RAG memory', 'found: “upload as private first”', 'Nova');
    corner('mem', 3);
    note(3, 'RAG', 'Before planning it searches its memory by meaning (pgvector) and finds a rule you set once: upload as private first, you check before it goes public.');
    await wait(1300, t);

    box('skill', 'Skill: short-video', 'loaded only when needed', 'super-claude');
    corner('skill', 4);
    note(4, 'Skills', 'A skill is a folder of instructions the agent loads only for the job at hand: how to make a short video and check it before calling it done. super-claude has 97.');
    await wait(1300, t);

    ['news', 'fact-check', 'visuals'].forEach((s, i) => box(`sa${i}`, `Subagent: ${s}`, null, i === 0 ? 'super-claude' : ''));
    corner('sa0', 5);
    note(5, 'Subagents', 'Three subagents run at once: find the news, fact-check it, gather visuals. Each has its own context and sends back a short summary, so the main loop stays small.');
    await wait(900, t);
    ['sa0', 'sa1', 'sa2'].forEach((id) => ink(id));
    await wait(700, t);

    drawIn(el('path', { class: 'edge', d: L.plan, 'marker-end': 'url(#ah)' }));
    box('scr', 'Write script', '75 words', 'Nova');
    box('vid', 'Make video', '30 s, vertical', 'Nova');
    box('post', 'Post to YouTube', 'privacy: ?', 'Nova');
    const e1 = `M${L.scr[0] + L.scr[2]} ${L.scr[1] + 30} H${L.vid[0]}`;
    const e2 = L === WIDE ? `M${L.vid[0] + L.vid[2]} ${L.vid[1] + 30} H${L.post[0]}` : `M${L.vid[0] + 84} ${L.vid[1] + 60} V${L.post[1] + 30} H${L.post[0] + L.post[2]}`;
    [e1, e2].forEach((d) => drawIn(el('path', { class: 'edge', d, 'marker-end': 'url(#ah)' })));
    await wait(900, t);
    const [px, py, pw, ph] = L.post;
    drawIn(el('path', { class: 'cloud', d: cloudPath(px - 7, py - 7, pw + 14, ph + 14) }));
    const rt = el('text', { x: L.red[0], y: L.red[1], class: 'redtxt fade', 'text-anchor': L === WIDE ? 'start' : 'end' }, live, 'no privacy set: could go public');
    corner('post', 6, true);
    note(6, 'Plan, then redline', 'It writes the plan as a workflow graph and the validator checks it: “Post to YouTube” has no privacy setting, so the video could go public by default. The plan is refused.', 'err');
    await wait(1800, t);

    drawIn(el('path', { class: 'edge inked', d: L.repair, 'marker-end': 'url(#ah)' }));
    document.querySelector('#lv-post .small').textContent = 'privacy: private';
    rt.textContent = 'fixed: private, from your memory';
    await wait(700, t);
    live.querySelectorAll('.node').forEach((n) => n.classList.add('inked'));
    live.querySelectorAll('.edge').forEach((e) => e.classList.add('inked'));

    frame('Z', 'Third party', 'third');
    box('mcp', 'MCP: YouTube', 'upload tool · policy: ask', 'Nova');
    const m = L === WIDE ? `M${px + pw} ${py + 30} H${L.mcp[0]}` : `M${px + 110} ${py + ph} V${L.mcp[1]}`;
    drawIn(el('path', { class: 'edge', d: m, 'marker-end': 'url(#ah)' }));
    corner('mcp', 7);
    setTimeout(() => ink('mcp'), reduceMotion ? 0 : 700);
    note(7, 'MCP', 'Posting goes through an MCP server, the standard plug between agents and outside tools. Its upload tool writes in public, so the policy is ask, not auto.');
    await wait(1100, t);

    note(8, 'Ask first', 'Nothing has been made or posted yet. Your turn: press Go ahead or No on the drawing.');
    approveEl.hidden = false;
  } catch { /* a newer replay took over */ }
}

function cloudPath(x, y, w, h) {
  const side = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / 22));
    const dx = (x2 - x1) / n, dy = (y2 - y1) / n, r = len / n / 2;
    let s = '';
    for (let i = 0; i < n; i++) s += ` a${r} ${r} 0 0 1 ${dx} ${dy}`;
    return s;
  };
  return `M${x} ${y}${side(x, y, x + w, y)}${side(x + w, y, x + w, y + h)}${side(x + w, y + h, x, y + h)}${side(x, y + h, x, y)}`;
}

async function afterApproval(yes) {
  const t = run;
  approveEl.hidden = true;
  try {
    if (!yes) {
      note(9, 'Declined', 'Nothing was made and nothing was posted. The plan is kept as a draft you can change.');
      live.querySelectorAll('.node, .edge').forEach((n) => n.classList.remove('inked'));
      return;
    }
    for (const id of ['scr', 'vid', 'post', 'mcp']) {
      const g = document.getElementById(`lv-${id}`);
      g.classList.add('run');
      await wait(650, t);
      g.classList.remove('run');
      g.classList.add('lit');
    }
    drawIn(el('path', { class: 'tick', d: L.tick }));
    note(9, 'Approved and posted', 'Made the video and posted it to your channel as private, with a link to watch it. Making it public is your call. Highlighted means done.', 'ok');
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
