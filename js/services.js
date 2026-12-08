/* SEFTING — servicios, repuestos, íconos y capas de "rayos X" sobre el vehículo.
   ⚠ Los textos de "Incluye" son referenciales: confirmar con SEFTING antes de publicar. */
(function () {
  const SVC = [
    { name: 'Mantenimiento', sub: 'Preventivo según kilometraje',
      incl: ['Cambio de aceite y filtro', 'Filtros de aire y combustible', 'Revisión de niveles y fugas', 'Check list general'] },
    { name: 'Frenos', sub: 'Pastillas · Discos · Zapatas',
      incl: ['Revisión de pastillas y discos', 'Cambio de líquido de frenos', 'Regulación de zapatas', 'Prueba en ruta'] },
    { name: 'Suspensión', sub: 'Amortiguadores · Dirección',
      incl: ['Amortiguadores y resortes', 'Rótulas, terminales y bujes', 'Revisión de la dirección', 'Diagnóstico de ruidos'] },
    { name: 'Motor', sub: 'Afinamiento · Reparación',
      incl: ['Bujías y filtros', 'Limpieza de inyectores', 'Revisión de distribución', 'Diagnóstico de fallas'] },
    { name: 'Eléctrico', sub: 'Batería · Arranque · Luces',
      incl: ['Batería y alternador', 'Motor de arranque', 'Luces y cableado', 'Fallas eléctricas'] },
    { name: 'Estructuras', sub: 'Soldadura · Fabricación',
      incl: ['Barandas, parrillas y racks', 'Refuerzos y soportes', 'Reparación por soldadura', 'Fabricación a medida'] },
  ];

  const PART = [
    { name: 'Originales', sub: 'De concesionario', c: ['#8a1f19', '#2b1110'], tint: '#2a0d0b' },
    { name: 'Alternativos', sub: 'Marcas reconocidas', c: ['#8a5a22', '#2a1c0e'], tint: '#22170c' },
    { name: 'Económicos', sub: 'Opción de ahorro', c: ['#41505c', '#141a1f'], tint: '#10161b' },
    { name: 'Los traigo yo', sub: 'Solo mano de obra', c: ['#5f5955', '#1d1b1a'], tint: '#161413' },
  ];

  /* íconos 64×64, trazo currentColor */
  const ICON = [
    '<path d="M32 7C25 18 18 27 18 36a14 14 0 0 0 28 0C46 27 39 18 32 7Z"/><path d="M25 38a7 7 0 0 0 7 7"/>',
    '<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="8"/><circle cx="32" cy="17" r="2"/><circle cx="47" cy="32" r="2"/><circle cx="32" cy="47" r="2"/><circle cx="17" cy="32" r="2"/><path d="M14 18A24 24 0 0 1 30 8" stroke-width="7"/>',
    '<path d="M18 8h28M18 56h28"/><path d="M24 8v4l16 5-16 5 16 5-16 5 16 5-16 5 16 5v5"/><path d="M32 8v48" stroke-dasharray="2 4"/>',
    '<rect x="18" y="8" width="28" height="20" rx="2"/><path d="M18 14h28M18 19h28"/><path d="M28 28l-4 14M36 28l4 14"/><circle cx="32" cy="46" r="10"/><circle cx="32" cy="46" r="3"/>',
    '<rect x="10" y="18" width="44" height="32" rx="3"/><path d="M18 18v-6h8v6M38 18v-6h8v6"/><path d="M34 24l-8 12h8l-4 10"/>',
    '<path d="M6 50h52M6 50L20 20h24l14 30M20 20l12 30 12-30M13 35h38"/><circle cx="32" cy="50" r="2"/>',
  ];
  function icon(i, sw) {
    return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="${sw || 1.6}" stroke-linecap="round" stroke-linejoin="round">${ICON[i]}</svg>`;
  }

  /* capa de rayos X sobre el vehículo (mismo viewBox que la vista lateral) */
  function fx(v, i) {
    const [xf, yf] = v.hubs[1], [xr] = v.hubs[0], R = v.R, r = R * 0.64;
    const bx = xf - 80, by = yf - 100, bw = 190, bh = 60;
    const A = '#ff6a3d';
    let g = '';
    switch (i) {
      case 0: g = `<path d="M${bx + 40},${by + 6}c-8,12 -14,20 -14,28a14,14 0 0 0 28,0c0,-8 -6,-16 -14,-28z" fill="${A}" fill-opacity=".25"/>
        <rect x="${bx + 92}" y="${by + 14}" width="34" height="44" rx="5"/><path d="M${bx + 92},${by + 26}h34M${bx + 92},${by + 46}h34"/>
        <path d="M${bx},${by + bh} h${bw}" stroke-dasharray="6 6"/>`; break;
      case 1: g = `<circle cx="${xf}" cy="${yf}" r="${r * 0.98}"/><circle cx="${xf}" cy="${yf}" r="${r * 0.82}" stroke-dasharray="4 5"/>
        <path d="M${xf - r * 0.2},${yf - r * 0.78} A${r * 0.8},${r * 0.8} 0 0 1 ${xf + r * 0.72},${yf - r * 0.34}" stroke-width="${r * 0.34}" stroke-opacity=".55"/>`; break;
      case 2: { let d = `M${xf},${yf - 22}`; for (let k = 0; k < 6; k++) d += ` l${k % 2 ? -13 : 13},-10`;
        g = `<path d="M${xf - 22},${yf - 22}h44M${xf - 22},${yf - 88}h44"/><path d="${d} L${xf},${yf - 88}"/>
        <path d="M${xf},${yf - 88} v-12" stroke-width="6"/><path d="M${xf - 30},${yf} L${xf - 110},${yf - 6}"/>`; break; }
      case 3: g = `<rect x="${bx + 30}" y="${by + 8}" width="110" height="52" rx="4"/><path d="M${bx + 30},${by + 22}h110"/>
        ${[0, 1, 2, 3].map(k => `<rect x="${bx + 40 + k * 25}" y="${by + 26}" width="16" height="24" rx="2" fill="${A}" fill-opacity=".2"/>`).join('')}
        <path d="M${bx + 150},${by + 30} h24 v20 h-24"/>`; break;
      case 4: g = `<rect x="${bx + 20}" y="${by + 14}" width="56" height="40" rx="3" fill="${A}" fill-opacity=".18"/>
        <path d="M${bx + 30},${by + 14}v-7h10v7M${bx + 56},${by + 14}v-7h10v7"/>
        <path d="M${bx + 76},${by + 30} C${bx + 140},${by + 20} ${bx + 170},${by + 40} ${xf + 150},${yf - 70}" stroke-dasharray="7 5"/>
        <path d="M${bx + 50},${by + 22}l-8,12h8l-4,10" stroke-width="3"/>`; break;
      case 5: g = `<path d="M${xr - 60},${yf + 16} L${xf + 140},${yf + 16} M${xr - 60},${yf + 30} L${xf + 140},${yf + 30}"/>
        ${[0, 1, 2, 3, 4, 5].map(k => { const x = xr - 40 + k * ((xf - xr + 160) / 6); return `<path d="M${x},${yf + 16} l14,14 M${x + 14},${yf + 16} l-14,14"/>`; }).join('')}
        <circle cx="${xf + 120}" cy="${yf + 23}" r="5" fill="${A}"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(k => { const a = -1.2 + k * 0.35; return `<path d="M${xf + 120 + Math.cos(a) * 9},${yf + 23 + Math.sin(a) * 9} l${Math.cos(a) * 16},${Math.sin(a) * 16}" stroke-width="2"/>`; }).join('')}`; break;
    }
    return `<svg viewBox="0 0 1000 400" xmlns="http://www.w3.org/2000/svg"><defs>
      <filter id="glw" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <g fill="none" stroke="${A}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" filter="url(#glw)">${g}</g></svg>`;
  }

  window.SEFT_SVC = { SVC, PART, icon, fx };
})();
