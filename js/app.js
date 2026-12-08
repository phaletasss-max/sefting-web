/* SEFTING — estado, construcción del DOM, layout y cámara. Las transiciones están en flow.js. */
(function () {
  const { VEH, sideSVG, topSVG, iconSVG } = window.SEFT_VEH;
  const { SVC, PART, icon, fx } = window.SEFT_SVC;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* ⚠ número de WhatsApp de SEFTING (formato 51XXXXXXXXX). Vacío → WhatsApp pide elegir el contacto. */
  const WHATSAPP = '';

  const S = window.SEFT = {
    VEH, SVC, PART, WHATSAPP, $, $$,
    step: 0, veh: 0, svc: 0, part: 0,
    tickerPos: 0, zoom: 0, push: 0, shotFrame: 0,
    L: {}, el: {},
  };

  /* ---------- construcción ---------- */
  function build() {
    const el = S.el;
    el.app = $('#app'); el.dark = $('#dark'); el.light = $('#light'); el.world = $('#world');
    el.layers = $('#layers'); el.focus = $('#focus'); el.ticker = $('#ticker'); el.track = $('#track');
    el.hint = $('#hint'); el.intro = $('#intro'); el.arrow = $('#arrow'); el.svcCards = $('#svcCards'); el.interior = $('#interior');
    el.frame = $('#frame'); el.partCards = $('#partCards'); el.topbox = $('#topbox'); el.specs = $('#specs');

    el.layers.innerHTML = VEH.map((v, i) =>
      `<div class="layer${i === 0 ? ' on' : ''}" style="background:${v.stage}"><div class="carbox">${sideSVG(v)}</div></div>`).join('');
    el.layerEls = [...el.layers.children];
    el.rims = el.layerEls.map(l => [...l.querySelectorAll('.rim')]);
    el.blurs = el.layerEls.map(l => [...l.querySelectorAll('.mblur')]);

    el.track.innerHTML = VEH.map((v, i) =>
      `<button class="tk${i < VEH.length - 1 ? ' sep' : ''}" data-i="${i}"><span class="n">0${i + 1}</span><span class="nm">${v.name}</span><span class="ico">${iconSVG(v)}</span></button>`).join('');
    el.tks = [...el.track.children];

    el.svcCards.innerHTML = SVC.map((s, i) =>
      `<button class="wc" data-i="${i}"><span><span class="t"><i>0${i + 1}</i>${s.name}</span><span class="s">${s.sub}</span></span><span class="th">${icon(i, 2)}</span></button>`).join('');
    el.wcs = [...el.svcCards.children];

    el.partCards.innerHTML = PART.map((p, i) =>
      `<button class="mc" data-i="${i}"><span class="t"><i>0${i + 1}</i>${p.name}<br>${p.sub}</span><span class="strip"><span style="background:${p.c[0]}"></span><span style="background:${p.c[1]}"></span></span></button>`).join('');
    el.mcs = [...el.partCards.children];

    el.topbox.innerHTML = VEH.map((v, i) => `<div class="top" style="position:absolute;inset:0;opacity:${i ? 0 : 1}">${topSVG(v)}</div>`).join('');
    el.tops = [...el.topbox.children];

    renderFocus(); renderShots(); markCards();
  }

  /* capas de rayos X del vehículo actual (una por servicio) */
  function renderFocus() {
    const v = VEH[S.veh];
    S.el.focus.innerHTML = SVC.map((_, i) => `<div class="fx">${fx(v, i)}</div>`).join('');
    S.el.fxs = [...S.el.focus.children];
  }

  /* escenas de repuestos: dibujo técnico del servicio elegido, teñido por tipo de repuesto */
  function renderShots() {
    const s = SVC[S.svc];
    S.el.frame.innerHTML = PART.map((p, i) => `<div class="shot" style="visibility:${i === S.part ? 'visible' : 'hidden'}">
      <div class="pic" style="background:radial-gradient(ellipse 70% 60% at 50% 45%, ${p.c[0]}55, ${p.tint} 60%, #070606)">
        <div class="grid"></div>
        <div class="draw" style="color:${i === 3 ? '#d6cfca' : lighten(p.c[0])}">${icon(S.svc, .55)}</div>
      </div>
      <div class="cap"><b>${s.name}</b><span>${p.name} · ${p.sub}</span></div>
      <ul class="callouts">${s.incl.map(t => `<li>${t}</li>`).join('')}</ul></div>`).join('');
    S.el.shots = [...S.el.frame.children];
    applyShotFrame(S.shotFrame);
  }
  function lighten(hex) {
    const n = parseInt(hex.slice(1), 16), f = c => Math.round(c + (255 - c) * .55);
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }
  const FRAMES = [[1, 50, 50], [1.55, 38, 40], [1.45, 62, 58]];
  function applyShotFrame(f) {
    S.shotFrame = f; const [sc, x, y] = FRAMES[f];
    S.el.shots.forEach(sh => { const p = sh.firstElementChild; p.style.transformOrigin = `${x}% ${y}%`; p.style.transform = `scale(${sc})`; });
  }

  function markCards() {
    S.el.wcs.forEach((c, i) => c.classList.toggle('sel', i === S.svc));
    S.el.mcs.forEach((c, i) => c.classList.toggle('sel', i === S.part));
  }

  /* ---------- layout ---------- */
  function layout() {
    const L = S.L, el = S.el;
    const vw = L.vw = innerWidth, vh = L.vh = innerHeight;
    const mob = L.mob = vw <= 600, tab = L.tab = vw <= 1100;
    const hdr = L.hdr = $('.hdr.dark').getBoundingClientRect().bottom;
    const short = L.short = tab && vh < 500; /* teléfono en horizontal */
    const avail = (short ? .24 : mob ? .36 : tab ? .34 : .42) * vh;
    const carW = Math.min((mob ? .94 : tab ? .8 : .55) * vw, avail * 880 / 310);
    const k = L.k = carW / 880;
    Object.assign(el.intro.style, { top: hdr + (mob ? 22 : tab ? 34 : 50) + 'px', left: (mob ? 16 : tab ? 28 : 52) + 'px' });
    el.intro.style.display = vh >= 600 ? '' : 'none'; /* en pantallas bajas (móvil horizontal) no hay sitio para el titular */
    const introB = vh >= 600 ? el.intro.offsetTop + el.intro.offsetHeight : 0;
    const cy0 = short ? hdr + .3 * (vh - hdr) : mob ? hdr + .38 * (vh - hdr) : tab ? hdr + .43 * (vh - hdr) : .46 * vh;
    const cy = L.cy = Math.max(cy0, introB + 24 + 142 * k);
    L.left = vw / 2 - 505 * k; L.top = cy - 210 * k;
    $$('.carbox').forEach(b => Object.assign(b.style, { left: L.left + 'px', top: L.top + 'px', width: 1000 * k + 'px', height: 400 * k + 'px' }));
    Object.assign(el.focus.style, { left: L.left + 'px', top: L.top + 'px', width: 1000 * k + 'px', height: 400 * k + 'px' });
    L.oy = L.top + 360 * k;

    /* ticker */
    let tt = short ? L.oy + 14 : mob ? L.oy + 60 : tab ? L.oy + 70 : vh * .57 + Math.max(0, L.oy - .57 * vh) + 40;
    tt = Math.min(tt, vh - (short ? 92 : mob ? 110 : 130));
    el.ticker.style.top = tt + 'px';
    L.spacing = mob ? 130 : 242;
    el.tks.forEach((t, i) => t.style.left = i * L.spacing + 'px');
    el.hint.style.top = Math.min(tt + 112, vh - 22) + 'px';

    /* tarjetas de servicio */
    const cs = el.svcCards.style;
    if (!tab) { const h = SVC.length * 96 + (SVC.length - 1) * 12; Object.assign(cs, { right: '40px', left: '', bottom: '', top: Math.max(hdr + 20, .5 * vh - h / 2) + 'px' }); }
    else Object.assign(cs, { left: (mob ? 16 : 28) + 'px', right: (mob ? 16 : 28) + 'px', bottom: (mob ? 18 : 28) + 'px', top: '' });

    layoutSummary(); camera(); ticker();
  }

  function layoutSummary() {
    const L = S.L, el = S.el, { vw, vh, mob, tab } = L;
    const hdrL = $('.hdr.light').getBoundingClientRect().bottom - el.light.getBoundingClientRect().top + el.light.scrollTop;
    let carW, cx, cy;
    if (!tab) { carW = .41 * vw; cx = .305 * vw; cy = .56 * vh; }
    else { carW = mob ? .86 * vw : Math.min(.7 * vw, vh - hdrL); cx = vw / 2; cy = hdrL + (mob ? .2 : .24) * (vh - hdrL) + 10; }
    const w = carW / .86, h = w * .4;
    L.sum = { cx, cy, w, h, slide: (tab ? .16 : .3125) * vw };
    Object.assign(el.topbox.style, { width: w + 'px', height: h + 'px', left: cx - w / 2 + 'px', top: cy - h / 2 + 'px' });
    const ss = el.specs.style;
    if (!tab) {
      const sw = .37 * vw; Object.assign(ss, { width: sw + 'px', left: vw - .038 * vw - sw + 'px', top: '0px' });
      ss.top = Math.max(hdrL + 16, .56 * vh - el.specs.offsetHeight / 2) + 'px';
    } else {
      const sw = Math.min(640, vw - (mob ? 32 : 56));
      Object.assign(ss, { width: sw + 'px', left: (vw - sw) / 2 + 'px', top: cy + h / 2 + 10 + 'px', paddingBottom: '28px' });
    }
  }

  /* ---------- cámara ---------- */
  function hubScreen() {
    const L = S.L, [xf, yf] = VEH[S.veh].hubs[1];
    return [L.left + xf * L.k, L.top + yf * L.k];
  }
  function camera() {
    const L = S.L, [hx] = hubScreen();
    const s = L.s = 1 + 1.23 * S.zoom + S.push;
    const target = (L.tab ? .5 : .36) * L.vw;
    const ox = L.ox = (2.23 * hx - target) / 1.23, oy = L.oy;
    S.el.world.style.transform = `translate(${ox}px,${oy}px) scale(${s}) translate(${-ox}px,${-oy}px)`;
  }
  /* posición en pantalla de un punto del mundo, con la cámara actual */
  function toScreen(x, y) { const L = S.L; return [L.ox + (x - L.ox) * L.s, L.oy + (y - L.oy) * L.s]; }

  function ticker() {
    const L = S.L;
    S.el.track.style.transform = `translateX(${L.vw / 2 - S.tickerPos * L.spacing}px)`;
    S.el.tks.forEach((t, i) => {
      const d = Math.min(1, Math.abs(i - S.tickerPos));
      t.style.opacity = 1 - .62 * d; t.style.transform = `scale(${1 - .14 * d})`;
      t.classList.toggle('c', d < .5);
    });
  }

  /* pill de pestañas (ambos encabezados); pos puede ser fraccionaria */
  function pill(pos) {
    S.pillPos = pos;
    $$('[data-tabs]').forEach(nav => {
      const tabs = nav.querySelectorAll('.tab'), w = tabs[0].offsetWidth, p = nav.querySelector('.pill');
      p.style.width = w + 'px'; p.style.transform = `translateX(${pos * w}px)`;
    });
  }
  function tabsOn(i) { $$('[data-tabs]').forEach(nav => nav.querySelectorAll('.tab').forEach((t, j) => t.classList.toggle('on', j === i))); }

  Object.assign(S, { build, renderFocus, renderShots, applyShotFrame, markCards, layout, layoutSummary, camera, hubScreen, toScreen, ticker, pill, tabsOn, FRAMES });
})();
