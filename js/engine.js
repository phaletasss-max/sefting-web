/* SEFTING — motor de animación: tweens con requestAnimationFrame + performance.now(), curvas y tablas. */
(function () {
  const SLOW = +(new URLSearchParams(location.hash.slice(1)).get('lento')) || (matchMedia('(prefers-reduced-motion: reduce)').matches ? .35 : 1);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const E = {
    lin: t => t,
    outCubic: t => 1 - Math.pow(1 - t, 3),
    inOutCubic: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    inOutQuart: t => t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2,
  };
  /* cubic-bezier(x1,y1,x2,y2) por Newton + bisección */
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t;
    const dx = t => (3 * ax * t + 2 * bx) * t + cx;
    return x => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) { const e = sx(t) - x, d = dx(t); if (Math.abs(e) < 1e-6) break; if (Math.abs(d) < 1e-6) break; t -= e / d; }
      if (t < 0 || t > 1 || Math.abs(sx(t) - x) > 1e-4) { let a = 0, b = 1; t = x; for (let i = 0; i < 30; i++) { (sx(t) < x ? a = t : b = t); t = (a + b) / 2; } }
      return sy(t);
    };
  }
  E.ticker = bezier(.6, 0, .2, 1);
  /* tabla tiempo→valor, lineal entre puntos */
  function table(pts) {
    return t => {
      if (t <= pts[0][0]) return pts[0][1];
      for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) {
        const [t0, v0] = pts[i - 1], [t1, v1] = pts[i]; return lerp(v0, v1, (t - t0) / (t1 - t0));
      }
      return pts[pts.length - 1][1];
    };
  }
  /* tabla interpolada en espacio logarítmico (radios de círculo) */
  function logTable(pts) {
    const lp = pts.map(([t, v]) => [t, Math.log(v)]), f = table(lp);
    return t => Math.exp(f(t));
  }
  E.wipe = table([[0, 0], [.03, .03], [.086, .26], [.157, .53], [.229, .68], [.3, .77], [.371, .85], [.443, .895], [.57, .945], [.72, .975], [1, 1]]);

  /* tween(seg, fn, ease, retraso seg) → Promise; fn(valor, t) */
  function tween(dur, fn, ease, delay) {
    ease = ease || E.lin;
    return new Promise(res => {
      dur *= SLOW; const t0 = performance.now() + (delay || 0) * 1000 * SLOW;
      function frame(now) {
        if (now < t0) { requestAnimationFrame(frame); return; }
        const t = dur <= 0 ? 1 : clamp((now - t0) / (dur * 1000), 0, 1);
        fn(ease(t), t);
        if (t < 1) requestAnimationFrame(frame); else res();
      }
      requestAnimationFrame(frame);
    });
  }
  const wait = s => new Promise(r => setTimeout(r, s * 1000 * SLOW));

  window.SEFT_ENG = { clamp, lerp, E, bezier, table, logTable, tween, wait };
})();
