/* Nova demo — a scripted, client-side replay. No network calls, no model.
   Tool names, states and rules mirror the real system (apps/api/src/nova, ADR 0005/0014/0037/0039). */

const $ = (s) => document.querySelector(s);
const SVGNS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CV = '../';

let token = 0;
const PLAY = new URLSearchParams(location.search).get('play');
const AUTO = PLAY !== null;
class Stale extends Error {}
const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => (t === token ? res() : rej(new Stale())), reduce ? ms * 0.15 : ms));

function el(tag, attrs = {}, parent) {
  const isSvg = ['svg','g','rect','circle','path','text','line','title','animateMotion','ellipse','defs','radialGradient','stop'].includes(tag);
  const e = isSvg ? document.createElementNS(SVGNS, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') e.textContent = v; else if (k === 'cls') e.setAttribute('class', v); else e.setAttribute(k, v);
  }
  if (parent) parent.append(e);
  return e;
}

/* ── chat ─────────────────────────────────────────────── */
const log = $('#log');
const scroll = () => { log.scrollTop = log.scrollHeight; };
function status(text, thinking) { $('#status').textContent = text; $('#orb').classList.toggle('thinking', !!thinking); }
function user(text) { el('div', { cls: 'msg user', text }, log); scroll(); }
function say(text) { el('div', { cls: 'msg nova', text }, log); scroll(); }
function step(kind, name, detail, free) {
  const d = el('div', { cls: `step ${kind}` }, log);
  el('span', { cls: 'n', text: name }, d);
  const t = el('span', { text: detail }, d);
  if (free) el('span', { cls: 'free', text: ' · free' }, t);
  scroll();
}
function note(title, text, anchor) {
  const box = $('#notes');
  box.querySelectorAll('.note').forEach((n) => n.classList.add('old'));
  const n = el('div', { cls: 'note' });
  el('b', { text: title }, n);
  el('p', { text }, n);
  if (anchor) el('a', { href: `${CV}#${anchor}`, text: 'The term, explained on my CV', target: '_blank', rel: 'noopener' }, n);
  box.prepend(n);
}
function result(head, build) {
  const r = el('div', { cls: 'result' }, log);
  el('div', { cls: 'hd', text: head }, r);
  build(el('div', { cls: 'bd' }, r));
  scroll();
}
function confirmCard(summary, cost, t) {
  return new Promise((resolve, reject) => {
    const c = el('div', { cls: 'card', role: 'group', 'aria-label': 'Nova is asking for approval' }, log);
    el('p', { text: summary }, c);
    el('small', { text: cost }, c);
    const row = el('div', { cls: 'row' }, c);
    const no = el('button', { cls: 'btn', type: 'button', text: 'No' }, row);
    const go = el('button', { cls: 'btn go', type: 'button', text: 'Go ahead' }, row);
    status('Waiting for you', false);
    scroll();
    go.focus({ preventScroll: true });
    if (AUTO) setTimeout(() => go.click(), 1600);
    const answer = (yes) => {
      if (t !== token) return reject(new Stale());
      row.replaceWith(el('small', { text: yes ? 'You said go ahead.' : 'You said no.' }));
      c.classList.add('answered');
      resolve(yes);
    };
    go.onclick = () => answer(true);
    no.onclick = () => answer(false);
  });
}
function chooseCard(question, options, t) {
  return new Promise((resolve, reject) => {
    const c = el('div', { cls: 'card' }, log);
    el('p', { text: question }, c);
    el('small', { text: 'Several tools can do this. Pick one: it is authorised once.' }, c);
    const list = el('div', { cls: 'opts' }, c);
    options.forEach((o, i) => {
      const b = el('button', { cls: 'opt', type: 'button' }, list);
      el('b', { text: o.name }, b); el('span', { text: o.info }, b); el('em', { text: o.health }, b);
      b.onclick = () => {
        if (t !== token) return reject(new Stale());
        list.replaceWith(el('small', { text: `You chose ${o.name}.` }));
        c.classList.add('answered');
        resolve(i);
      };
    });
    status('Waiting for you', false);
    scroll();
    if (AUTO) setTimeout(() => list.querySelector('button').click(), 1800);
  });
}

/* ── tabs ─────────────────────────────────────────────── */
const tabs = [...document.querySelectorAll('[role=tab]')];
function show(p) {
  tabs.forEach((b) => {
    const on = b.dataset.p === p;
    b.setAttribute('aria-selected', on);
    $(`#p-${b.dataset.p}`).hidden = !on;
  });
}
tabs.forEach((b) => b.addEventListener('click', () => show(b.dataset.p)));
function pulse(p) {
  const d = document.querySelector(`.pulse[data-for=${p}]`);
  d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
}

/* ── workflow graph ───────────────────────────────────── */
const G = $('#graph');
G.setAttribute('viewBox', '0 0 1000 520');
const W = 196, H = 68;
let nodes = {}, edges = {};
const edgeLayer = el('g', {}, G), packetLayer = el('g', {}, G), nodeLayer = el('g', {}, G);
function clearGraph() {
  nodes = {}; edges = {};
  edgeLayer.replaceChildren(); packetLayer.replaceChildren(); nodeLayer.replaceChildren();
  $('#graph-empty').hidden = false;
}
function addNode(id, x, y, label, sub) {
  $('#graph-empty').hidden = true;
  const g = el('g', { cls: 'node', transform: `translate(${x} ${y})` }, nodeLayer);
  el('rect', { cls: 'box', width: W, height: H, rx: 9 }, g);
  el('circle', { cls: 'dot', cx: 17, cy: 23, r: 5.5 }, g);
  el('text', { x: 31, y: 28, text: label }, g);
  el('text', { cls: 'sub', x: 17, y: 52, text: sub }, g);
  nodes[id] = { x, y, g };
  pulse('graph');
}
function path(a, b) {
  const A = nodes[a], B = nodes[b];
  const x1 = A.x + W, y1 = A.y + H / 2, x2 = B.x, y2 = B.y + H / 2, m = (x1 + x2) / 2;
  return `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
}
function addEdge(a, b) {
  const p = el('path', { cls: 'edge new', d: path(a, b) }, edgeLayer);
  const len = p.getTotalLength();
  p.style.setProperty('--len', len);
  edges[`${a}>${b}`] = p;
  setTimeout(() => p.classList.remove('new'), 700);
}
function nodeState(id, st, badge) {
  const g = nodes[id].g;
  g.setAttribute('class', `node st-${st}`);
  g.querySelector('.badge')?.remove();
  if (badge) el('text', { cls: 'badge', x: W - 10, y: -8, 'text-anchor': 'end', text: badge }, g);
}
function edgeState(a, b, cls) { const e = edges[`${a}>${b}`]; if (e) e.setAttribute('class', `edge ${cls}`); }
function packet(a, b) {
  const c = el('circle', { cls: 'packet', r: 5 }, packetLayer);
  const m = el('animateMotion', { dur: reduce ? '0.1s' : '0.8s', path: path(a, b), fill: 'freeze', begin: 'indefinite' }, c);
  m.beginElement();
  setTimeout(() => c.remove(), 900);
}

/* ── resources ────────────────────────────────────────── */
const CAP = { vram: 16000, ram: 12000 };
let jobs = {};
const COLORS = { gpu: '#c6589c', cpu: '#3f90dd', mem: '#4ea954', other: '#58657c' };
let drawn = new Set();
function drawBars() {
  const seen = new Set();
  for (const kind of ['vram', 'ram']) {
    const bar = $(`#${kind}`);
    bar.replaceChildren();
    let used = 0;
    for (const [id, j] of Object.entries(jobs)) {
      if (!j[kind]) continue;
      used += j[kind];
      const s = el('div', { cls: drawn.has(`${kind}:${id}`) ? 'seg' : 'seg new', title: `${j.label}: ${j[kind].toLocaleString()} MB` }, bar);
      s.style.width = `${(j[kind] / CAP[kind]) * 100}%`;
      s.style.background = j.color;
      s.textContent = `${j.label} · ${j[kind].toLocaleString()} MB`;
      seen.add(`${kind}:${id}`);
    }
    $(`#${kind}-l`).textContent = `${used.toLocaleString()} / ${CAP[kind].toLocaleString()} MB`;
  }
  drawn = seen;
}
function reserve(id, label, vram, ram, color) { jobs[id] = { label, vram, ram, color }; drawBars(); pulse('res'); }
function release(id) { delete jobs[id]; drawBars(); }
function queue(items) {
  const q = $('#queue');
  q.replaceChildren();
  if (!items.length) { el('li', { text: 'Nothing waiting.' }, q); return; }
  for (const it of items) {
    const li = el('li', { cls: it.ok ? 'ok' : '' }, q);
    el('b', { text: it.state }, li);
    li.append(` ${it.text}`);
  }
  pulse('res');
}
function clearRes() { jobs = {}; drawBars(); queue([]); }

/* ── memory brain ─────────────────────────────────────── */
const B = $('#brain');
B.setAttribute('viewBox', '0 0 980 560');
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const neurons = [];
const named = {
  'cap:search': 'Tool: Web Search', 'cap:summarize': 'Tool: AI Summarize', 'cap:email': 'Tool: Send Email', 'cap:schedule': 'Tool: Schedule trigger',
  'cap:tts': 'Tool: Text to speech', 'cap:scene': 'Tool: Scene video', 'cap:render': 'Tool: Editor render', 'cap:upload': 'Tool: YouTube upload',
  'doc:email': 'Doc: email tool manual', 'doc:adr14': 'ADR 14: schedules', 'doc:adr5': 'ADR 5: a node is a job', 'doc:upload': 'Doc: publishing switches',
  'doc:scheduler': 'Doc: resource scheduler', 'mem:email': 'Memory: your email address', 'mem:quiet': 'Memory: no uploads 00:00–06:00',
};
function buildBrain() {
  const syn = el('g', {}, B), neu = el('g', {}, B), lab = el('g', {}, B);
  B.prepend(el('ellipse', { cx: 490, cy: 285, rx: 430, ry: 235, fill: 'none', stroke: '#1a2a3a', 'stroke-dasharray': '2 6' }));
  el('text', { cls: 'blabel', x: 120, y: 60, text: 'Capabilities · one per tool' }, lab);
  el('text', { cls: 'blabel', x: 640, y: 60, text: 'Knowledge · one per doc page' }, lab);
  el('text', { cls: 'blabel', x: 400, y: 520, text: 'Memories · what you told it' }, lab);
  const add = (id, kind, x, y) => { neurons.push({ id, kind, x, y }); };
  const capIds = Object.keys(named).filter((k) => k.startsWith('cap:'));
  const docIds = Object.keys(named).filter((k) => k.startsWith('doc:'));
  for (let i = 0; i < 34; i++) add(capIds[i] || `cap:${i}`, 'cap', 90 + rnd() * 330, 80 + rnd() * 390);
  for (let i = 0; i < 34; i++) add(docIds[i] || `doc:${i}`, 'doc', 560 + rnd() * 330, 80 + rnd() * 390);
  add('mem:email', 'mem', 470, 270); add('mem:quiet', 'mem', 515, 320);
  for (const n of neurons) {
    const near = neurons.filter((m) => m !== n).sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y)).slice(0, n.kind === 'mem' ? 4 : 2);
    for (const m of near) el('line', { cls: 'syn', x1: n.x, y1: n.y, x2: m.x, y2: m.y }, syn);
  }
  for (const n of neurons) {
    n.el = el('circle', { cls: `neu ${n.kind}`, cx: n.x, cy: n.y, r: n.kind === 'mem' ? 9 : 6 }, neu);
    el('title', { text: named[n.id] || (n.kind === 'cap' ? 'A tool' : 'A documentation page') }, n.el);
  }
  B.synLayer = syn; B.neuLayer = neu; B.labLayer = lab;
}
buildBrain();
function ambient() {
  if (document.hidden || $('#p-brain').hidden) return;
  const lines = B.synLayer.querySelectorAll('line');
  const l = lines[Math.floor(Math.random() * lines.length)];
  const c = el('circle', { r: 2.6, fill: '#bff0ff' }, B.labLayer);
  const m = el('animateMotion', { dur: '1.1s', path: `M${l.getAttribute('x1')} ${l.getAttribute('y1')} L${l.getAttribute('x2')} ${l.getAttribute('y2')}`, fill: 'freeze', begin: 'indefinite' }, c);
  m.beginElement();
  setTimeout(() => c.remove(), 1150);
}
if (!reduce) setInterval(ambient, 260);
function fire(ids) {
  pulse('brain');
  for (const id of ids) {
    const n = neurons.find((x) => x.id === id);
    if (!n) continue;
    n.el.classList.remove('fire'); void n.el.getBBox(); n.el.classList.add('fire');
    const cap = el('text', { cls: 'bcap', x: n.x + 10, y: n.y - 8, text: named[id] || id }, B.labLayer);
    setTimeout(() => cap.remove(), reduce ? 600 : 3200);
  }
}
function grow(id, label, linkTo) {
  named[id] = label;
  const x = 440 + rnd() * 110, y = 230 + rnd() * 110;
  const n = { id, kind: 'mem', x, y };
  neurons.push(n);
  for (const t of linkTo) {
    const m = neurons.find((q) => q.id === t);
    const l = el('line', { cls: 'syn fresh', x1: x, y1: y, x2: m.x, y2: m.y }, B.synLayer);
    l.style.setProperty('--len', Math.hypot(m.x - x, m.y - y));
  }
  n.el = el('circle', { cls: 'neu mem grow', cx: x, cy: y, r: 9 }, B.neuLayer);
  el('title', { text: label }, n.el);
  fire([id]);
}

/* ── scenarios ────────────────────────────────────────── */
const S = [
  {
    ask: 'Every morning at 7, summarise the top AI agent news and email it to me.',
    async run(t) {
      status('Thinking…', true);
      await wait(700, t);
      step('read', 'recall', '“email digest”, “schedule” → 3 passages', true); fire(['mem:email', 'doc:email', 'doc:adr14']);
      note('It looks things up first (RAG)', 'Before planning, Nova searches its own memory by meaning: its docs, decision records, tool manuals and facts you told it. It found your saved email address and how schedules work.', 'term-rag');
      await wait(1400, t);
      step('read', 'find_tools', 'web.search, ai.summarize, email.send, trigger.schedule', true); fire(['cap:search', 'cap:summarize', 'cap:email', 'cap:schedule']);
      note('It reads the tool catalogue as data', 'Nova is not handed 120 functions. It searches the catalogue and reads only the tools that fit, which keeps every turn small and cheap.', 'term-tools');
      await wait(1300, t);
      show('graph');
      step('agent', 'propose_workflow', 'writing a 4-node graph');
      addNode('s', 10, 230, 'Schedule', 'daily 07:00'); await wait(450, t);
      addNode('w', 262, 120, 'Web Search', 'AI agent news, 24h'); addEdge('s', 'w'); await wait(450, t);
      addNode('a', 514, 230, 'AI Summarize', 'top 5, one line each'); addEdge('w', 'a'); await wait(450, t);
      addNode('e', 780, 340, 'Send Email', 'to: ?'); addEdge('a', 'e');
      note('It writes a graph, not steps', 'The plan is a workflow graph (a DAG). The orchestrator runs it, so retries, parallel branches and approvals come from the engine, not from the model.', 'term-dag');
      await wait(1200, t);
      step('fail', 'validator', 'email.send: required input “to” is not bound'); nodeState('e', 'error', 'missing “to”');
      note('It catches its own mistake', 'The plan is checked by the same validator as the visual editor. Planning costs nothing, so Nova can be wrong, read the error and repair it without asking anyone.');
      await wait(1600, t);
      step('agent', 'propose_workflow', 'repair: bind “to” to your saved address');
      for (const id of ['s', 'w', 'a', 'e']) { nodeState(id, 'valid'); await wait(180, t); }
      step('pass', 'validator', 'valid · 4 nodes · 3 edges · no cycles');
      await wait(700, t);
      say('Here is the plan: every day at 07:00 I search the last 24 hours of AI agent news, summarise the top five in a line each, and email them to you. Should I schedule it and send a test now?');
      note('It asks before it spends', 'Running a workflow is marked as spending, so the agent loop itself refuses to start it until you answer. The gate is code, not a line in the prompt, so the model cannot talk its way past it.', 'term-hitl');
      const yes = await confirmCard('Schedule “Morning AI digest” daily at 07:00 and run it once now', 'Free-tier search and a free model · estimated $0.00 per run', t);
      if (!yes) { step('read', 'declined', 'nothing ran, nothing scheduled'); say('Okay, nothing ran. The plan is kept as a draft you can open on the canvas.'); return; }
      status('Running', true);
      step('agent', 'run_workflow', 'run #2048 started');
      show('graph');
      const run = [['s', null, 0, 50], ['w', 's', 0, 300], ['a', 'w', 0, 600], ['e', 'a', 0, 100]];
      for (const [id, from, v, r] of run) {
        if (from) { edgeState(from, id, 'live'); packet(from, id); await wait(800, t); edgeState(from, id, 'done'); }
        nodeState(id, 'running'); reserve(id, nodes[id].g.querySelector('text').textContent, v, r, COLORS.cpu);
        await wait(900, t);
        nodeState(id, 'done'); release(id);
      }
      note('Every node is an ordinary job', 'Each node runs through the same job queue as a manual run, so it gets resource checks, retries, cancellation and logs for free. One path, so nothing drifts. (ADR 5)', 'term-dag');
      result('Sample output · simulated', (b) => {
        el('strong', { text: 'Morning AI digest' }, b);
        const ul = el('ul', {}, b);
        ['Agent frameworks add built-in approval steps before tool calls', 'More services publish remote MCP servers with OAuth', 'Small on-device embedding models close the gap on retrieval'].forEach((x) => el('li', { text: x }, ul));
      });
      say('Sent. It is scheduled for tomorrow at 07:00. If a run ever fails, I will tell you which node and why.');
    },
  },
  {
    ask: 'Make a 30-second explainer video about black holes.',
    async run(t) {
      status('Thinking…', true);
      reserve('up', 'Upscaler (another job)', 10000, 3000, COLORS.other);
      await wait(700, t);
      step('read', 'find_tools', '4 tools can make a short video', true); fire(['cap:scene', 'cap:tts', 'cap:render']);
      await wait(900, t);
      step('agent', 'choose_tool', 'asking you instead of picking silently');
      note('It offers a choice, with costs', 'When several tools would do, Nova shows them with their cost and health instead of guessing. Picking one authorises that tool once, so it will not ask “are you sure?” again.');
      const pick = await chooseCard('Which style for “Black holes in 30 seconds”?', [
        { name: 'Papercut stop-motion', info: 'Drawn in code · about 4 min · free', health: 'healthy' },
        { name: 'Scene video', info: 'Realistic AI clips · about 6 min · uses video credits', health: 'healthy' },
        { name: 'Stickman explainer', info: 'Drawn in code · about 3 min · free', health: 'healthy' },
      ], t);
      status('Planning…', true);
      const style = ['Papercut', 'Scene video', 'Stickman'][pick];
      show('graph');
      step('agent', 'propose_workflow', 'writing a 6-node graph with a parallel branch');
      addNode('sc', 6, 220, 'Script', 'AI, 75 words'); await wait(400, t);
      addNode('vo', 232, 100, 'Voice', 'text to speech'); addEdge('sc', 'vo'); await wait(300, t);
      addNode('im', 232, 340, `${style} scenes`, 'GPU · 8,000 MB'); addEdge('sc', 'im'); await wait(400, t);
      addNode('rd', 458, 220, 'Render', '1080×1920, 30 s'); addEdge('vo', 'rd'); addEdge('im', 'rd'); await wait(400, t);
      addNode('ap', 690, 110, 'Approval', 'you check it first'); addEdge('rd', 'ap'); await wait(400, t);
      addNode('up', 790, 330, 'YouTube upload', 'private'); addEdge('ap', 'up');
      note('Parallel branches', 'Voice and scenes do not depend on each other, so the orchestrator starts both at once. Render waits for both. The approval node pauses the run until you have looked at the video.', 'term-dag');
      await wait(1000, t);
      step('pass', 'validator', 'valid · 6 nodes · 6 edges');
      const yes = await confirmCard(`Run “Black holes in 30 seconds” (${style}): 6 nodes, uploads as private only after you approve`, 'Script and voice free · scenes reserve 8,000 MB of GPU memory · about 4 minutes', t);
      if (!yes) { step('read', 'declined', 'nothing ran'); say('Okay, nothing ran. The workflow is saved as a draft.'); return; }
      status('Running', true);
      step('agent', 'run_workflow', 'run #2051 started');
      nodeState('sc', 'running'); reserve('sc', 'Script', 0, 400, COLORS.cpu); await wait(1000, t); nodeState('sc', 'done'); release('sc');
      edgeState('sc', 'vo', 'live'); edgeState('sc', 'im', 'live'); packet('sc', 'vo'); packet('sc', 'im'); await wait(800, t);
      edgeState('sc', 'vo', 'done'); edgeState('sc', 'im', 'done');
      nodeState('vo', 'running'); reserve('vo', 'Voice', 0, 1500, COLORS.mem);
      nodeState('im', 'waiting');
      queue([{ state: 'QUEUED', text: 'Scenes · waiting for 8,000 MB VRAM (6,000 MB free)' }]);
      show('res');
      note('It only starts what the machine can hold', 'Another job is using 10 GB of the 16 GB GPU. Scenes needs 8 GB, so it waits with a reason you can read. Reservation is one atomic Redis script, so two workers can never both think the same memory is free.', 'term-scheduling');
      await wait(2200, t);
      nodeState('vo', 'done'); release('vo');
      release('up'); step('read', 'scheduler', 'Upscaler finished · 16,000 MB free');
      await wait(700, t);
      queue([{ state: 'RESERVED', text: 'Scenes · 8,000 MB VRAM', ok: true }]);
      reserve('im', 'Scenes', 8000, 2500, COLORS.gpu); nodeState('im', 'running');
      await wait(2000, t);
      nodeState('im', 'done'); release('im'); queue([]);
      show('graph');
      for (const f of ['vo', 'im']) { edgeState(f, 'rd', 'live'); packet(f, 'rd'); }
      await wait(800, t); edgeState('vo', 'rd', 'done'); edgeState('im', 'rd', 'done');
      nodeState('rd', 'running'); reserve('rd', 'Render', 0, 2000, COLORS.cpu); await wait(1400, t); nodeState('rd', 'done'); release('rd');
      edgeState('rd', 'ap', 'live'); packet('rd', 'ap'); await wait(800, t); edgeState('rd', 'ap', 'done');
      nodeState('ap', 'waiting');
      result('black-holes-30s.mp4 · 0:30 · 1080×1920 · simulated', (b) => {
        const s = el('svg', { viewBox: '0 0 300 120', width: '100%' }, b);
        el('rect', { width: 300, height: 120, fill: '#05070b', rx: 6 }, s);
        const r = el('ellipse', { cx: 150, cy: 60, rx: 70, ry: 16, fill: 'none', stroke: '#d9a441', 'stroke-width': 5, opacity: .85 }, s);
        r.innerHTML = '<animate attributeName="rx" values="70;76;70" dur="3s" repeatCount="indefinite"/>';
        el('circle', { cx: 150, cy: 60, r: 26, fill: '#000', stroke: '#ffcf7a', 'stroke-width': 1.5 }, s);
      });
      const pub = await confirmCard('Approve the video and upload it to YouTube as private?', 'You can make it public yourself later', t);
      if (!pub) { nodeState('ap', 'error', 'declined'); say('Okay. The video is kept in your files and nothing was uploaded.'); return; }
      nodeState('ap', 'done'); edgeState('ap', 'up', 'live'); packet('ap', 'up'); await wait(800, t); edgeState('ap', 'up', 'done');
      nodeState('up', 'running'); await wait(1200, t); nodeState('up', 'done');
      say('Uploaded as private. You will find the link under Results.');
    },
  },
  {
    ask: 'Why did last night\'s run fail?',
    async run(t) {
      status('Looking…', true);
      await wait(600, t);
      step('read', 'history', 'failed runs, last 24 h → run #2031', true);
      await wait(800, t);
      step('read', 'check', 'run #2031 · node “YouTube upload” FAILED at 02:14', true);
      show('graph');
      addNode('sc', 6, 220, 'Script', 'done'); addNode('vo', 232, 100, 'Voice', 'done'); addNode('im', 232, 340, 'Scenes', 'done');
      addNode('rd', 458, 220, 'Render', 'done'); addNode('up', 740, 220, 'YouTube upload', 'account signed out');
      addEdge('sc', 'vo'); addEdge('sc', 'im'); addEdge('vo', 'rd'); addEdge('im', 'rd'); addEdge('rd', 'up');
      for (const id of ['sc', 'vo', 'im', 'rd']) nodeState(id, 'done');
      for (const e of [['sc', 'vo'], ['sc', 'im'], ['vo', 'rd'], ['im', 'rd']]) edgeState(...e, 'done');
      nodeState('up', 'error', 'signed out');
      note('Reading is always free', 'history, check and recall never spend quota and never ask permission. Only actions that run, publish or delete stop for a person.', 'term-hitl');
      await wait(1200, t);
      step('read', 'recall', '“upload failed signed out” → publishing switches doc', true); fire(['doc:upload', 'cap:upload', 'mem:quiet']);
      await wait(1200, t);
      say('Run #2031 failed at the very last node: the YouTube account was signed out at 02:14. Script, voice, scenes and render all finished, so nothing has to be made again. Once the account is signed back in, I can retry only the upload.');
      const yes = await confirmCard('Retry only the failed node (YouTube upload) of run #2031', 'Re-uses the finished video · no generation cost', t);
      if (!yes) { say('Okay. The finished video stays in your files.'); return; }
      status('Running', true);
      step('agent', 'retry_run', 'run #2031 · 1 node');
      note('Retry only what failed', 'A retry creates a new job for the same node. Finished nodes keep their outputs, so a failure at the end never costs the whole run again.', 'term-dag');
      edgeState('rd', 'up', 'live'); packet('rd', 'up'); nodeState('up', 'running'); await wait(1500, t);
      edgeState('rd', 'up', 'done'); nodeState('up', 'done');
      say('Done. The video is uploaded as private.');
    },
  },
  {
    ask: 'Remember that I prefer videos under 60 seconds.',
    async run(t) {
      status('Remembering…', true);
      show('brain');
      await wait(600, t);
      step('agent', 'remember', '“prefers videos under 60 seconds”');
      grow(`mem:${Date.now()}`, 'Memory: videos under 60 seconds', ['cap:scene', 'cap:render', 'mem:email']);
      note('Long-term memory', 'The fact is embedded and stored in pgvector, linked to what it is closest to in meaning. Memories are the only neurons you can delete, from the Memory panel, because a wrong fact recalled confidently is worse than a missing one.', 'term-vectors');
      await wait(1600, t);
      say('Got it. I will keep videos under 60 seconds in every conversation from now on. You can see or delete this in the Memory panel.');
    },
  },
];

/* ── wiring ───────────────────────────────────────────── */
const chips = $('#chips');
S.forEach((s, i) => {
  const b = el('button', { cls: 'chip', type: 'button', text: s.ask }, chips);
  b.onclick = () => start(i);
});
function lock(on) { chips.querySelectorAll('button').forEach((b) => { b.disabled = on; }); }

async function start(i) {
  const t = ++token;
  lock(true);
  log.replaceChildren(); clearGraph(); clearRes();
  user(S[i].ask);
  try {
    await S[i].run(t);
    status('Ready. Try another request', false);
  } catch (e) {
    if (!(e instanceof Stale)) throw e;
  } finally {
    if (t === token) lock(false);
  }
}

if (AUTO && S[+PLAY]) start(+PLAY);
