/* SEFTING — ficha de cotización en imagen (PNG 1080×1350, formato vertical de WhatsApp).
   window.SEFT_FICHA(d) → Promise<Blob>
   d = { placa, marca, modelo, anio, km, carroceria, color: {n, c} | null,
         servicios: [{ nombre, extra }], nota, nombre,
         img: dataURL del auto 3D | null,
         perfil: { lower, cabin, roof, hubs, R } (siluetas SVG, respaldo si no hay 3D) | null } */
(function () {
  const C = window.SEFTING, W = 1080, H = 1350, RED = '#d7261e', INK = '#141518', MUTED = '#5b5e66';
  const font = (w, px, cond) => `${w} ${px}px ${cond ? '"Barlow Condensed"' : 'Barlow'}, Arial, sans-serif`;
  const loadImg = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  const fontsReady = () => Promise.race([
    Promise.all(['700 60px "Barlow Condensed"', '600 30px "Barlow Condensed"', '400 26px Barlow', '500 26px Barlow', '600 26px Barlow'].map(f => document.fonts.load(f))),
    new Promise(r => setTimeout(r, 2500)),
  ]).catch(() => {});

  function fit(x, text, maxW) {             /* recorta con "…" si no entra */
    if (x.measureText(text).width <= maxW) return text;
    while (text.length > 1 && x.measureText(text + '…').width > maxW) text = text.slice(0, -1);
    return text.trimEnd() + '…';
  }
  function wrap(x, text, maxW, maxLines) {
    const words = text.split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (x.measureText(t).width <= maxW) cur = t; else { if (cur) lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = fit(x, lines[maxLines - 1] + '…', maxW); }
    return lines;
  }
  function spacing(x, px) { if ('letterSpacing' in x) x.letterSpacing = px + 'px'; }

  /* logo: las mismas formas del símbolo #logo-mark de la página */
  function logo(x, X, Y, size) {
    x.save(); x.translate(X, Y); x.scale(size / 48, size / 48);
    document.querySelectorAll('#logo-mark path').forEach(p => {
      const path = new Path2D(p.getAttribute('d')), fill = p.getAttribute('fill'), st = p.getAttribute('stroke');
      if (fill && fill !== 'none') { x.fillStyle = fill; x.fill(path); }
      if (st) {
        x.globalAlpha = +(p.getAttribute('stroke-opacity') || 1); x.strokeStyle = st;
        x.lineWidth = +(p.getAttribute('stroke-width') || 1); x.lineCap = p.getAttribute('stroke-linecap') || 'butt';
        x.stroke(path); x.globalAlpha = 1;
      }
    });
    x.restore();
  }
  function plate(x, X, Y, w, h, text) {
    const k = w / 512;
    x.save(); x.translate(X, Y); x.scale(k, k);
    x.fillStyle = '#f7f7f4'; x.beginPath(); x.roundRect(4, 4, 504, 248, 22); x.fill();
    x.lineWidth = 8; x.strokeStyle = '#1b1b1b'; x.stroke();
    x.fillStyle = '#2f6fc0'; x.beginPath(); x.roundRect(14, 14, 484, 50, [14, 14, 0, 0]); x.fill();
    x.fillStyle = '#fff'; x.font = font(700, 38, true); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('P E R Ú', 256, 41);
    x.fillStyle = '#151515'; x.font = font(700, 150, true); x.fillText(text || '—', 256, 162, 462);
    x.restore();
  }
  /* bounding box de lo que no es transparente (para que el auto llene el recuadro) */
  function opaqueBox(img) {
    const s = 0.25, cw = Math.max(1, img.width * s | 0), ch = Math.max(1, img.height * s | 0);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, cw, ch);
    const d = x.getImageData(0, 0, cw, ch).data;
    let x0 = cw, y0 = ch, x1 = -1, y1 = -1;
    for (let y = 0; y < ch; y++) for (let i = 0; i < cw; i++) if (d[(y * cw + i) * 4 + 3] > 40) {
      if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) return [0, 0, img.width, img.height];
    return [x0 / s, y0 / s, (x1 - x0 + 1) / s, (y1 - y0 + 1) / s];
  }
  /* silueta 2D si el navegador no pudo mostrar el 3D */
  function silhouette(x, p, color, X, Y, w, h) {
    const k = Math.min(w / 920, h / 300);
    x.save(); x.translate(X + (w - 920 * k) / 2 - 40 * k, Y + (h - 300 * k) / 2 - 70 * k); x.scale(k, k);
    x.fillStyle = '#0b0c0e'; x.fill(new Path2D(p.cabin));
    x.fillStyle = color; x.fill(new Path2D(p.lower)); x.fill(new Path2D(p.roof));
    for (const [cx, cy] of p.hubs) {
      x.fillStyle = '#111'; x.beginPath(); x.arc(cx, cy, p.R, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#9a9da3'; x.beginPath(); x.arc(cx, cy, p.R * 0.6, 0, Math.PI * 2); x.fill();
    }
    x.restore();
  }

  window.SEFT_FICHA = async function (d) {
    await fontsReady();
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);

    /* ---- cabecera ---- */
    x.fillStyle = INK; x.fillRect(0, 0, W, 150);
    x.fillStyle = RED; x.fillRect(0, 150, W, 6);
    logo(x, 56, 33, 84);
    x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    x.fillStyle = '#fff'; x.font = font(700, 62, true); spacing(x, 2); x.fillText('SEFTING', 158, 88);
    x.fillStyle = '#a9acb3'; x.font = font(600, 21, false); spacing(x, 3); x.fillText('TALLER AUTOMOTRIZ · EL TAMBO, HUANCAYO', 160, 120);
    x.textAlign = 'right';
    x.fillStyle = RED; x.font = font(700, 32, true); spacing(x, 3); x.fillText('SOLICITUD DE COTIZACIÓN', W - 56, 76);
    x.fillStyle = '#a9acb3'; x.font = font(500, 22, false); spacing(x, 0);
    x.fillText(new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }), W - 56, 112);

    /* ---- el auto ---- */
    const AY = 156, AH = 480;
    const g = x.createRadialGradient(W / 2, AY + AH * 0.42, 40, W / 2, AY + AH * 0.5, W * 0.62);
    g.addColorStop(0, '#3a3d44'); g.addColorStop(0.55, '#1d1f23'); g.addColorStop(1, '#0d0e10');
    x.fillStyle = g; x.fillRect(0, AY, W, AH);
    const carColor = d.color ? d.color.c : '#9a0f14';
    let drawn = false;
    if (d.img) {
      try {
        const im = await loadImg(d.img), [sx, sy, sw, sh] = opaqueBox(im);
        const bw = W - 120, bh = AH - 70, k = Math.min(bw / sw, bh / sh);
        const dw = sw * k, dh = sh * k;
        x.drawImage(im, sx, sy, sw, sh, (W - dw) / 2, AY + 30 + (bh - dh) / 2 + 8, dw, dh);
        drawn = true;
      } catch (e) { /* sigue con la silueta */ }
    }
    if (!drawn && d.perfil) silhouette(x, d.perfil, carColor, 80, AY + 50, W - 160, AH - 100);
    x.textAlign = 'right'; x.fillStyle = 'rgba(255,255,255,.45)'; x.font = font(500, 18, false);
    x.fillText('Imagen referencial del tipo de auto', W - 28, AY + AH - 20);

    /* ---- datos del auto ---- */
    const IY = 668;
    plate(x, 56, IY, 264, 132, d.placa);
    const TX = 356, TW = W - TX - 56;
    x.textAlign = 'left'; x.fillStyle = INK; x.font = font(700, 58, true); spacing(x, 1);
    x.fillText(fit(x, ([d.marca, d.modelo].filter(Boolean).join(' ') || d.carroceria || 'Mi auto').toUpperCase(), TW), TX, IY + 50);
    spacing(x, 0);
    x.fillStyle = MUTED; x.font = font(500, 28, false);
    const meta = [d.anio, d.carroceria, d.km].filter(Boolean).join('  ·  ');
    if (meta) x.fillText(fit(x, meta, TW), TX, IY + 92);
    if (d.color) {
      const cy = IY + (meta ? 126 : 92) - 9;
      x.beginPath(); x.arc(TX + 13, cy, 13, 0, Math.PI * 2); x.fillStyle = d.color.c; x.fill();
      x.lineWidth = 2; x.strokeStyle = 'rgba(0,0,0,.25)'; x.stroke();
      x.fillStyle = MUTED; x.fillText('Color ' + d.color.n.toLowerCase(), TX + 38, cy + 9);
    }

    /* ---- servicios ---- */
    x.fillStyle = '#e4e4e0'; x.fillRect(56, 832, W - 112, 2);
    x.fillStyle = RED; x.font = font(700, 26, true); spacing(x, 3); x.fillText('SERVICIOS A COTIZAR', 56, 880);
    spacing(x, 0); x.textAlign = 'right'; x.fillStyle = MUTED; x.font = font(500, 22, false);
    x.fillText(`${d.servicios.length} servicio${d.servicios.length > 1 ? 's' : ''}`, W - 56, 880);
    x.textAlign = 'left';
    const n = d.servicios.length, cols = n > 4 ? 2 : 1, rows = Math.ceil(n / cols), RH = 50, LY = 900;
    const colW = (W - 112 - (cols - 1) * 40) / cols;
    d.servicios.forEach((s, i) => {
      const c = Math.floor(i / rows), r = i % rows, X = 56 + c * (colW + 40), Y = LY + r * RH;
      x.fillStyle = RED; x.beginPath(); x.arc(X + 14, Y + 26, 14, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#fff'; x.lineWidth = 3.2; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(X + 7.5, Y + 26.5); x.lineTo(X + 12, Y + 31); x.lineTo(X + 21, Y + 21); x.stroke();
      x.fillStyle = INK; x.font = font(600, 28, false);
      const name = fit(x, s.nombre, colW - 44); x.fillText(name, X + 40, Y + 36);
      if (s.extra && cols === 1) {
        const nw = x.measureText(name).width; x.fillStyle = MUTED; x.font = font(500, 22, false);
        const room = colW - 44 - nw - 10;
        if (room > 60) x.fillText(fit(x, '· ' + s.extra, room), X + 40 + nw + 10, Y + 35);
      }
    });

    /* ---- nota y nombre (lo que entre antes del pie) ---- */
    let y = LY + rows * RH + 34;
    const lim = 1240, lh = 32;
    const extras = d.servicios.filter(s => s.extra).map(s => s.extra[0].toUpperCase() + s.extra.slice(1));
    if (cols > 1 && extras.length) {   /* con 2 columnas no entran al lado: van en su propia línea */
      x.font = font(600, 24, false); x.fillStyle = INK;
      x.fillText(fit(x, extras.join('   ·   '), W - 112), 56, y); y += lh + 8;
    }
    if (d.nombre && y <= lim) { x.fillStyle = INK; x.font = font(600, 24, false); x.fillText(fit(x, 'Cliente: ' + d.nombre, W - 112), 56, y); y += lh; }
    if (d.nota && y <= lim) {
      x.font = font(400, 24, false); x.fillStyle = MUTED;
      const lines = wrap(x, 'Lo que noto: ' + d.nota, W - 112, Math.max(1, Math.min(3, Math.floor((lim - y) / lh) + 1)));
      lines.forEach(l => { x.fillText(l, 56, y); y += lh; });
    }

    /* ---- pie ---- */
    x.fillStyle = RED; x.fillRect(0, 1262, W, H - 1262);
    x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = font(600, 25, false);
    x.fillText(C.direccion || 'El Tambo, Huancayo', 56, 1301);
    const wa = C.whatsapp ? '+' + C.whatsapp.replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4') : '';
    const contacto = [wa && 'WhatsApp ' + wa, C.telefono && 'Tel. ' + C.telefono].filter(Boolean).join('   ·   ');
    x.font = font(500, 21, false); x.globalAlpha = 0.9;
    x.fillText(contacto || 'Cotización enviada desde nuestro cotizador 3D', 56, 1333);
    x.textAlign = 'right'; x.fillText(C.ruc ? 'RUC ' + C.ruc : '', W - 56, 1333);
    x.globalAlpha = 1;

    return new Promise((ok, ko) => cv.toBlob(b => b ? ok(b) : ko(new Error('toBlob')), 'image/png'));
  };
})();
