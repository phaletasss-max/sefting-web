/* SEFTING — transiciones entre pasos, cola de pedidos, entrada (rueda, toque, teclas) y arranque. */
(function () {
  const S = window.SEFT, { tween, wait, E, logTable, lerp, clamp } = window.SEFT_ENG;
  const { $, $$, VEH, SVC, PART } = S;
  const el = () => S.el, L = () => S.L;
  const N = () => [VEH.length, SVC.length, PART.length, 1][S.step];

  /* ---------- estados instantáneos de la escena oscura ---------- */
  function setDark(step) {
    const e = el();
    S.zoom = step >= 1 ? 1 : 0; S.push = step >= 2 ? .22 : 0; S.camera();
    e.ticker.style.opacity = e.hint.style.opacity = e.intro.style.opacity = step === 0 ? 1 : 0;
    e.ticker.style.pointerEvents = step === 0 ? '' : 'none';
    e.wcs.forEach(c => c.style.opacity = step === 1 ? 1 : 0);
    e.svcCards.style.visibility = step === 1 ? '' : 'hidden';
    e.fxs.forEach((f, i) => { f.style.opacity = step >= 1 && i === S.svc ? 1 : 0; f.style.clipPath = ''; });
    e.interior.style.clipPath = step === 2 ? 'none' : 'circle(0px at 50% 50%)';
    e.frame.style.transform = '';
    e.mcs.forEach(c => c.style.opacity = step === 2 ? 1 : 0);
    e.partCards.style.visibility = step === 2 ? '' : 'hidden';
  }

  /* ---------- pill ---------- */
  function slidePill(to, delay) {
    const from = S.pillPos ?? 0; S.tabsOn(to);
    return tween(.6, v => S.pill(lerp(from, to, v)), E.outCubic, delay);
  }

  /* ---------- 1 · cambio de vehículo (revelado en círculo) ---------- */
  const R_VEH = logTable([[0, 15], [.25, 64], [.53, 316]]);
  async function changeVeh(to) {
    if (to === S.veh || to < 0 || to >= VEH.length) return;
    const e = el(), Lr = L(), from = S.veh, p0 = S.tickerPos;
    S.ghost = performance.now();
    tween(.62, v => { S.tickerPos = lerp(p0, to, v); S.ticker(); }, E.ticker);
    await wait(.1);
    const nl = e.layerEls[to], ol = e.layerEls[from];
    const cx = Lr.vw / 2, cy = Lr.cy;
    const far = Math.max(Math.hypot(cx, cy), Math.hypot(Lr.vw - cx, cy), Math.hypot(cx, Lr.vh - cy), Math.hypot(Lr.vw - cx, Lr.vh - cy));
    nl.style.zIndex = 2; ol.style.zIndex = 1; nl.classList.add('on');
    nl.style.clipPath = `circle(0px at ${cx}px ${cy}px)`;
    await tween(.53, (_, t) => nl.style.clipPath = `circle(${R_VEH(t * .53) / 316 * far}px at ${cx}px ${cy}px)`);
    nl.style.clipPath = ''; ol.classList.remove('on'); nl.style.zIndex = ol.style.zIndex = '';
    S.veh = to; S.renderFocus(); S.camera();
    setDark(S.step);
    await wait(.1);
  }

  /* giro de aterrizaje de los rines (no bloquea) */
  function landingSpin() {
    const rims = el().rims[S.veh], id = (S.spinId = (S.spinId || 0) + 1), a0 = S.rimAng || 0;
    return tween(3.2, (_, u) => {
      if (S.spinId !== id) return;
      const t = u * 3.2, a = t < .3 ? 95 * t * t / .6 : 14.25 + 95 * (t - .3) - 95 * (t - .3) ** 2 / 5.8;
      setRim(rims, a0 + a);
    });
  }
  function setRim(rims, a) { S.rimAng = a; rims.forEach(r => r.setAttribute('transform', `rotate(${a.toFixed(2)})`)); }
  function setBlur(b) { el().blurs[S.veh].forEach(c => c.setAttribute('opacity', b.toFixed(3))); }

  /* ---------- 0 → 1 · zoom a la rueda delantera ---------- */
  async function toService() {
    const e = el();
    slidePill(1);
    const t0 = +getComputedStyle(e.ticker).opacity;
    tween(.6, v => e.ticker.style.opacity = e.hint.style.opacity = e.intro.style.opacity = t0 * (1 - v));
    e.ticker.style.pointerEvents = 'none';
    tween(1.25, v => { S.zoom = v; S.camera(); }, E.inOutQuart, .6);
    e.svcCards.style.visibility = '';
    e.wcs.forEach((c, i) => tween(.5, v => c.style.opacity = v, E.outCubic, .71 + i * .06));
    e.fxs.forEach((f, i) => f.style.opacity = 0);
    tween(.5, v => e.fxs[S.svc].style.opacity = v, E.outCubic, 1.45);
    wait(1.58).then(landingSpin);
    await wait(1.95);
  }
  /* ---------- 1 → 0 ---------- */
  async function toVehicle() {
    const e = el();
    slidePill(0);
    const n = e.wcs.length;
    e.wcs.forEach((c, i) => tween(.4, v => c.style.opacity = 1 - v, E.lin, (n - 1 - i) * .05));
    tween(.3, v => e.fxs[S.svc].style.opacity = 1 - v);
    await tween(1.25, v => { S.zoom = 1 - v; S.camera(); }, E.inOutQuart, .25);
    e.svcCards.style.visibility = 'hidden';
    e.ticker.style.pointerEvents = '';
    await tween(.6, v => e.ticker.style.opacity = e.hint.style.opacity = e.intro.style.opacity = v);
  }

  /* ---------- cambio de servicio: el rin se acelera con desenfoque y aterriza ---------- */
  async function changeSvc(to) {
    if (to === S.svc || to < 0 || to >= SVC.length) return;
    const e = el(), from = S.svc, rims = e.rims[S.veh];
    S.svc = to; S.markCards(); S.spinId = (S.spinId || 0) + 1;
    const a0 = S.rimAng || 0, [hx, hy] = VEH[S.veh].hubs[1];
    await wait(.12);
    tween(.22, (_, t) => { const s = t * .22; setRim(rims, a0 + 1400 * s * s / 2); setBlur(.9 * t); });
    tween(.25, v => e.fxs[from].style.opacity = 1 - v, E.lin, .05);
    await wait(.22);
    const a1 = S.rimAng, nf = e.fxs[to];
    nf.style.opacity = 1;
    tween(.45, v => nf.style.clipPath = `circle(${v * 130}% at ${hx / 10}% ${hy / 4}%)`, E.outCubic)
      .then(() => nf.style.clipPath = '');
    await tween(.3, v => { setRim(rims, a1 + 210 * (1 - (1 - v) ** 2)); setBlur(.9 * (1 - v)); });
    setBlur(0);
  }

  /* ---------- 1 → 2 · el disco se abre en el cubo ---------- */
  const R_DISC = logTable([[0, 9], [.07, 14], [.15, 19], [.22, 25], [.28, 29], [.37, 38], [.43, 62], [.52, 110], [.58, 200], [.65, 330]]);
  function discAt(v, scaleFrame) {
    const e = el(), Lr = L(), [xf, yf] = VEH[S.veh].hubs[1];
    const [hx, hy] = S.toScreen(Lr.left + xf * Lr.k, Lr.top + yf * Lr.k);
    const rim = VEH[S.veh].R * .64 * Lr.k * Lr.s, diag = Math.hypot(Lr.vw, Lr.vh);
    const r = Math.min(v / 25 * rim, 1.2 * diag);
    e.interior.style.clipPath = `circle(${r}px at ${hx}px ${hy}px)`;
    if (scaleFrame) { const z = Math.max(1, 330 / v) ** .45; e.frame.style.transformOrigin = `${hx}px ${hy}px`; e.frame.style.transform = `scale(${z})`; }
  }
  async function toParts() {
    const e = el();
    S.renderShots(); S.applyShotFrame(0);
    e.wcs.forEach((c, i) => tween(.5, v => c.style.opacity = 1 - v, E.lin, [0, .06, .1, .13, .17, .2][i]));
    slidePill(2, .1);
    tween(1.3, v => { S.push = .22 * v; S.camera(); }, E.outCubic);
    await tween(.65, (_, t) => discAt(R_DISC(t * .65), true), E.lin, .42);
    e.interior.style.clipPath = 'none'; e.svcCards.style.visibility = 'hidden';
    e.frame.style.transformOrigin = '50% 50%';
    tween(.2, v => e.frame.style.transform = `scale(${1.02 - .02 * v})`, E.outCubic);
    e.partCards.style.visibility = '';
    e.mcs.forEach((c, i) => tween(.2, v => c.style.opacity = v, E.lin, i * .075));
    await wait(.45);
  }
  /* ---------- 2 → 1 ---------- */
  async function backToService() {
    const e = el(), n = e.mcs.length;
    slidePill(1);
    e.mcs.forEach((c, i) => tween(.2, v => c.style.opacity = 1 - v, E.lin, (n - 1 - i) * .06));
    e.frame.style.transform = '';
    tween(1.1, v => { S.push = .22 * (1 - v); S.camera(); }, E.inOutCubic, .3);
    await tween(.8, (_, t) => { const u = 1 - t; discAt(u > .15 ? R_DISC((u - .15) / .85 * .65) : 9 * u / .15 + .01, false); });
    e.interior.style.clipPath = 'circle(0px at 50% 50%)'; e.partCards.style.visibility = 'hidden';
    e.svcCards.style.visibility = '';
    e.wcs.forEach((c, i) => tween(.5, v => c.style.opacity = v, E.outCubic, i * .06));
    await wait(.6);
  }

  /* ---------- cambio de repuesto: corte a primer plano + crece desde un punto ---------- */
  const R_PART = logTable([[0, 2.6], [.15, 5], [.22, 9], [.3, 14], [.39, 21], [.45, 28], [.54, 40], [.62, 57], [.69, 80], [.77, 130], [.84, 190], [.92, 260], [.99, 350]]);
  async function changePart(to) {
    if (to === S.part || to < 0 || to >= PART.length) return;
    const e = el(), Lr = L(), from = S.part;
    S.part = to; S.markCards();
    await wait(.13);
    S.applyShotFrame(S.shotFrame === 1 ? 2 : 1);
    const ns = e.shots[to], os = e.shots[from], half = Math.hypot(Lr.vw, Lr.vh) / 2;
    ns.style.zIndex = 2; os.style.zIndex = 1; ns.style.clipPath = 'circle(0px at 50% 50%)'; ns.style.visibility = 'visible';
    await tween(.99, (_, t) => ns.style.clipPath = `circle(${R_PART(t * .99) / 316 * half}px at 50% 50%)`, E.lin, .23);
    ns.style.clipPath = ''; os.style.visibility = 'hidden'; ns.style.zIndex = os.style.zIndex = '';
  }

  /* ---------- → 3 · cotización (barrido claro) ---------- */
  function renderSummary() {
    const v = VEH[S.veh], s = SVC[S.svc], p = PART[S.part];
    $('#sVeh').textContent = `${v.name} · ${v.sub}`;
    $('#sVehIco').innerHTML = window.SEFT_VEH.iconSVG(v);
    $('#sSvc').textContent = s.name + ' — ' + s.sub;
    $('#sIncl').innerHTML = s.incl.map(t => `<li>${t}</li>`).join('');
    $('#sPart').textContent = `${p.name} · ${p.sub}`;
    $('#sPartSw').innerHTML = `<span style="background:${p.c[0]}"></span><span style="background:${p.c[1]}"></span>`;
    el().tops.forEach((t, i) => t.style.opacity = i === S.veh ? 1 : 0);
    const msg = `Hola SEFTING, quiero cotizar un servicio.\n• Vehículo: ${v.name} (${v.sub})\n• Servicio: ${s.name} — ${s.sub}\n• Repuestos: ${p.name} (${p.sub})`;
    $('#wa').href = $('#wa2').href = `https://wa.me/${S.WHATSAPP}?text=${encodeURIComponent(msg)}`;
    S.layoutSummary();
  }
  async function toQuote() {
    const e = el(), sm = L().sum, fxs = $$('#light .fx');
    renderSummary(); e.light.scrollTop = 0;
    fxs.forEach(f => f.style.opacity = 0);
    slidePill(3, .05);
    e.topbox.style.translate = `${-sm.slide}px 0`;
    tween(1.8, v => e.topbox.style.translate = `${-sm.slide * (1 - v)}px 0`, E.outCubic);
    fxs.forEach(f => tween(.3, v => f.style.opacity = v, E.lin, .45));
    await tween(1.4, v => e.light.style.clipPath = `inset(0 0 0 ${100 * (1 - v)}%)`, E.wipe);
    await wait(.4);
  }
  async function fromQuote(to) {
    const e = el(), sm = L().sum, mov = [e.world, e.ticker, e.hint, e.intro, e.svcCards, e.interior, e.partCards];
    if (to === 2) S.renderShots();
    setDark(to); slidePill(to);
    mov.forEach(m => m.style.translate = `${sm.slide}px 0`);
    tween(1.8, v => mov.forEach(m => m.style.translate = `${sm.slide * (1 - v)}px 0`), E.outCubic);
    await tween(1.4, v => e.light.style.clipPath = `inset(0 ${100 * v}% 0 0)`, E.wipe);
    e.light.style.clipPath = 'inset(0 0 0 100%)';
    if (to >= 1) landingSpin();
  }

  /* ---------- navegación entre pasos ---------- */
  async function goStep(to) {
    to = clamp(to, 0, 3);
    if (to === S.step) return;
    if (to === 3) { await toQuote(); S.step = 3; return; }
    if (S.step === 3) { await fromQuote(to); S.step = to; return; }
    while (S.step !== to) {
      if (S.step === 0) { await toService(); S.step = 1; }
      else if (S.step === 1) { if (to > 1) { await toParts(); S.step = 2; } else { await toVehicle(); S.step = 0; } }
      else if (S.step === 2) { await backToService(); S.step = 1; }
    }
  }

  /* ---------- cola: uno en curso, el más nuevo espera (un nivel) ---------- */
  let busy = false, pending = null;
  function request(r) { if (busy) { pending = r; return; } run(r); }
  async function run(r) {
    busy = true;
    try {
      if (r.t === 'step') await goStep(r.v);
      else if (r.t === 'veh' && S.step === 0) await changeVeh(r.v);
      else if (r.t === 'svc' && S.step === 1) await changeSvc(r.v);
      else if (r.t === 'part' && S.step === 2) await changePart(r.v);
      else if (r.t === 'opt') { const cur = [S.veh, S.svc, S.part][S.step], to = clamp(cur + r.v, 0, N() - 1); if (S.step < 3 && to !== cur) await [changeVeh, changeSvc, changePart][S.step](to); }
    } catch (err) { console.error(err); }
    busy = false;
    if (pending) { const p = pending; pending = null; run(p); }
  }

  Object.assign(S, { request, setDark, renderSummary, landingSpin, isBusy: () => busy });
})();
