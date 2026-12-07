/* Agent demo: a scripted, client-side replay. No network calls, no model.
   Tool names, states and rules mirror the real systems (Nova: apps/api/src/nova, packages/mcp;
   super-claude: research skills with parallel subagents). */

const $ = (s) => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CV = '../';
const PLAY = new URLSearchParams(location.search).get('play');
const AUTO = PLAY !== null;

let token = 0;
class Stale extends Error {}
const wait = (ms, t) => new Promise((res, rej) => setTimeout(() => (t === token ? res() : rej(new Stale())), reduce ? 0 : ms));

function el(tag, attrs = {}, parent) {
  const svg = !['div', 'span', 'p', 'b', 'small', 'button', 'li', 'ol', 'ul', 'a', 'em', 'strong', 'table', 'tr', 'td', 'th', 'thead', 'tbody'].includes(tag);
  const e = svg ? document.createElementNS(NS, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') e.textContent = v; else if (k === 'cls') e.setAttribute('class', v); else e.setAttribute(k, v);
  }
  if (parent) parent.append(e);
  return e;
}

/* ── conversation ─────────────────────────────────────── */
const log = $('#log');
const scroll = () => { log.scrollTop = log.scrollHeight; };
function status(text, busy) { $('#status').textContent = text; $('#orb').classList.toggle('busy', !!busy); }
function user(text) { el('div', { cls: 'msg user', text }, log); scroll(); }
function say(text) { el('div', { cls: 'msg agent', text }, log); scroll(); }
function step(kind, name, detail) {
  const d = el('div', { cls: `step ${kind}` }, log);
  el('span', { cls: 'n', text: name }, d);
  el('span', { text: detail }, d);
  scroll();
}
function result(head, build) {
  const r = el('div', { cls: 'result' }, log);
  el('div', { cls: 'hd', text: head }, r);
  build(el('div', { cls: 'bd' }, r));
  scroll();
}
function confirmCard(summary, detail, t) {
  return new Promise((resolve, reject) => {
    const c = el('div', { cls: 'card', role: 'group', 'aria-label': 'The agent is asking for approval' }, log);
    el('b', { cls: 'card-t', text: 'Approval required' }, c);
    el('p', { text: summary }, c);
    el('small', { text: detail }, c);
    const row = el('div', { cls: 'row' }, c);
    const go = el('button', { cls: 'btn go', type: 'button', text: 'Go ahead' }, row);
    const no = el('button', { cls: 'btn', type: 'button', text: 'No' }, row);
    status('Waiting for you', false);
    scroll();
    go.focus({ preventScroll: true });
    if (AUTO) setTimeout(() => go.click(), 1600);
    const answer = (yes) => {
      if (t !== token) return reject(new Stale());
      row.replaceWith(el('small', { cls: 'answered-t', text: yes ? 'You said go ahead.' : 'You said no.' }));
      c.classList.add('answered');
      resolve(yes);
    };
    go.onclick = () => answer(true);
    no.onclick = () => answer(false);
  });
}

/* ── notes (numbered to match the balloons) ───────────── */
const notesBox = $('#notes');
function resetNotes() { notesBox.replaceChildren(el('ol', { cls: 'nlist' })); }
function note(n, title, text, anchor, kind = '') {
  const ol = notesBox.querySelector('ol');
  ol.querySelectorAll('li').forEach((x) => x.classList.add('old'));
  const li = el('li', { cls: kind }, ol);
  el('span', { cls: 'bal', text: n }, li);
  const body = el('div', {}, li);
  el('b', { text: title }, body);
  el('p', { text }, body);
  if (anchor) el('a', { href: `${CV}#${anchor}`, text: 'The term, explained on my CV', target: '_blank', rel: 'noopener' }, body);
  li.scrollIntoView?.({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
}

/* ── drawing kit ──────────────────────────────────────── */
const V = $('#view');
let L = {}, N = {}, E = {};
function clearView() {
  V.replaceChildren();
  L = { e: el('g', {}, V), n: el('g', {}, V), m: el('g', {}, V), p: el('g', {}, V) };
  N = {}; E = {};
  $('#empty').hidden = false;
}
function figure(title, sub) { $('#figt').textContent = title; $('#figs').textContent = sub; $('#empty').hidden = true; }

function drawIn(p) {
  if (reduce) return p;
  const l = Math.ceil(p.getTotalLength());
  p.style.setProperty('--l', l);
  p.classList.add('draw');
  return p;
}
function box(id, x, y, w, h, title, sub, st = 'prop') {
  const g = el('g', { cls: `nd ${st} fade` }, L.n);
  el('rect', { cls: 'sh', x, y, width: w, height: h }, g);
  el('text', { cls: 'tt', x: x + 14, y: y + (sub ? 27 : h / 2 + 6) , text: title }, g);
  const s = sub ? el('text', { cls: 'st', x: x + 14, y: y + 48, text: sub }, g) : null;
  N[id] = { x, y, w, h, g, s };
  return g;
}
function cyl(id, x, y, w, h, title, sub, st = 'ink') {
  const g = el('g', { cls: `nd ${st} fade` }, L.n);
  const r = w / 2;
  el('path', { cls: 'sh', d: `M${x} ${y + 12} v${h - 24} a${r} 12 0 0 0 ${w} 0 v-${h - 24}` }, g);
  el('path', { cls: 'sh', d: `M${x} ${y + 12} a${r} 12 0 0 1 ${w} 0 a${r} 12 0 0 1 -${w} 0` }, g);
  el('text', { cls: 'tt', x: x + r, y: y + h / 2 + 8, 'text-anchor': 'middle', text: title }, g);
  const s = sub ? el('text', { cls: 'st', x: x + r, y: y + h / 2 + 28, 'text-anchor': 'middle', text: sub }, g) : null;
  N[id] = { x, y, w, h, g, s };
  return g;
}
function state(id, st) { const g = N[id].g; g.setAttribute('class', `nd ${st}`); }
function setSub(id, text) { if (N[id].s) N[id].s.textContent = text; }
function anchor(id, side) {
  const { x, y, w, h } = N[id];
  return { r: [x + w, y + h / 2], l: [x, y + h / 2], t: [x + w / 2, y], b: [x + w / 2, y + h] }[side];
}
function route(a, as, b, bs) {
  const p = anchor(a, as), q = anchor(b, bs);
  const c1 = as === 'r' || as === 'l' ? [(p[0] + q[0]) / 2, p[1]] : [p[0], (p[1] + q[1]) / 2];
  const c2 = bs === 'r' || bs === 'l' ? [(p[0] + q[0]) / 2, q[1]] : [q[0], (p[1] + q[1]) / 2];
  return `M${p} C${c1} ${c2} ${q}`;
}
function link(key, d, st = 'prop', label, lx, ly) {
  const p = el('path', { cls: `ed ${st}`, d, 'marker-end': `url(#${st === 'prop' ? 'ahc' : st === 'err' ? 'ahr' : 'ah'})` }, L.e);
  if (st === 'prop') p.classList.add('fade'); else drawIn(p);
  E[key] = p;
  if (label) el('text', { cls: 'el fade', x: lx, y: ly, 'text-anchor': 'middle', text: label }, L.m);
  return p;
}
function edge(key, st) {
  const p = E[key];
  p.classList.remove('prop', 'ink', 'err', 'draw');
  p.classList.add(st);
  p.style.strokeDasharray = 'none';
  p.setAttribute('marker-end', `url(#${st === 'prop' || st === 'live' ? 'ahc' : st === 'err' ? 'ahr' : 'ah'})`);
}
function packet(d, back = false, cls = 'pk') {
  const c = el('circle', { cls, r: 6 }, L.p);
  const m = el('animateMotion', { dur: reduce ? '0.05s' : '0.9s', path: d, fill: 'freeze', begin: 'indefinite' }, c);
  if (back) { m.setAttribute('keyPoints', '1;0'); m.setAttribute('keyTimes', '0;1'); m.setAttribute('calcMode', 'linear'); }
  m.beginElement();
  setTimeout(() => c.remove(), reduce ? 60 : 950);
}
function cloud(id, pad = 9) {
  const { x: x0, y: y0, w: w0, h: h0 } = N[id];
  const x = x0 - pad, y = y0 - pad, w = w0 + pad * 2, h = h0 + pad * 2;
  const side = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / 22));
    const dx = (x2 - x1) / n, dy = (y2 - y1) / n, r = len / n / 2;
    let s = '';
    for (let i = 0; i < n; i++) s += ` a${r} ${r} 0 0 1 ${dx} ${dy}`;
    return s;
  };
  const d = `M${x} ${y}${side(x, y, x + w, y)}${side(x + w, y, x + w, y + h)}${side(x + w, y + h, x, y + h)}${side(x, y + h, x, y)}`;
  return drawIn(el('path', { cls: 'cloud', d }, L.m));
}
function balloon(n, x, y, tx, ty, err) {
  const g = el('g', { cls: `bl fade${err ? ' err' : ''}` }, L.m);
  el('path', { cls: 'leader', d: `M${tx} ${ty} L${x} ${y}` }, g);
  el('circle', { cx: x, cy: y, r: 14 }, g);
  el('text', { x, y: y + 5, 'text-anchor': 'middle', text: n }, g);
}
function label(x, y, text, cls = 'el', anchorPos = 'start') { return el('text', { cls: `${cls} fade`, x, y, 'text-anchor': anchorPos, text }, L.m); }
function tick(x, y) { drawIn(el('path', { cls: 'tick', d: `M${x} ${y} l7 9 l15 -20` }, L.m)); }
function doc(x, y) {
  const g = el('g', { cls: 'doc fade' }, L.m);
  el('path', { d: `M${x} ${y} h11 l5 5 v15 h-16z M${x + 11} ${y} v5 h5` }, g);
  return g;
}
function meter(id, x, y, w, lab) {
  const g = el('g', { cls: 'meter fade' }, L.m);
  el('rect', { cls: 'm-o', x, y, width: w, height: 12 }, g);
  const f = el('rect', { cls: 'm-f', x, y, width: 0, height: 12 }, g);
  const t = el('text', { cls: 'el', x, y: y + 28, text: lab }, g);
  N[id] = { f, w, t };
}
function fill(id, frac) {
  const m = N[id], to = Math.round(m.w * frac), from = m.cur || 0;
  m.cur = to;
  m.f.setAttribute('width', to);
  if (reduce) return;
  const an = el('animate', { attributeName: 'width', from, to, dur: '0.4s', fill: 'freeze', begin: 'indefinite' }, m.f);
  an.beginElement();
}

/* ── scenarios ────────────────────────────────────────── */
const S = [
  {
    ask: 'Every morning at 7, summarise the top AI agent news and email it to me.',
    tag: 'Agent loop and tool calling',
    async run(t) {
      figure('The agent loop and tool calling', 'Nova: recall, find tools, draft a workflow, get checked, repair, ask, run.');
      status('Thinking…', true);
      cyl('mem', 40, 330, 200, 96, 'Memory', 'your saved address');
      step('read', 'recall', '“email digest”, “schedule” → your saved address');
      balloon(1, 262, 318, 232, 340);
      note(1, 'It looks things up first', 'Before planning, Nova searches its own memory by meaning and finds the address you saved earlier. Reading is free and never needs approval.', 'term-rag');
      await wait(1500, t);

      step('read', 'find_tools', 'web.search · ai.summarize · email.send · trigger.schedule');
      const tools = [['sch', 40, 'Schedule', 'every day, 07:00'], ['web', 300, 'Search the web', 'AI agent news, 24 h'], ['sum', 560, 'Summarise', 'free model, 5 lines']];
      for (const [id, x, a, b] of tools) { box(id, x, 150, 210, 64, a, b); await wait(260, t); }
      box('mail', 560, 330, 210, 64, 'Send email', 'to: ?');
      link('1', route('sch', 'r', 'web', 'l')); link('2', route('web', 'r', 'sum', 'l')); link('3', route('sum', 'b', 'mail', 't'));
      step('agent', 'propose_workflow', '4 nodes, 3 edges');
      balloon(2, 405, 262, 405, 214);
      note(2, 'It calls tools by name', 'The model never runs anything. It replies “call find_tools”, then “call propose_workflow” with JSON arguments, and Nova’s code checks and runs each call. Dashed cyan means proposed, not yet checked.', 'term-tools');
      await wait(1700, t);

      state('mail', 'err');
      cloud('mail');
      step('fail', 'validator', 'email.send: required input “to” is not connected');
      balloon(3, 812, 420, 778, 398, true);
      note(3, 'It catches its own mistake', 'The plan goes through the same validator as the visual editor. Nothing feeds the “to” input, so the plan is refused. Planning is free, so the agent reads the error and repairs it itself.', '', 'err');
      await wait(1900, t);

      const rep = route('mem', 'r', 'mail', 'l');
      link('rep', rep, 'ink');
      packet(rep);
      setSub('mail', 'to: your saved address');
      step('agent', 'propose_workflow', 'repair: bind “to” to memory');
      await wait(800, t);
      for (const id of ['sch', 'web', 'sum', 'mail']) state(id, 'ink');
      for (const k of ['1', '2', '3']) edge(k, 'ink');
      step('pass', 'validator', 'valid · 4 nodes · 3 edges · no cycles');
      balloon(4, 812, 120, 770, 150);
      note(4, 'Checked, so inked in', 'The repaired graph passes. It is a DAG, so the orchestrator handles order, retries and parallel steps, not the model.', 'term-dag', 'ok');
      await wait(900, t);

      say('Every day at 07:00 I will search the last 24 hours of AI agent news, summarise the top five and email them to you. Shall I schedule it and send one now?');
      note(5, 'It asks before it acts', 'Scheduling is a lasting change, so the loop stops and waits. The gate is in the loop’s code, not in the prompt, so the model cannot talk its way past it.', 'term-hitl');
      const yes = await confirmCard('Schedule “Morning AI digest” daily at 07:00 and run it once now', 'Free-tier search and a free model · estimated $0.00 per run', t);
      if (!yes) { step('read', 'declined', 'nothing ran, nothing scheduled'); say('Okay, nothing ran. The plan is kept as a draft.'); return; }
      status('Running', true);
      step('agent', 'run_workflow', 'run #2048 started');
      const order = [['sch'], ['1', 'web'], ['2', 'sum'], ['3', 'mail']];
      for (const [a, b] of order) {
        const id = b || a;
        if (b) { packet(E[a].getAttribute('d')); await wait(700, t); }
        state(id, 'run'); await wait(650, t); state(id, 'done');
      }
      tick(735, 352);
      result('Sample email · simulated', (b) => {
        el('strong', { text: 'Morning AI digest' }, b);
        const ul = el('ul', {}, b);
        ['Agent frameworks add approval steps before tool calls', 'More services publish remote MCP servers with OAuth', 'Small embedding models close the gap on retrieval'].forEach((x) => el('li', { text: x }, ul));
      });
      say('Sent, and scheduled for tomorrow at 07:00.');
    },
  },
  {
    ask: 'Why does a schedule fire only once after the server restarts?',
    tag: 'RAG',
    async run(t) {
      figure('RAG: retrieval-augmented generation', 'Nova: turn the question into numbers, find the closest passages, answer from them.');
      status('Searching…', true);
      box('q', 30, 40, 270, 64, 'Your question', 'schedule fires only once?', 'ink');
      await wait(700, t);
      box('emb', 30, 190, 270, 64, 'Embed', 'bge-small, on the server', 'run');
      link('qe', route('q', 'b', 'emb', 't'), 'ink');
      await wait(700, t);
      const vx = 30, vy = 286;
      const vals = [0.12, -0.4, 0.07, 0.31, -0.22, 0.18, -0.05, 0.44, -0.33, 0.09, 0.27, -0.15, 0.38, -0.08, 0.2, -0.29];
      vals.forEach((v, i) => el('rect', { cls: 'vbar fade', x: vx + i * 17, y: v > 0 ? vy + 20 - v * 40 : vy + 20, width: 11, height: Math.abs(v) * 40 }, L.m));
      el('path', { cls: 'axis', d: `M${vx} ${vy + 20} H${vx + 270}` }, L.m);
      label(vx, vy + 56, '[0.12, -0.40, 0.07, …] 384 numbers', 'el');
      state('emb', 'ink');
      step('read', 'embed', 'question → 384 numbers');
      balloon(1, 330, 222, 300, 222);
      note(1, 'Meaning becomes numbers', 'An embedding model turns text into a list of 384 numbers. Texts that mean similar things get numbers that are close together, even with no words in common.', 'term-vectors');
      await wait(1600, t);

      cyl('db', 370, 170, 200, 110, 'pgvector', 'HNSW index');
      const ed = route('emb', 'r', 'db', 'l');
      link('ed', ed, 'ink'); packet(ed);
      step('read', 'recall', 'nearest passages by cosine distance');
      balloon(2, 470, 140, 470, 170);
      note(2, 'Search by closeness', 'pgvector stores every doc page, decision record, tool manual and saved fact as vectors. The HNSW index finds the nearest ones fast, without comparing against every row.', 'term-vectors');
      await wait(1300, t);

      const rows = [['ADR 14: schedules after restart', '0.18'], ['Doc: scheduler, catch-up rules', '0.29'], ['Memory: your time zone', '0.41'], ['Tool manual: weather', '0.74']];
      for (let i = 0; i < rows.length; i++) {
        const y = 60 + i * 58;
        box(`r${i}`, 640, y, 330, 44, rows[i][0], null, i < 3 ? 'ink' : 'off');
        label(958, y + 28, rows[i][1], 'num', 'end');
        await wait(300, t);
      }
      link('dr', `M570 225 C605 225 605 150 640 150`, 'ink');
      const cy = 60 + 3 * 58 - 7;
      el('path', { cls: 'cut', d: `M630 ${cy} H980` }, L.m);
      label(624, cy + 5, 'cut-off 0.55', 'red', 'end');
      state('r3', 'off');
      step('read', 'filter', '3 kept · 1 dropped (distance 0.74 > 0.55)');
      balloon(3, 612, 300, 636, 280, true);
      note(3, 'Weak matches are dropped', 'Anything past the distance cut-off is thrown away instead of padding the prompt. A weak match is worse than none: the model would use it.', '', 'err');
      await wait(1700, t);

      box('pr', 640, 330, 330, 72, 'Prompt', 'question + 3 passages', 'ink');
      link('rp', route('r2', 'b', 'pr', 't'), 'ink');
      box('mdl', 370, 450, 200, 64, 'Model', 'reads, then answers', 'run');
      const pm = route('pr', 'b', 'mdl', 'r');
      link('pm', pm, 'ink'); packet(pm);
      step('agent', 'answer', 'grounded in ADR 14');
      await wait(1100, t);
      state('mdl', 'ink');
      box('ans', 30, 450, 270, 64, 'Answer', 'cites ADR 14', 'done');
      link('ma', route('mdl', 'l', 'ans', 'r'), 'ink');
      balloon(4, 150, 420, 150, 450);
      note(4, 'Answer from real text', 'The model answers from the passages it was given and names its source, instead of guessing from what it learned in training.', 'term-rag', 'ok');
      say('After a restart, the scheduler runs a missed slot once, not once per missed hour. That rule is in ADR 14: a catch-up run fires a single time so a long outage does not flood you with duplicates.');
    },
  },
  {
    ask: 'Open a GitHub issue about the failed upload.',
    tag: 'MCP',
    async run(t) {
      figure('MCP: Model Context Protocol', 'Nova’s MCP client: connect, list the tools, apply a policy per tool, then call.');
      status('Connecting…', true);
      box('ag', 30, 50, 240, 64, 'Nova agent', 'plans the turn', 'ink');
      box('cl', 30, 210, 240, 72, 'MCP client', 'policy: off · ask · auto', 'ink');
      box('vault', 30, 400, 240, 64, 'Token vault', 'OAuth token, encrypted', 'ink');
      link('ac', route('ag', 'b', 'cl', 't'), 'ink');
      link('vc', route('vault', 't', 'cl', 'b'), 'ink');
      const zone = el('g', { cls: 'fade' }, L.n);
      el('rect', { cls: 'zone', x: 520, y: 24, width: 460, height: 516 }, zone);
      el('text', { cls: 'zt', x: 536, y: 48, text: 'Third party, over HTTPS' }, zone);
      box('guard', 320, 216, 160, 60, 'SSRF guard', 'public hosts only', 'ink');
      box('srv', 560, 70, 260, 64, 'GitHub MCP server', 'remote HTTP + OAuth');
      link('cg', route('cl', 'r', 'guard', 'l'), 'ink');
      const gs = route('guard', 'r', 'srv', 'l');
      link('gs', gs, 'prop');
      packet(gs);
      step('read', 'mcp.connect', 'github · OAuth token from the vault');
      balloon(1, 400, 180, 400, 216);
      note(1, 'One standard plug', 'MCP is an open protocol for exposing tools to agents. Nova connects to remote MCP servers over HTTP with OAuth. Every request passes an SSRF guard, so a server URL can never point the agent at the internal network.', 'term-mcp');
      await wait(1800, t);

      packet(gs, true);
      step('read', 'tools/list', '3 tools with annotations');
      const tools = [['t0', 'search_issues', 'read-only', 'auto'], ['t1', 'create_issue', 'writes', 'ask'], ['t2', 'delete_repository', 'destructive', 'off']];
      for (let i = 0; i < 3; i++) {
        const y = 200 + i * 76;
        box(tools[i][0], 560, y, 260, 56, tools[i][1], tools[i][2], 'ink');
        await wait(300, t);
      }
      balloon(2, 860, 160, 822, 200);
      note(2, 'The server lists its tools', 'Each tool comes with a schema and hints such as read-only or destructive. Hints come from a server I don’t control, so they only set the default.', 'term-mcp');
      await wait(1300, t);

      const tags = [['auto', 'pol ok'], ['ask', 'pol'], ['off', 'pol red']];
      tags.forEach(([txt, cls], i) => label(900, 200 + i * 76 + 34, txt, cls, 'middle'));
      state('t2', 'off');
      step('read', 'policy', 'search_issues: auto · create_issue: ask · delete_repository: off');
      balloon(3, 900, 470, 900, 432, true);
      note(3, 'A policy per tool', 'Read-only tools run on their own. Tools that write need your approval. Destructive tools are switched off. Your setting always beats the server’s hints.', 'term-hitl', 'err');
      await wait(1500, t);

      state('t0', 'run');
      const call0 = `M480 246 C520 246 520 228 560 228`;
      link('c0', call0, 'ink');
      packet(call0);
      step('read', 'tools/call', 'search_issues “upload failed” → none open');
      await wait(900, t);
      state('t0', 'done');
      note(4, 'Reading runs straight away', 'Searching for an existing issue is read-only, so it runs with no question asked. The result text comes from a third party, so it is treated as data, never as instructions.');
      await wait(900, t);

      state('t1', 'hold');
      const yes = await confirmCard('Create issue “Upload failed: account signed out” in the nova repository', 'create_issue writes to GitHub · policy: ask', t);
      if (!yes) { state('t1', 'ink'); step('read', 'declined', 'nothing was written'); say('Okay, no issue was created.'); return; }
      state('t1', 'run');
      link('c1', `M480 246 C520 246 520 304 560 304`, 'ink');
      packet(`M480 246 C520 246 520 304 560 304`);
      step('agent', 'tools/call', 'create_issue → #142');
      await wait(900, t);
      state('t1', 'done');
      say('Opened issue #142, “Upload failed: account signed out”, with the run log attached.');
    },
  },
  {
    ask: 'Compare small open embedding models for my 16 GB server.',
    tag: 'Subagents · super-claude',
    async run(t) {
      figure('Subagents', 'super-claude: the main session splits research across parallel subagents, each with its own context.');
      status('Splitting the work…', true);
      box('main', 30, 220, 250, 80, 'Main session', 'Claude Code, keeps the writing', 'ink');
      meter('mc', 30, 318, 250, 'main context');
      fill('mc', 0.08);
      step('agent', 'plan', '3 independent questions → 3 subagents');
      balloon(1, 155, 190, 155, 220);
      note(1, 'Split the work', 'The question has three independent parts. Instead of reading everything itself, the main session hands each part to a subagent.', 'term-subagents');
      await wait(1400, t);

      const subs = [['s0', 'Benchmarks', 9], ['s1', 'Licences', 6], ['s2', 'Fits in 16 GB?', 7]];
      const ys = [50, 220, 390];
      subs.forEach(([id, name], i) => {
        box(id, 420, ys[i], 250, 80, `Subagent: ${name}`, 'own context window');
        meter(`${id}m`, 420, ys[i] + 92, 250, '');
        link(id, route('main', 'r', id, 'l'), 'prop');
        packet(E[id].getAttribute('d'));
      });
      step('agent', 'Task ×3', 'sent out together');
      balloon(2, 300, 150, 336, 190);
      note(2, 'They run in parallel', 'All three start at once. Each has its own context window, so its reading never crowds the main session.', 'term-subagents');
      await wait(1200, t);

      subs.forEach(([id]) => state(id, 'run'));
      for (let k = 1; k <= 9; k++) {
        subs.forEach(([id, , n], i) => {
          if (k <= n) { doc(690 + ((k - 1) % 5) * 24, ys[i] + 10 + Math.floor((k - 1) / 5) * 30); fill(`${id}m`, k / 10); }
        });
        await wait(230, t);
      }
      step('read', 'sources', '22 pages read across the three');
      balloon(3, 850, 40, 812, 58);
      note(3, 'Each reads widely', 'The subagents search, read and fact-check. Their context fills up, not the main one.');
      await wait(900, t);

      subs.forEach(([id], i) => {
        state(id, 'done');
        packet(E[id].getAttribute('d'), true, 'pk back');
        N[`${id}m`].t.textContent = 'sent back a summary, about 200 words';
      });
      await wait(900, t);
      fill('mc', 0.2);
      step('agent', 'summaries', '3 short summaries back');
      balloon(4, 155, 380, 155, 346);
      note(4, 'Only summaries come back', 'Each subagent returns a short summary. The main context grew a little, not by 22 pages, so it stays sharp for the writing.', 'term-subagents', 'ok');
      await wait(900, t);
      state('main', 'done');
      result('Comparison · simulated', (b) => {
        const tb = el('table', {}, b);
        const hd = el('tr', {}, el('thead', {}, tb));
        ['Model', 'Size', 'Licence', '16 GB?'].forEach((h) => el('th', { text: h }, hd));
        const bd = el('tbody', {}, tb);
        [['bge-small-en-v1.5', '384 dims', 'MIT', 'yes, on CPU'], ['e5-small-v2', '384 dims', 'MIT', 'yes, on CPU'], ['nomic-embed-text-v1.5', '768 dims', 'Apache-2.0', 'yes']].forEach((r) => {
          const tr = el('tr', {}, bd); r.forEach((c) => el('td', { text: c }, tr));
        });
      });
      say('All three fit. bge-small is the one Nova uses: small, MIT-licensed, and fast enough on CPU, so the GPU stays free for other jobs.');
    },
  },
];

/* ── wiring ───────────────────────────────────────────── */
const chips = $('#chips');
S.forEach((s, i) => {
  const li = el('li', {}, chips);
  const b = el('button', { cls: 'chip', type: 'button' }, li);
  el('b', { text: s.tag }, b);
  el('span', { text: s.ask }, b);
  b.onclick = () => start(i);
});
function lock(on, active) {
  chips.querySelectorAll('button').forEach((b, i) => { b.disabled = on; b.classList.toggle('on', i === active); });
}

async function start(i) {
  const t = ++token;
  lock(true, i);
  log.replaceChildren(); clearView(); resetNotes();
  user(S[i].ask);
  try {
    await S[i].run(t);
    status('Done. Try another request', false);
  } catch (e) {
    if (!(e instanceof Stale)) throw e;
  } finally {
    if (t === token) lock(false, i);
  }
}

clearView();
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1.5L10 5L0 8.5z" fill="#111A22"/></marker>
<marker id="ahc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1.5L10 5L0 8.5z" fill="#0B7EA3"/></marker>
<marker id="ahr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1.5L10 5L0 8.5z" fill="#C8261C"/></marker>
</defs></svg>`);

/* zone letters round the sheet, as on the CV */
const sheet = document.querySelector('.sheet');
[['h top', '87654321'], ['h bot', '87654321'], ['v l', 'FEDCBA'], ['v r', 'FEDCBA']].forEach(([c, s]) => {
  const z = el('div', { cls: `zones ${c}`, 'aria-hidden': 'true' }, sheet);
  [...s].forEach((ch) => el('span', { text: ch }, z));
});

if (AUTO && S[+PLAY]) start(+PLAY);
