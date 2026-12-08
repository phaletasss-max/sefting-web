/* SEFTING — formulario del cotizador: placa, datos del auto (tipo y color), servicios,
   mensaje de WhatsApp e imagen de la cotización (js/ficha.js).
   Funciona solo; el modelo 3D (car3d.js) se conecta por eventos:
     cot:plate (texto) · cot:sel ({ids, last}) · cot:car ({body, color})  →  hacia el 3D
     cot:toggle (id)   · cot:ready3d                                       ←  desde el 3D   */
(function () {
  const C = window.SEFTING, $ = s => document.querySelector(s);
  const HERE = document.currentScript.src;
  const form = $('#cotForm'), sel = new Set(), opts = {};
  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const svcById = Object.fromEntries(C.servicios.map(s => [s.id, s]));
  const bodyName = Object.fromEntries(C.carrocerias);
  const emit = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
  const stale = () => { $('#result').hidden = true; };

  /* opciones */
  $('#fMarca').innerHTML = '<option value="">Elige…</option>' + C.marcas.map(m => `<option>${m}</option>`).join('');
  const y = new Date().getFullYear() + 1;
  $('#fAnio').innerHTML = '<option value="">—</option>' + Array.from({ length: 36 }, (_, i) => `<option>${y - i}</option>`).join('');
  $('#chips').innerHTML = C.servicios.map(s => `<label class="chip" data-id="${s.id}"><input type="checkbox" value="${s.id}">${s.nombre}</label>`).join('');
  $('#bodies').innerHTML = C.carrocerias.map(([k, n]) =>
    `<label class="body-opt"><input type="radio" name="carroceria" value="${k}"${k === 'sedan' ? ' checked' : ''}><svg viewBox="40 70 920 300" aria-hidden="true" data-body="${k}"></svg><span>${n}</span></label>`).join('');
  $('#colors').innerHTML = C.colores.map((c, i) =>
    `<label class="sw" title="${c.n}"><input type="radio" name="color" value="${i}" aria-label="${c.n}"><span style="--c:${c.c}"></span></label>`).join('');

  /* ---------- servicios ---------- */
  function syncSel(last) {
    document.querySelectorAll('#chips input').forEach(i => i.checked = sel.has(i.value));
    $('#svcCount').textContent = sel.size ? `· ${sel.size} elegido${sel.size > 1 ? 's' : ''}` : '';
    if (sel.size) $('#chips').querySelectorAll('.chip').forEach(c => c.classList.remove('bad'));
    renderSub();
    emit('cot:sel', { ids: [...sel], last: last || null });
    stale();
  }
  /* preguntas extra de algunos servicios (tipo de aceite, lugar de recojo) */
  function renderSub() {
    $('#subopts').innerHTML = C.servicios.filter(s => s.opcion && sel.has(s.id)).map(s => {
      const o = s.opcion;
      if (o.tipo === 'texto') return `<label class="f sub">${o.pregunta}<input data-sub="${s.id}" value="${esc(opts[s.id] || '')}" placeholder="${o.placeholder || ''}"></label>`;
      return `<div class="sub"><span>${s.nombre}: ${o.pregunta.toLowerCase()}</span><div class="seg">${o.valores.map(v =>
        `<label><input type="radio" name="sub-${s.id}" data-sub="${s.id}" value="${v}"${opts[s.id] === v ? ' checked' : ''}><span>${v}</span></label>`).join('')}</div></div>`;
    }).join('');
  }
  $('#subopts').addEventListener('input', e => { const id = e.target.dataset.sub; if (id) { opts[id] = e.target.value.trim(); stale(); } });
  $('#subopts').addEventListener('change', e => { const id = e.target.dataset.sub; if (id) opts[id] = e.target.value.trim(); });

  function toggle(id, force) {
    if (!svcById[id]) return;
    const on = force ?? !sel.has(id);
    on ? sel.add(id) : sel.delete(id);
    syncSel(on ? id : null);
  }
  $('#chips').addEventListener('change', e => toggle(e.target.value, e.target.checked));
  window.addEventListener('cot:toggle', e => toggle(e.detail));
  window.addEventListener('sefting:svc', e => toggle(e.detail, true));

  /* ---------- placa: letras/números, guion después del 3er carácter (ABC-123) ---------- */
  const placa = $('#fPlaca');
  function fmtPlaca(v) {
    const s = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    return s.length > 3 ? s.slice(0, 3) + '-' + s.slice(3) : s;
  }
  placa.addEventListener('input', () => {
    const p = placa.selectionStart, before = placa.value.length;
    placa.value = fmtPlaca(placa.value);
    const d = placa.value.length - before; placa.setSelectionRange(p + d, p + d);
    placa.parentElement.classList.remove('bad');
    emit('cot:plate', placa.value);
    stale();
  });
  $('#fKm').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 7); stale(); });
  ['#fAnio', '#fNombre', '#fNota'].forEach(s => $(s).addEventListener('input', stale));

  /* ---------- tipo de auto y color ---------- */
  let body = 'sedan', bodySrc = 'inicial', color = null;   /* bodySrc: inicial · modelo · cliente */
  const emitCar = () => emit('cot:car', { body, color });
  function setBody(k, src) {
    body = k; bodySrc = src;
    const r = $(`#bodies input[value="${k}"]`); if (r) r.checked = true;
    $('#bodyHint').textContent = src === 'modelo' ? `· según el modelo: ${bodyName[k]}` : '';
    emitCar(); stale();
  }
  $('#bodies').addEventListener('change', e => setBody(e.target.value, 'cliente'));
  $('#colors').addEventListener('change', e => {
    color = C.colores[+e.target.value];
    $('#colorName').textContent = '· ' + color.n;
    emitCar(); stale();
  });

  /* modelo → sugerencias por marca y tipo de auto automático */
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  function fillModels() {
    const m = C.modelos[$('#fMarca').value];
    const list = m ? Object.keys(m) : [...new Set(Object.values(C.modelos).flatMap(Object.keys))];
    $('#dlModelos').innerHTML = list.sort((a, b) => a.localeCompare(b)).map(x => `<option value="${esc(x)}">`).join('');
  }
  function findModel(text, brand) {
    const t = norm(text); if (t.length < 2) return null;
    let best = null;
    for (const b of (C.modelos[brand] ? [brand] : Object.keys(C.modelos))) {
      for (const [m, k] of Object.entries(C.modelos[b])) {
        const n = norm(m);
        if ((t.startsWith(n) || (n.length >= 3 && t.includes(n))) && (!best || n.length > best.len)) best = { b, m, k, len: n.length, exact: n === t };
      }
    }
    return best;
  }
  function detect() {
    const brand = $('#fMarca').value, text = $('#fModelo').value;
    const hit = findModel(text, brand) || (brand ? findModel(text, '') : null);
    if (!hit) return;
    if (!brand) { $('#fMarca').value = hit.b; fillModels(); }
    if (bodySrc !== 'cliente' && hit.k !== body) setBody(hit.k, 'modelo');
    else if (bodySrc !== 'cliente') $('#bodyHint').textContent = `· según el modelo: ${bodyName[hit.k]}`;
  }
  $('#fModelo').addEventListener('input', () => { detect(); stale(); });
  $('#fModelo').addEventListener('change', e => {   /* "rav4" → "RAV4" al salir del campo */
    const hit = findModel(e.target.value, $('#fMarca').value) || findModel(e.target.value, '');
    if (hit && hit.exact) e.target.value = hit.m;
  });
  $('#fMarca').addEventListener('change', () => { fillModels(); detect(); stale(); });
  fillModels();

  /* siluetas de cada tipo (mismas formas que el 3D) */
  let BODIES = null;
  const pathD = cmds => cmds.map(([k, ...a]) => k === 'A'
    ? `L${a[0] + a[2]} ${a[1]}A${a[2]} ${a[2]} 0 0 0 ${a[0] - a[2]} ${a[1]}`
    : k + a.join(' ')).join('') + 'Z';
  function perfil(k) {
    const T = BODIES && BODIES[k]; if (!T) return null;
    return { lower: pathD(T.lower), cabin: pathD(T.cabin), roof: pathD(T.roof), hubs: T.hubs, R: T.R };
  }
  import(new URL('bodies.js', HERE).href).then(m => {
    BODIES = m.BODIES;
    document.querySelectorAll('#bodies svg').forEach(svg => {
      const p = perfil(svg.dataset.body); if (!p) return;
      svg.innerHTML = `<path class="g" d="${p.cabin}"/><path class="b" d="${p.lower}"/><path class="b" d="${p.roof}"/>` +
        p.hubs.map(([x, y]) => `<circle class="w" cx="${x}" cy="${y}" r="${p.R}"/>`).join('');
    });
  }).catch(() => {});

  window.addEventListener('cot:ready3d', () => { emit('cot:plate', placa.value); emit('cot:sel', { ids: [...sel], last: null }); emitCar(); });

  /* ---------- mensaje ---------- */
  const val = id => $(id).value.trim();
  const kmTxt = () => val('#fKm') ? Number(val('#fKm')).toLocaleString('es-PE') + ' km' : '';
  const servicios = () => C.servicios.filter(s => sel.has(s.id)).map(s => ({ nombre: s.nombre, extra: s.opcion && opts[s.id] ? `${s.opcion.etiqueta}: ${opts[s.id]}` : '' }));
  function mensaje() {
    const auto = [val('#fMarca'), val('#fModelo'), val('#fAnio')].filter(Boolean).join(' ');
    const det = [auto, bodySrc !== 'inicial' ? bodyName[body] : '', color ? 'color ' + color.n.toLowerCase() : '', kmTxt()].filter(Boolean);
    const L = ['Hola SEFTING, quiero cotizar un servicio.', '', `Placa: ${placa.value}`];
    if (det.length) L.push(`Auto: ${det.join(' · ')}`);
    L.push('', 'Servicios:', ...servicios().map(s => `• ${s.nombre}${s.extra ? ` (${s.extra})` : ''}`));
    if (val('#fNota')) L.push('', `Lo que noto: ${val('#fNota')}`);
    if (val('#fNombre')) L.push('', `Mi nombre: ${val('#fNombre')}`);
    return L.join('\n');
  }

  /* ---------- imagen de la cotización ---------- */
  let ficha = null, job = 0;
  async function makeFicha() {
    if (!window.SEFT_FICHA) throw new Error('sin ficha.js');
    let img = null;
    try { img = window.SEFT_3D && window.SEFT_3D.capture ? window.SEFT_3D.capture() : null; } catch (e) { img = null; }
    const blob = await window.SEFT_FICHA({
      placa: placa.value, marca: val('#fMarca') === 'Otra' ? '' : val('#fMarca'), modelo: val('#fModelo'), anio: val('#fAnio'), km: kmTxt(),
      carroceria: bodySrc !== 'inicial' ? bodyName[body] : '', color,
      servicios: servicios(), nota: val('#fNota'), nombre: val('#fNombre'),
      img, perfil: perfil(body),
    });
    return { blob, url: URL.createObjectURL(blob), name: `cotizacion-${placa.value || 'sefting'}.png` };
  }
  function download(f) {
    const a = document.createElement('a'); a.href = f.url; a.download = f.name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = [];
    if (placa.value.replace('-', '').length < 5) { err.push('Escribe la placa de tu auto.'); placa.parentElement.classList.add('bad'); }
    if (!sel.size) { err.push('Elige al menos un servicio.'); $('#chips').querySelectorAll('.chip').forEach(c => c.classList.add('bad')); }
    $('#err').textContent = err.join(' ');
    if (err.length) { (err[0].includes('placa') ? placa : $('#chips')).scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const msg = mensaje();
    $('#msg').textContent = msg;
    $('#waLink').href = C.wa(msg);
    $('#result').hidden = false;
    $('#result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    /* imagen */
    if (ficha) { URL.revokeObjectURL(ficha.url); ficha = null; }
    const my = ++job;
    $('#fichaImg').hidden = true; $('#fichaState').hidden = false; $('#fichaState').textContent = 'Preparando la imagen…';
    $('#ficha').removeAttribute('href'); $('#resTip').hidden = true; $('#dlImg').hidden = true; $('#shareImg').hidden = true;
    makeFicha().then(f => {
      if (my !== job) { URL.revokeObjectURL(f.url); return; }
      ficha = f;
      $('#fichaImg').src = f.url; $('#fichaImg').hidden = false; $('#fichaState').hidden = true;
      $('#ficha').href = f.url; $('#resTip').hidden = false; $('#dlImg').hidden = false;
      try { $('#shareImg').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([f.blob], f.name, { type: 'image/png' })] })); } catch (e) { /* sin compartir */ }
    }).catch(() => { if (my === job) $('#fichaState').textContent = 'No se pudo crear la imagen; envía solo el mensaje.'; });
  });

  /* Enviar por WhatsApp: baja la imagen y abre el chat con el mensaje */
  $('#waLink').addEventListener('click', () => { if (ficha) download(ficha); });
  $('#dlImg').addEventListener('click', () => { if (ficha) download(ficha); });
  $('#shareImg').addEventListener('click', async () => {
    if (!ficha) return;
    try { await navigator.share({ files: [new File([ficha.blob], ficha.name, { type: 'image/png' })], text: $('#msg').textContent }); }
    catch (e) { /* el cliente cerró el menú de compartir */ }
  });
  $('#copyLink').addEventListener('click', async () => {
    const b = $('#copyLink');
    try { await navigator.clipboard.writeText($('#waLink').href); b.textContent = '¡Link copiado!'; }
    catch { b.textContent = 'No se pudo copiar'; }
    setTimeout(() => b.textContent = 'Copiar link', 2000);
  });

  /* si el 3D no carga (sin WebGL o sin internet al CDN), avisar y seguir con el formulario */
  setTimeout(() => { if (!window.SEFT_3D_OK) document.getElementById('fallback').hidden = false; }, 15000);

  window.SEFT_COT = { toggle, sel, setBody, findModel, makeFicha };
})();
