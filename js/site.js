/* SEFTING — comportamiento general: menú, cabecera, tarjetas de servicio, datos de contacto, animaciones al hacer scroll. */
(function () {
  const C = window.SEFTING, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* enlace de WhatsApp con mensaje */
  const wa = text => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`;
  window.SEFTING.wa = wa;
  $$('[data-wa]').forEach(a => a.href = wa(a.dataset.wa));

  /* datos opcionales: se muestran solo si están configurados */
  $$('[data-cfg]').forEach(el => {
    const v = C[el.dataset.cfg];
    if (v) { el.hidden = false; el.querySelector('b').textContent = v; }
  });

  /* tarjetas de servicio y lista del pie */
  $('#cards').innerHTML = C.servicios.filter(s => s.img).map(s => `
    <article class="card reveal">
      <div class="card-pic"><img src="${s.img}" alt="${s.nombre}" loading="lazy"></div>
      <div class="card-body">
        <h3>${s.nombre}</h3>
        <p>${s.desc}</p>
        <a href="#cotiza" class="card-link" data-svc="${s.id}">Cotizar este servicio <svg class="i"><use href="#i-arrow"/></svg></a>
      </div>
    </article>`).join('');
  $('#footSvc').innerHTML = C.servicios.map(s => `<li><a href="#cotiza" data-svc="${s.id}">${s.nombre}</a></li>`).join('');
  /* "Cotizar este servicio" lo marca en el cotizador */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-svc]');
    if (a) window.dispatchEvent(new CustomEvent('sefting:svc', { detail: a.dataset.svc }));
  });

  /* menú móvil */
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); } });

  /* cabecera compacta al bajar + enlace activo */
  const hdr = $('#hdr'), links = $$('#nav a'), secs = links.map(a => $(a.getAttribute('href')));
  function onScroll() {
    hdr.classList.toggle('scrolled', scrollY > 40);
    const y = scrollY + innerHeight * .35;
    let cur = 0; secs.forEach((s, i) => { if (s && s.offsetTop <= y) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* aparición suave */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* el botón flotante se oculta sobre el cotizador (ya tiene su propio botón) */
  const fl = $('.wa-float');
  new IntersectionObserver(es => fl.classList.toggle('off', es[0].isIntersecting), { rootMargin: '-20% 0px -20% 0px' }).observe($('#cotiza'));

  $('#year').textContent = new Date().getFullYear();
})();
