/* SEFTING — entrada (pestañas, botones, rueda, toque, teclas, flecha) y arranque. */
(function () {
  const S = window.SEFT, { clamp } = window.SEFT_ENG;
  const { $, $$ } = S;

  /* ---------- rueda: un paso por gesto, mínimo 1.1 s entre pasos, uno en espera ---------- */
  let gStart = 0, gLast = 0, gDir = 0, gPeak = 0, lastStep = -1e9, queued = 0, qTimer = 0;
  function optStep(dir) {
    const now = performance.now(), gap = 1100 - (now - lastStep);
    if (gap > 0 || S.isBusy()) { queued = dir; clearTimeout(qTimer); qTimer = setTimeout(flush, Math.max(gap, 120)); return; }
    lastStep = now; S.request({ t: 'opt', v: dir });
  }
  function flush() { if (!queued) return; const d = queued; queued = 0; optStep(d); }
  addEventListener('wheel', e => {
    if (S.step === 3) return; /* en la cotización la rueda desplaza el panel */
    e.preventDefault();
    const now = performance.now(), dir = Math.sign(e.deltaY || e.deltaX), mag = Math.abs(e.deltaY || e.deltaX);
    if (!dir) return;
    const fresh = now - gLast > 180 || dir !== gDir || (mag >= 12 && mag > 1.6 * gPeak && now - gStart > 250);
    gLast = now;
    if (fresh) { gStart = now; gDir = dir; gPeak = mag; optStep(dir); } else gPeak = Math.max(gPeak * .9, mag);
  }, { passive: false });

  /* ---------- toque ---------- */
  let tx = 0, ty = 0;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => {
    if (S.step === 3) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dy) >= 50 && Math.abs(dy) > 1.2 * Math.abs(dx)) optStep(dy < 0 ? 1 : -1);
  }, { passive: true });

  /* ---------- teclas ---------- */
  addEventListener('keydown', e => {
    const k = e.key;
    if ((k === ' ' || k === 'Enter') && e.target.closest?.('button,a')) return;
    if (['ArrowDown', 'PageDown', ' '].includes(k)) { if (S.step < 3) { e.preventDefault(); optStep(1); } }
    else if (['ArrowUp', 'PageUp'].includes(k)) { if (S.step < 3) { e.preventDefault(); optStep(-1); } }
    else if (k === 'ArrowRight' && S.step === 0) optStep(1);
    else if (k === 'ArrowLeft' && S.step === 0) optStep(-1);
  });

  /* ---------- clics ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const tab = t.closest('.tab'); if (tab) { S.request({ t: 'step', v: +tab.dataset.step }); return; }
    if (t.closest('#next')) { S.request({ t: 'step', v: Math.min(3, S.step + 1) }); return; }
    const tk = t.closest('.tk'); if (tk) { S.request({ t: 'veh', v: +tk.dataset.i }); return; }
    const wc = t.closest('.wc'); if (wc) { S.request({ t: 'svc', v: +wc.dataset.i }); return; }
    const mc = t.closest('.mc'); if (mc) { S.request({ t: 'part', v: +mc.dataset.i }); return; }
    if (S.step === 0 && t.closest('#dark') && !t.closest('header,#ticker,button,a')) {
      const now = performance.now(); if (now - lastStep < 300) return;
      lastStep = now; S.request({ t: 'opt', v: e.clientX < innerWidth / 2 ? -1 : 1 });
    }
  });

  /* ---------- flecha que sigue al puntero (solo paso Vehículo) ---------- */
  let px = innerWidth / 2, py = innerHeight / 2, ax = px, ay = py, rot = 0, vis = 0, seen = false;
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; seen = e.pointerType === 'mouse'; });
  function arrowLoop(now) {
    ax += (px + 16 - ax) * .22; ay += (py + 14 - ay) * .22;
    rot += ((px < innerWidth / 2 ? 180 : 0) - rot) * .18;
    const overUI = !!document.elementFromPoint(px, py)?.closest('header,#ticker');
    vis += ((S.step === 0 && seen && !overUI ? 1 : 0) - vis) * .12;
    let g = 1; if (S.ghost) { const t = (now - S.ghost) / 1000 - .05; if (t > 0 && t < .55) g = 1 - .75 * Math.sin(Math.PI * t / .55); }
    const a = S.el.arrow; a.style.opacity = (vis * g).toFixed(3);
    a.style.transform = `translate(${ax}px,${ay}px) rotate(${rot}deg)`;
    requestAnimationFrame(arrowLoop);
  }

  /* ---------- arranque ---------- */
  function fromHash() {
    const h = new URLSearchParams(location.hash.slice(1)), n = (k, max) => clamp(parseInt(h.get(k)) || 0, 0, max);
    S.veh = n('veh', S.VEH.length - 1); S.svc = n('svc', S.SVC.length - 1); S.part = n('rep', S.PART.length - 1);
    return n('paso', 3);
  }
  addEventListener('resize', () => { S.layout(); S.pill(S.pillPos || 0); });

  async function init() {
    const step = fromHash();
    S.build();
    S.el.layerEls.forEach((l, i) => l.classList.toggle('on', i === S.veh));
    S.renderFocus(); S.renderShots(); S.markCards();
    S.tickerPos = S.veh;
    S.layout();
    S.step = step; S.setDark(step === 3 ? 2 : step); S.pill(step); S.tabsOn(step);
    if (step === 3) { S.renderSummary(); S.el.light.style.clipPath = 'inset(0 0 0 0)'; $$('#light .fx').forEach(f => f.style.opacity = 1); }
    S.layout();
    try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
    S.layout(); S.pill(step);
    S.el.app.classList.add('ready');
    requestAnimationFrame(arrowLoop);
    if (step === 1 || step === 2) S.landingSpin();
    window.__ready = true;
  }
  init();
})();
