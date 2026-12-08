/* SEFTING — auto 3D del cotizador (three.js).
   Carrocería (js/bodies.js) extruida desde su perfil lateral, color, placa en vivo, puntos de servicio y captura para la ficha.
   Eventos: escucha cot:plate, cot:sel, cot:car ({body, color}); emite cot:toggle y cot:ready3d.
   window.SEFT_3D.capture() → dataURL PNG del auto en vista 3/4 (fondo transparente). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BODIES } from './bodies.js';

const C = window.SEFTING;
const viewer = document.getElementById('viewer'), canvas = document.getElementById('car3d'), hsBox = document.getElementById('hotspots');

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch (e) { document.getElementById('fallback').hidden = false; throw e; }
const PR = Math.min(devicePixelRatio, 2);
renderer.setPixelRatio(PR);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
scene.add(new THREE.HemisphereLight(0xffffff, 0x202020, 0.5));
const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 8, 5); scene.add(key);

const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 100);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.6, 0);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minPolarAngle: 0.35, maxPolarAngle: 1.5, autoRotate: true, autoRotateSpeed: 0.7 });
canvas.style.touchAction = 'pan-y'; /* en el celular, deslizar vertical sigue bajando la página */

/* ---------- materiales ---------- */
const S = 4.6 / 855, P = (x, y) => [(x - 507.5) * S, (360 - y) * S];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const paint = new THREE.MeshPhysicalMaterial({ color: 0x9a0f14, metalness: 0.35, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.06 });
const glass = new THREE.MeshPhysicalMaterial({ color: 0x040507, metalness: 0.1, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 });
const black = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.8, side: THREE.DoubleSide });
const trim = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.5, metalness: 0.3 });
const rubber = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.85 });
const alloy = new THREE.MeshStandardMaterial({ color: 0xc3c6cc, metalness: 1, roughness: 0.28 });
const darkAlloy = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, metalness: 0.8, roughness: 0.4 });
const discMat = new THREE.MeshStandardMaterial({ color: 0x6d6f73, metalness: 0.9, roughness: 0.45 });
const caliperMat = new THREE.MeshStandardMaterial({ color: 0xc81e1a, roughness: 0.4 });
const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d6, emissiveIntensity: 1.3 });
const tailMat = new THREE.MeshStandardMaterial({ color: 0x550000, emissive: 0xff1a10, emissiveIntensity: 1.1 });

/* placa con texto en vivo */
const plateCv = document.createElement('canvas'); plateCv.width = 512; plateCv.height = 256;
const plateTex = new THREE.CanvasTexture(plateCv); plateTex.colorSpace = THREE.SRGBColorSpace; plateTex.anisotropy = 4;
const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.5, metalness: 0.1 });
let plateText = '';
function drawPlate() {
  const c = plateCv.getContext('2d'), w = 512, h = 256;
  c.clearRect(0, 0, w, h);
  c.fillStyle = '#f7f7f4'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 22); c.fill();
  c.lineWidth = 8; c.strokeStyle = '#1b1b1b'; c.stroke();
  c.fillStyle = '#2f6fc0'; c.beginPath(); c.roundRect(14, 14, w - 28, 50, [14, 14, 0, 0]); c.fill();
  c.fillStyle = '#fff'; c.font = '700 38px "Barlow Condensed", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('P E R Ú', w / 2, 41);
  c.fillStyle = plateText ? '#151515' : '#b9b9b4';
  c.font = '700 150px "Barlow Condensed", Arial';
  c.fillText(plateText || 'ABC-123', w / 2, 162, w - 50);
  plateTex.needsUpdate = true;
}
document.fonts.load('700 150px "Barlow Condensed"').then(drawPlate, drawPlate); drawPlate();

/* ---------- construcción de una carrocería ---------- */
function shape(cmds) {
  const s = new THREE.Shape();
  for (const [k, ...a] of cmds) {
    if (k === 'M') s.moveTo(...P(a[0], a[1]));
    else if (k === 'L') s.lineTo(...P(a[0], a[1]));
    else if (k === 'C') s.bezierCurveTo(...P(a[0], a[1]), ...P(a[2], a[3]), ...P(a[4], a[5]));
    else if (k === 'A') s.absarc(...P(a[0], a[1]), a[2] * S, 0, Math.PI, false);
  }
  return s;
}
function extrude(cmds, width, bevel, mat) {
  const depth = width - 2 * bevel;
  const g = new THREE.ExtrudeGeometry(shape(cmds), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelOffset: -bevel * 0.8, bevelSegments: 6, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return new THREE.Mesh(g, mat);
}
function wheel(R) {
  const g = new THREE.Group();
  const cyl = (r, h, mat, z, open) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, !!open), mat); m.rotation.x = Math.PI / 2; m.position.z = z || 0; g.add(m); return m; };
  const k = R / 0.334;
  cyl(R, 0.22, rubber); cyl(R * 0.8, 0.225, rubber);
  cyl(0.225 * k, 0.2, darkAlloy, 0, true);
  cyl(0.165 * k, 0.025, discMat, 0.03);
  const cal = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.13 * k, 0.06, 2, 0.015), caliperMat);
  cal.position.set(-0.09 * k, 0.11 * k, 0.06); cal.rotation.z = 0.7; g.add(cal);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.222 * k, 0.014, 10, 60), alloy); lip.position.z = 0.1; g.add(lip);
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.2 * k, 0.025, 2, 0.01), alloy);
    const a = i / 5 * Math.PI * 2; sp.position.set(Math.sin(a) * 0.115 * k, Math.cos(a) * 0.115 * k, 0.1); sp.rotation.z = -a; g.add(sp);
  }
  cyl(0.055, 0.04, alloy, 0.1);
  return g;
}
function buildCar(T) {
  const car = new THREE.Group(), W = T.W, WG = W - 0.38;
  car.add(extrude(T.lower, W, 0.12, paint));
  car.add(extrude(T.cabin, WG, 0.16, glass));
  car.add(extrude(T.roof, WG + 0.03, 0.1, paint));
  const zP = WG / 2 - 0.035;
  for (const z of [zP, -zP]) for (const pts of T.pillars) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(...P(x, y), z)));
    car.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.042, 8, false), paint));
  }
  if (T.bed) { /* tolva: piso oscuro dentro de las barandas */
    const [x0, x1, y] = T.bed, [a] = P(x0, y), [b, yy] = P(x1, y);
    const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.05, W - 0.26), trim); m.position.set((a + b) / 2, yy + 0.005, 0); car.add(m);
  }
  const bottom = T.lower[0][2];   /* y del piso de la carrocería */
  for (const [x] of T.hubs) {     /* pasaruedas oscuros */
    const g = new THREE.CylinderGeometry(T.archR * S - 0.01, T.archR * S - 0.01, W - 0.12, 32, 1, true, Math.PI / 2, Math.PI);
    g.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g, black); m.position.set(P(x, 0)[0], P(0, bottom)[1], 0); car.add(m);
  }
  const R = T.R * S;
  for (const [x, y] of T.hubs) for (const side of [1, -1]) {
    const w = wheel(R); w.position.set(...P(x, y), side * (W / 2 - 0.13)); if (side < 0) w.rotation.y = Math.PI; car.add(w);
  }
  const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.4), mat); m.position.set(x, y, z); car.add(m); return m; };
  const lz = W / 2 - 0.34;
  for (const z of [lz, -lz]) {
    box(0.1, 0.07, 0.4, headMat, ...P(T.nose - 14, T.headY), z);
    box(0.08, 0.07, 0.34, tailMat, ...P(T.rear + 8, T.tailY), z);
    const mir = box(0.16, 0.08, 0.12, paint, P(T.aBase - 12, 0)[0], P(0, T.hoodY)[1] + 0.05, Math.sign(z) * (W / 2 + 0.05));
    mir.rotation.y = z > 0 ? 0.2 : -0.2;
  }
  box(0.05, 0.14, W * 0.48, trim, ...P(T.nose - 2, 286), 0);
  for (const [x, y, ry] of [[P(T.plateR[0], 0)[0] - 0.025, P(0, T.plateR[1])[1], -Math.PI / 2], [P(T.nose, 0)[0] + 0.02, P(0, 296)[1], Math.PI / 2]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.22), plateMat); m.position.set(x, y, 0); m.rotation.y = ry; car.add(m);
  }
  return car;
}
/* puntos de servicio según la carrocería */
function hotspotsFor(T) {
  const W = T.W, [xf, yf] = T.hubs[1], [xr, yr] = T.hubs[0], hx = (T.aBase + T.nose) / 2;
  return {
    mantenimiento: [V(...P(hx + 40, T.hoodY + 4), 0.3), V(0.25, 1, 0.3)],
    afinamiento: [V(...P(hx - 40, T.hoodY + 2), -0.32), V(0.25, 1, -0.3)],
    frenos: [V(...P(xf, yf), W / 2 + 0.02), V(0, 0, 1)],
    suspension: [V(...P(xr, yr - T.archR * 0.75), W / 2 - 0.02), V(0, 0.3, 1)],
    direccion: [V(...P(T.aBase - 100, T.hoodY - 28), 0.34), V(1, 0.75, 0.25)],
    embrague: [V(...P(T.aBase - 90, 288), W / 2 + 0.01), V(0, -0.1, 1)],
    glp: [V(...P(T.deck[0], T.deck[1] - 2), 0), V(-0.4, 1, 0)],
    grua: [V(P(T.nose, 0)[0] + 0.02, P(0, 294)[1], -0.48), V(1, 0, -0.25)],
    diagnostico: [V(...P(T.top[0], T.top[1] - 2), 0), V(0, 1, 0)],
  };
}

/* sombra de contacto */
{
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
  const c = cv.getContext('2d'), gr = c.createRadialGradient(128, 64, 4, 128, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(0.6, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = gr; c.fillRect(0, 0, 256, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.003; scene.add(m);
}

/* ---------- puntos (HTML) ---------- */
const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,70,50,1)'); g.addColorStop(0.35, 'rgba(255,40,30,.45)'); g.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
const HS = {};
C.servicios.forEach((s, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'hs'; b.dataset.id = s.id;
  b.innerHTML = `<span class="dot">${i + 1}</span><span class="lab">${s.nombre}</span>`;
  b.setAttribute('aria-label', `Servicio: ${s.nombre}`);
  b.addEventListener('click', () => window.dispatchEvent(new CustomEvent('cot:toggle', { detail: s.id })));
  hsBox.appendChild(b);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  glow.scale.setScalar(0.9); scene.add(glow);
  HS[s.id] = { el: b, glow, p: V(0, 0, 0), n: V(0, 1, 0) };
});

/* ---------- carrocería actual y cambio con animación ---------- */
let bodyKey = '', car = null, morph = null;
function setBody(k) {
  if (!BODIES[k] || k === bodyKey) return;
  bodyKey = k;
  const T = BODIES[k], spots = hotspotsFor(T);
  for (const id in HS) { const s = spots[id]; if (!s) { HS[id].el.hidden = true; continue; } HS[id].el.hidden = false; HS[id].p.copy(s[0]); HS[id].n.copy(s[1]).normalize(); HS[id].glow.position.copy(s[0]); }
  const next = buildCar(T); next.scale.set(1, 0.001, 1); scene.add(next);
  if (morph && morph.old) dispose(morph.old);   /* cambio rápido: la de antes se va de una vez */
  morph = { t0: performance.now(), old: car, next, delay: car ? 0.18 : 0 };
  car = next;
}
function dispose(g) { g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); scene.remove(g); }
const paintTo = { c: new THREE.Color(0x9a0f14), m: 0.35, r: 0.34 };
function setColor(col) { if (!col) return; paintTo.c.set(col.c); paintTo.m = col.m ?? 0.4; paintTo.r = col.r ?? 0.32; }
setBody('sedan');

/* ---------- cámara ---------- */
function fitDist(aspect = camera.aspect) {
  const hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * aspect);
  return Math.max(5.6, 2.8 / Math.tan(hf / 2) + 0.6);
}
let fly = null;
function flyTo(id) {
  const h = HS[id]; if (!h || h.el.hidden) return;
  let az = Math.atan2(h.n.x, h.n.z);
  if (Math.hypot(h.n.x, h.n.z) < 0.5) az = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
  const el = 0.45, dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const tgt = h.p.clone().multiplyScalar(0.3).add(V(0, 0.5, 0)); tgt.y = 0.6;
  fly = { t0: performance.now(), d: 1100, fromP: camera.position.clone(), fromT: controls.target.clone(), toT: tgt, toP: tgt.clone().add(dir.multiplyScalar(fitDist() * 0.9)) };
  controls.autoRotate = false;
}
controls.addEventListener('start', () => { fly = null; controls.autoRotate = false; });

/* ---------- eventos del formulario ---------- */
let selected = new Set();
window.addEventListener('cot:plate', e => { plateText = e.detail || ''; drawPlate(); });
window.addEventListener('cot:sel', e => {
  selected = new Set(e.detail.ids);
  caliperMat.emissive.setHex(selected.has('frenos') ? 0x8a0d08 : 0x000000);
  if (e.detail.last) flyTo(e.detail.last);
});
window.addEventListener('cot:car', e => { if (e.detail.body) setBody(e.detail.body); setColor(e.detail.color); });

/* ---------- tamaño y bucle ---------- */
function resize() {
  const w = viewer.clientWidth, h = viewer.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  const d = fitDist(); controls.minDistance = d * 0.6; controls.maxDistance = d * 1.6;
  if (!resize.done) { camera.position.set(d * 0.72, d * 0.3, d * 0.62); resize.done = true; }
}
new ResizeObserver(resize).observe(viewer); resize();

const v3 = new THREE.Vector3(), toCam = new THREE.Vector3();
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const outBack = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
function step(now) {
  if (fly) {
    const t = Math.min(1, (now - fly.t0) / fly.d), k = ease(t);
    camera.position.lerpVectors(fly.fromP, fly.toP, k); controls.target.lerpVectors(fly.fromT, fly.toT, k);
    if (t >= 1) fly = null;
  }
  if (morph) {   /* la carrocería vieja se hunde, la nueva sube con un pequeño rebote */
    const t = (now - morph.t0) / 1000;
    if (morph.old) { morph.old.scale.y = Math.max(0.001, 1 - t / 0.18); if (t >= 0.18) { dispose(morph.old); morph.old = null; } }
    const u = Math.min(1, Math.max(0, (t - morph.delay) / 0.4));
    morph.next.scale.y = Math.max(0.001, outBack(u));
    if (u >= 1 && !morph.old) { morph.next.scale.y = 1; morph = null; }
  }
  paint.color.lerp(paintTo.c, 0.12);
  paint.metalness += (paintTo.m - paint.metalness) * 0.12; paint.roughness += (paintTo.r - paint.roughness) * 0.12;
  controls.update();
}
function placeHotspots() {
  const w = viewer.clientWidth, h = viewer.clientHeight;
  for (const id in HS) {
    const hs = HS[id]; if (hs.el.hidden) continue;
    const on = selected.has(id);
    v3.copy(hs.p).project(camera);
    toCam.copy(camera.position).sub(hs.p).normalize();
    hs.el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * w - 15}px,${(-v3.y * 0.5 + 0.5) * h - 15}px)`;
    hs.el.classList.toggle('back', toCam.dot(hs.n) < 0.05); hs.el.classList.toggle('sel', on);
    hs.glow.material.opacity += ((on ? 0.9 : 0) - hs.glow.material.opacity) * 0.15;
  }
}
let visible = true, running = false;
new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(viewer);
function start() { if (!running) { running = true; requestAnimationFrame(loop); } }
function loop(now) {
  if (!visible || document.hidden) { running = false; return; }
  step(now); renderer.render(scene, camera); placeHotspots();
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
start();

/* ---------- captura para la ficha: vista 3/4 delantera, sin brillos de selección ---------- */
function capture(w = 1400, h = 820) {
  if (morph) { if (morph.old) dispose(morph.old); morph.next.scale.y = 1; morph = null; }
  paint.color.copy(paintTo.c); paint.metalness = paintTo.m; paint.roughness = paintTo.r;
  const pos = camera.position.clone(), tgt = controls.target.clone();
  for (const id in HS) HS[id].glow.visible = false;
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  const d = fitDist(w / h) * 0.86, t = V(0, 0.62, 0);
  camera.position.set(t.x + d * 0.74, t.y + d * 0.2, t.z + d * 0.64); camera.lookAt(t);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  for (const id in HS) HS[id].glow.visible = true;
  renderer.setPixelRatio(PR); camera.position.copy(pos); controls.target.copy(tgt);
  const vw = viewer.clientWidth, vh = viewer.clientHeight;
  renderer.setSize(vw, vh, false); camera.aspect = vw / vh; camera.updateProjectionMatrix(); camera.lookAt(tgt);
  renderer.render(scene, camera);
  return url;
}

window.SEFT_3D = { camera, controls, flyTo, renderer, capture, setBody, setColor };
window.SEFT_3D_OK = true;
document.getElementById('fallback').hidden = true;
window.dispatchEvent(new CustomEvent('cot:ready3d'));
