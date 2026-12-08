/* SEFTING — dibujos SVG de vehículos, íconos de servicio y escenas técnicas.
   Todos los vehículos comparten viewBox 0 0 1000 400, suelo en y=360, morro a la derecha.
   hubs: [trasera, delantera]  R: radio de llanta. */
(function () {
  const VEH = [
    { key: 'auto', mirror: [690, 204], name: 'Auto', sub: 'Sedán · Hatchback', paint: '#a3191c', paint2: '#5a0c0e', stage: '#170708',
      hubs: [[232, 298], [760, 298]], R: 62,
      body: 'M80,310 C76,262 86,232 120,222 L215,206 C265,170 320,140 395,128 L560,124 C625,128 670,160 720,196 L860,214 C905,222 930,240 935,268 L938,310 L836,310 A76,76 0 0 0 684,310 L308,310 A76,76 0 0 0 156,310 Z',
      glass: 'M236,204 C282,168 332,146 402,138 L552,135 C602,139 640,162 680,198 Z',
      pillar: 'M470,136 L476,202', doors: 'M476,202 L476,300 M650,210 L660,300', belt: 'M120,224 L880,216',
      head: 'M905,226 L934,252', tail: 'M84,240 L118,226' },
    { key: 'suv', mirror: [686, 188], name: 'SUV', sub: '4x2 · 4x4', paint: '#3c3d42', paint2: '#141518', stage: '#0f1013',
      hubs: [[232, 290], [772, 290]], R: 70,
      body: 'M80,310 L76,168 C76,120 94,98 132,96 L582,92 C632,94 670,130 714,182 L878,206 C915,214 936,238 938,266 L940,310 L852,310 A82,82 0 0 0 692,310 L312,310 A82,82 0 0 0 152,310 Z',
      glass: 'M142,180 L152,114 L574,108 C614,112 646,142 670,182 Z',
      pillar: 'M330,111 L332,180 M500,109 L502,180', doors: 'M502,180 L502,296 M682,192 L686,296', belt: 'M98,188 L890,208', rails: 'M170,90 L540,86',
      head: 'M905,222 L936,250', tail: 'M74,200 L74,240' },
    { key: 'pickup', mirror: [684, 196], name: 'Camioneta', sub: 'Pick-up · Doble cabina', paint: '#d8d1c6', paint2: '#8d857a', stage: '#24201b',
      hubs: [[226, 290], [776, 290]], R: 70,
      body: 'M60,310 L60,198 L424,198 L432,130 C434,118 442,112 454,112 L604,112 C640,114 668,150 704,192 L880,212 C915,218 935,240 938,268 L940,310 L856,310 A82,82 0 0 0 696,310 L306,310 A82,82 0 0 0 146,310 Z',
      glass: 'M452,192 L460,128 L598,126 C628,130 652,160 674,192 Z',
      pillar: 'M560,127 L562,192', doors: 'M562,192 L562,296 M690,200 L692,296 M432,198 L432,300', belt: 'M60,212 L424,212',
      head: 'M905,224 L936,252', tail: 'M62,214 L62,250' },
    { key: 'van', mirror: [702, 180], name: 'Van', sub: 'Minivan · Combi', paint: '#9aa0a6', paint2: '#4a4f55', stage: '#13161a',
      hubs: [[210, 298], [792, 298]], R: 62,
      body: 'M60,310 L60,120 C60,95 80,82 110,82 L690,82 C740,84 770,120 800,170 L880,200 C915,208 935,235 938,265 L940,310 L868,310 A76,76 0 0 0 716,310 L286,310 A76,76 0 0 0 134,310 Z',
      glass: 'M120,104 L640,104 L640,168 L120,168 Z M702,100 C736,110 760,140 784,176 L702,176 Z',
      pillar: 'M250,104 L250,168 M390,104 L390,168 M520,104 L520,168', doors: 'M660,96 L660,300 M440,176 L440,300', belt: 'M60,184 L800,184',
      head: 'M906,212 L936,246', tail: 'M62,180 L62,236' },
    { key: 'truck', mirror: [908, 176], name: 'Camión', sub: 'Liviano · Carga', paint: '#d2561f', paint2: '#6e2408', stage: '#1b0c06',
      hubs: [[250, 288], [800, 288]], R: 72,
      body: 'M610,310 L610,92 C610,80 620,72 634,72 L840,72 C880,72 905,110 920,160 L945,250 L945,310 L884,310 A84,84 0 0 0 716,310 Z',
      box: 'M40,80 L596,80 L596,286 L40,286 Z',
      glass: 'M760,92 L845,92 C870,95 888,130 900,172 L760,172 Z',
      pillar: '', doors: 'M750,84 L750,300', belt: 'M40,286 L620,286',
      head: 'M920,232 L944,256', tail: 'M42,250 L42,284' },
  ];

  /* rueda: neumático + disco + rin giratorio (.rim) + caliper estático */
  function wheel(cx, cy, R, id) {
    const r = R * 0.64, sp = [];
    for (let i = 0; i < 5; i++) {
      const a = i * 72;
      sp.push(`<path d="M${-r * 0.16},${-r * 0.22} L${-r * 0.1},${-r * 0.96} L${r * 0.1},${-r * 0.96} L${r * 0.16},${-r * 0.22} Z" transform="rotate(${a})" fill="url(#sp${id})"/>`);
    }
    return `<g transform="translate(${cx},${cy})">
      <circle r="${R}" fill="#0b0b0c"/><circle r="${R - 3}" fill="none" stroke="#202023" stroke-width="2"/>
      <circle r="${R * 0.86}" fill="none" stroke="#151517" stroke-width="${R * 0.1}"/>
      <circle r="${r * 0.98}" fill="#1c1c1f"/>
      <circle r="${r * 0.82}" fill="none" stroke="#2c2c30" stroke-width="${r * 0.12}"/>
      <path d="M${-r * 0.2},${-r * 0.78} A${r * 0.8},${r * 0.8} 0 0 1 ${r * 0.72},${-r * 0.34}" stroke="#b3241c" stroke-width="${r * 0.3}" fill="none" stroke-linecap="round" class="cal"/>
      <g class="rim">${sp.join('')}<circle r="${r}" fill="none" stroke="#8d8f95" stroke-width="${r * 0.08}"/>
        <circle r="${r * 0.24}" fill="#55575c"/><circle r="${r * 0.1}" fill="#1a1a1c"/>
        <circle r="${r * 0.04}" cx="${r * 0.16}" fill="#9a9ca1"/></g>
      <circle class="mblur" r="${r * 1.02}" fill="url(#mb${id})" opacity="0"/>
    </g>`;
  }

  function sideSVG(v) {
    const id = v.key;
    const [[xr, yr], [xf, yf]] = v.hubs;
    return `<svg viewBox="0 0 1000 400" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${v.paint}" stop-opacity=".95"/><stop offset=".45" stop-color="${v.paint}"/>
          <stop offset="1" stop-color="${v.paint2}"/></linearGradient>
        <linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#3a3f47"/><stop offset=".5" stop-color="#121418"/><stop offset="1" stop-color="#050607"/></linearGradient>
        <linearGradient id="sp${id}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#5c5e63"/><stop offset=".5" stop-color="#a5a7ac"/><stop offset="1" stop-color="#4a4c50"/></linearGradient>
        <linearGradient id="hl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/>
          <stop offset=".5" stop-color="#fff" stop-opacity=".13"/><stop offset=".56" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <radialGradient id="mb${id}"><stop offset="0" stop-color="#4b4c50"/><stop offset=".3" stop-color="#6d6f74" stop-opacity=".95"/>
          <stop offset=".8" stop-color="#7d7f84" stop-opacity=".9"/><stop offset=".93" stop-color="#9a9ca1"/><stop offset="1" stop-color="#2a2a2d"/></radialGradient>
        <radialGradient id="sh${id}"><stop offset="0" stop-color="#000" stop-opacity=".9"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="505" cy="362" rx="470" ry="16" fill="url(#sh${id})"/>
      ${v.box ? `<path d="${v.box}" fill="url(#b${id})" stroke="rgba(255,255,255,.14)" stroke-width="1.5"/>
        <path d="M60,98 L576,98 M60,268 L576,268" stroke="rgba(0,0,0,.25)" stroke-width="3"/>
        <path d="M40,286 L640,286 L640,304 L40,304 Z" fill="#141416"/>` : ''}
      <path d="${v.body}" fill="url(#b${id})" stroke="rgba(255,255,255,.14)" stroke-width="1.5"/>
      <path d="${v.body}" fill="url(#hl${id})"/>
      <path d="${v.glass}" fill="url(#g${id})"/>
      ${v.rails ? `<path d="${v.rails}" stroke="#1d1e21" stroke-width="6" stroke-linecap="round"/>` : ''}
      <path d="${v.pillar}" stroke="${v.paint2}" stroke-width="10"/>
      <path d="${v.doors}" stroke="rgba(0,0,0,.35)" stroke-width="2" fill="none"/>
      <path d="${v.belt}" stroke="rgba(255,255,255,.16)" stroke-width="2"/>
      <path d="${v.head}" stroke="#ffd9a6" stroke-width="7" stroke-linecap="round"/>
      <path d="${v.tail}" stroke="#ff2a1a" stroke-width="7" stroke-linecap="round"/>
      ${[[xr, yr], [xf, yf]].map(([x, y]) => { const a = v.R + 13; return `<path d="M${x - a},${y + 12} A${a},${a} 0 0 1 ${x + a},${y + 12}" stroke="rgba(0,0,0,.55)" stroke-width="9" fill="none"/>`; }).join('')}
      <path d="M${v.mirror[0]},${v.mirror[1]} l20,-5 l5,13 l-23,3 Z" fill="${v.paint2}" stroke="rgba(255,255,255,.12)"/>
      ${wheel(xr, yr, v.R, id)}${wheel(xf, yf, v.R, id)}
    </svg>`;
  }

  /* vista superior, morro a la derecha. Proporciones de cada tramo sobre el largo L. */
  const TOP = {
    auto:   { a: 110, b: 890, W: .40, rx: .34, hood: .27, ws: .13, roof: .30, rg: .11 },
    suv:    { a: 100, b: 900, W: .42, rx: .26, hood: .22, ws: .12, roof: .46, rg: .07 },
    pickup: { a: 80,  b: 920, W: .38, rx: .22, hood: .21, ws: .11, roof: .20, rg: .035, bed: true },
    van:    { a: 90,  b: 910, W: .40, rx: .16, hood: .09, ws: .14, roof: .70, rg: .03 },
    truck:  { a: 60,  b: 940, W: .40, rx: .10, cab: .22, ws: .07 },
  };
  function topSVG(v) {
    const id = 't' + v.key, T = TOP[v.key], a = T.a, b = T.b, L = b - a, W = T.W * L, y0 = 200 - W / 2, y1 = 200 + W / 2;
    const hx = v.hubs.map(h => h[0]);
    const tire = x => `<rect x="${x - 46}" y="${y0 - 10}" width="92" height="26" rx="9" fill="#18181a"/><rect x="${x - 46}" y="${y1 - 16}" width="92" height="26" rx="9" fill="#18181a"/>`;
    const glassF = (x0, x1, inset) => `<path d="M${x0},${y0 + inset} C${x1 - 10},${y0 + inset + 6} ${x1},${y0 + inset + 18} ${x1 + 6},${y0 + inset + 34} L${x1 + 6},${y1 - inset - 34} C${x1},${y1 - inset - 18} ${x1 - 10},${y1 - inset - 6} ${x0},${y1 - inset} Z" fill="url(#g${id})"/>`;
    const glassR = (x0, x1, inset) => `<path d="M${x1},${y0 + inset} C${x0 + 10},${y0 + inset + 6} ${x0},${y0 + inset + 18} ${x0 - 4},${y0 + inset + 30} L${x0 - 4},${y1 - inset - 30} C${x0},${y1 - inset - 18} ${x0 + 10},${y1 - inset - 6} ${x1},${y1 - inset} Z" fill="url(#g${id})"/>`;
    const mirror = x => `<ellipse cx="${x}" cy="${y0 - 6}" rx="14" ry="9" fill="${v.paint2}"/><ellipse cx="${x}" cy="${y1 + 6}" rx="14" ry="9" fill="${v.paint2}"/>`;
    let body = '';
    if (v.key === 'truck') {
      const cx0 = b - T.cab * L, Wb = W * 1.12, by0 = 200 - Wb / 2;
      body = `${mirror(b - 70)}
        <rect x="${a}" y="${by0}" width="${cx0 - a - 14}" height="${Wb}" rx="8" fill="url(#b${id})"/>
        <path d="M${a + 30},${by0 + 24} H${cx0 - 44} M${a + 30},${by0 + Wb - 24} H${cx0 - 44}" stroke="rgba(0,0,0,.18)" stroke-width="3"/>
        <rect x="${cx0}" y="${y0}" width="${b - cx0}" height="${W}" rx="${T.rx * W}" fill="url(#b${id})"/>
        ${glassF(b - T.ws * L - 40, b - 40, 20)}
        <rect x="${cx0 + 20}" y="${y0 + 24}" width="${b - cx0 - T.ws * L - 80}" height="${W - 48}" rx="10" fill="rgba(255,255,255,.08)"/>`;
    } else {
      const xh = b - T.hood * L, xw = xh - T.ws * L, xr = xw - T.roof * L, xg = xr - T.rg * L;
      body = `${mirror(xh - 8)}
        <rect x="${a}" y="${y0}" width="${L}" height="${W}" rx="${T.rx * W}" fill="url(#b${id})"/>
        <path d="M${xh + 30},${y0 + 40} C${xh + 120},${y0 + 46} ${b - 60},${y0 + 60} ${b - 30},${y0 + 78} M${xh + 30},${y1 - 40} C${xh + 120},${y1 - 46} ${b - 60},${y1 - 60} ${b - 30},${y1 - 78}" stroke="rgba(0,0,0,.14)" stroke-width="3" fill="none"/>
        ${glassF(xw, xh, 18)}
        <rect x="${xr}" y="${y0 + 20}" width="${xw - xr + 4}" height="${W - 40}" rx="18" fill="rgba(255,255,255,.10)"/>
        <rect x="${xr + 10}" y="${y0 + 26}" width="${xw - xr - 16}" height="${W - 52}" rx="14" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="2"/>
        ${glassR(xg, xr, 22)}
        ${T.bed ? `<rect x="${a + 16}" y="${y0 + 18}" width="${xg - a - 30}" height="${W - 36}" rx="6" fill="#26231f"/>
          <path d="M${a + 40},${y0 + 40} H${xg - 40} M${a + 40},${y0 + 70} H${xg - 40} M${a + 40},${y1 - 70} H${xg - 40} M${a + 40},${y1 - 40} H${xg - 40}" stroke="rgba(255,255,255,.06)" stroke-width="3"/>` : ''}
        <path d="M${b - 6},${y0 + 30} V${y0 + 70} M${b - 6},${y1 - 30} V${y1 - 70}" stroke="#ffe0b8" stroke-width="6" stroke-linecap="round"/>
        <path d="M${a + 4},${y0 + 28} V${y0 + 60} M${a + 4},${y1 - 28} V${y1 - 60}" stroke="#d1261b" stroke-width="6" stroke-linecap="round"/>`;
    }
    return `<svg viewBox="0 0 1000 400" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${v.paint2}"/><stop offset=".22" stop-color="${v.paint}"/><stop offset=".5" stop-color="${v.paint}" stop-opacity=".92"/><stop offset=".78" stop-color="${v.paint}"/><stop offset="1" stop-color="${v.paint2}"/></linearGradient>
        <linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#15181c"/><stop offset="1" stop-color="#3d434c"/></linearGradient>
        <filter id="f${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="16"/></filter></defs>
      <rect x="${a + 14}" y="${y0 + 16}" width="${L}" height="${W}" rx="40" fill="#000" opacity=".2" filter="url(#f${id})"/>
      ${tire(hx[0])}${tire(hx[1])}
      ${body}
    </svg>`;
  }

  /* ícono de tipo de vehículo (para el ticker y la ficha) */
  function iconSVG(v) {
    const p = { auto: 'M3,17 L4,12 L11,11 L17,6 L30,6 L36,11 L43,12 L44,17 Z', suv: 'M3,17 L3,8 L6,5 L31,5 L37,10 L44,12 L44,17 Z',
      pickup: 'M2,17 L2,11 L22,11 L23,5 L33,5 L37,10 L44,12 L44,17 Z', van: 'M3,17 L3,5 L34,5 L39,10 L44,12 L44,17 Z',
      truck: 'M2,16 L2,3 L30,3 L30,16 Z M32,16 L32,5 L39,5 L44,11 L44,16 Z' }[v.key];
    return `<svg viewBox="0 0 47 24"><path d="${p}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="12" cy="18" r="3.2" fill="#0b0b0c" stroke="currentColor" stroke-width="1.3"/><circle cx="36" cy="18" r="3.2" fill="#0b0b0c" stroke="currentColor" stroke-width="1.3"/></svg>`;
  }

  window.SEFT_VEH = { VEH, sideSVG, topSVG, iconSVG };
})();
