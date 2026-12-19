/* Home: reveal on scroll, clips that play only while visible, the film dialog,
   the connect tabs, copy, and the example conversation. No dependencies. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal frames and the path as they enter the screen.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.18 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // Project clips: load on first sight, play while visible, pause when not.
  const clips = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting) {
        if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; }
        if (!reduced) v.play().catch(() => {});
      } else v.pause();
    }
  }, { threshold: 0.35 });
  // ui-*.mp4 are cut to the 'after' part of each clip, so they simply loop.
  document.querySelectorAll('video.clip').forEach((v) => { v.loop = true; clips.observe(v); });

  // Hero reel: no autoplay for reduced motion.
  const reel = document.getElementById('reel');
  if (reel && reduced) { reel.removeAttribute('autoplay'); reel.pause(); }
  // The film opens on the same title as the hero; start the muted loop at the career path instead.
  const skipIntro = () => { if (reel.currentTime < 1) reel.currentTime = 12; };
  if (reel) reel.readyState >= 1 ? skipIntro() : reel.addEventListener('loadedmetadata', skipIntro, { once: true });

  // The agent loop ticks through its four steps once, after the headline lands.
  const steps = [...document.querySelectorAll('#loop li')];
  if (reduced) steps.forEach((li) => li.classList.add('on'));
  else steps.forEach((li, i) => setTimeout(() => li.classList.add('on'), 900 + i * 450));

  // The film, with sound, in a dialog.
  const dlg = document.getElementById('film');
  const film = dlg?.querySelector('video');
  document.querySelectorAll('[data-film]').forEach((b) => b.addEventListener('click', () => {
    reel?.pause(); dlg.showModal(); film.currentTime = 0; film.play().catch(() => {});
  }));
  dlg?.addEventListener('close', () => { film.pause(); if (!reduced) reel?.play().catch(() => {}); });
  dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  // Connect tabs.
  const tabs = document.querySelectorAll('.how [role="tab"]');
  tabs.forEach((t) => t.addEventListener('click', () => {
    tabs.forEach((x) => x.setAttribute('aria-selected', String(x === t)));
    document.querySelectorAll('.how-p').forEach((p) => { p.hidden = p.dataset.panel !== t.dataset.tab; });
  }));

  // Copy the MCP URL.
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const text = document.querySelector(b.dataset.copy)?.textContent.trim();
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; }
    catch { b.textContent = 'Select it'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 1800);
  }));

  // The example conversation plays once, when it scrolls into view.
  const chat = document.getElementById('chat');
  if (chat) {
    const steps = [...chat.querySelectorAll('[data-step]')];
    if (reduced) steps.forEach((s) => s.classList.add('show'));
    else new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      steps.forEach((s, i) => setTimeout(() => s.classList.add('show'), 350 + i * 900));
    }, { threshold: 0.4 }).observe(chat);
  }
})();
