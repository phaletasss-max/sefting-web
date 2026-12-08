/* SEFTING — formulario del cotizador: placa, datos del auto, servicios y mensaje de WhatsApp.
   Funciona solo; el modelo 3D (car3d.js) se conecta por eventos:
     cot:plate (texto)  ·  cot:sel ({ids, last})  →  hacia el 3D
     cot:toggle (id)    ·  cot:ready3d            ←  desde el 3D            */
(function () {
  const C = window.SEFTING, $ = s => document.querySelector(s);
  const form = $('#cotForm'), sel = new Set(), opts = {};
  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const svcById = Object.fromEntries(C.servicios.map(s => [s.id, s]));

  /* opciones */
  $('#fMarca').innerHTML = '<option value="">Elige…</option>' + C.marcas.map(m => `<option>${m}</option>`).join('');
  const y = new Date().getFullYear() + 1;
  $('#fAnio').innerHTML = '<option value="">—</option>' + Array.from({ length: 36 }, (_, i) => `<option>${y - i}</option>`).join('');
  $('#chips').innerHTML = C.servicios.map(s => `<label class="chip" data-id="${s.id}"><input type="checkbox" value="${s.id}">${s.nombre}</label>`).join('');

  const emit = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
  function syncSel(last) {
    document.querySelectorAll('#chips input').forEach(i => i.checked = sel.has(i.value));
    $('#svcCount').textContent = sel.size ? `· ${sel.size} elegido${sel.size > 1 ? 's' : ''}` : '';
    if (sel.size) $('#chips').querySelectorAll('.chip').forEach(c => c.classList.remove('bad'));
    renderSub();
    emit('cot:sel', { ids: [...sel], last: last || null });
    $('#result').hidden = true;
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
  $('#subopts').addEventListener('input', e => { const id = e.target.dataset.sub; if (id) { opts[id] = e.target.value.trim(); $('#result').hidden = true; } });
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

  /* placa: letras/números, guion después del 3er carácter (formato ABC-123) */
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
    $('#result').hidden = true;
  });
  $('#fKm').addEventListener('input', e => e.target.value = e.target.value.replace(/\D/g, '').slice(0, 7));
  window.addEventListener('cot:ready3d', () => { emit('cot:plate', placa.value); emit('cot:sel', { ids: [...sel], last: null }); });

  /* mensaje */
  function mensaje() {
    const v = id => $(id).value.trim();
    const auto = [v('#fMarca'), v('#fModelo'), v('#fAnio')].filter(Boolean).join(' ');
    const km = v('#fKm') ? Number(v('#fKm')).toLocaleString('es-PE') + ' km' : '';
    const L = ['Hola SEFTING, quiero cotizar un servicio.', '', `Placa: ${placa.value}`];
    if (auto || km) L.push(`Auto: ${[auto, km].filter(Boolean).join(' · ')}`);
    L.push('', 'Servicios:', ...C.servicios.filter(s => sel.has(s.id)).map(s => `• ${s.nombre}${s.opcion && opts[s.id] ? ` (${s.opcion.etiqueta}: ${opts[s.id]})` : ''}`));
    if (v('#fNota')) L.push('', `Lo que noto: ${v('#fNota')}`);
    if (v('#fNombre')) L.push('', `Mi nombre: ${v('#fNombre')}`);
    return L.join('\n');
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
  });
  $('#copyLink').addEventListener('click', async () => {
    const b = $('#copyLink');
    try { await navigator.clipboard.writeText($('#waLink').href); b.textContent = '¡Link copiado!'; }
    catch { b.textContent = 'No se pudo copiar'; }
    setTimeout(() => b.textContent = 'Copiar link', 2000);
  });

  /* si el 3D no carga (sin WebGL o sin internet al CDN), avisar y seguir con el formulario */
  setTimeout(() => { if (!window.SEFT_3D_OK) document.getElementById("fallback").hidden = false; }, 15000);

  window.SEFT_COT = { toggle, sel };
})();
