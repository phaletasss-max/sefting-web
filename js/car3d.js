/* SEFTING — auto 3D del cotizador (three.js). Perfil lateral del sedán extruido, placa en vivo, puntos de servicio.
   Se comunica con cotiza.js por eventos: escucha cot:plate y cot:sel; emite cot:toggle y cot:ready3d. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = window.SEFTING;
const viewer = document.getElementById('viewer'), canvas = document.getElementById('car3d'), hsBox = document.getElementById('hotspots');

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch (e) { document.getElementById('fallback').hidden = false; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
scene.add(new THREE.HemisphereLight(0xffffff, 0x202020, 0.5));
const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 8, 5); scene.add(key);

const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 100);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.55, 0);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minPolarAngle: 0.35, maxPolarAngle: 1.5, autoRotate: true, autoRotateSpeed: 0.7 });
canvas.style.touchAction = 'pan-y'; /* en el celular, deslizar vertical sigue bajando la página */

/* ---------- geometría: perfil del sedán (mismas coordenadas del dibujo 2D, en metros) ---------- */
const S = 4.6 / 855, P = (x, y) => [(x - 507.5) * S, (360 - y) * S];
const W = 1.78;                   /* ancho total */
const HUBS = [P(232, 298), P(760, 298)], RT = 62 * S;   /* centros de rueda, radio de llanta */

function lowerShape() {
  const s = new THREE.Shape();
  s.moveTo(...P(80, 310));
  s.bezierCurveTo(...P(76, 262), ...P(86, 232), ...P(120, 222));
  s.lineTo(...P(215, 206)); s.lineTo(...P(712, 200)); s.lineTo(...P(860, 214));
  s.bezierCurveTo(...P(905, 222), ...P(930, 240), ...P(935, 268));
  s.lineTo(...P(938, 310)); s.lineTo(...P(836, 310));
  s.absarc(...P(760, 310), 76 * S, 0, Math.PI, false);
  s.lineTo(...P(308, 310));
  s.absarc(...P(232, 310), 76 * S, 0, Math.PI, false);
  s.lineTo(...P(80, 310));
  return s;
}
function cabinShape() {
  const s = new THREE.Shape();
  s.moveTo(...P(222, 214)); s.lineTo(...P(225, 208));
  s.bezierCurveTo(...P(270, 170), ...P(320, 140), ...P(395, 128));
  s.lineTo(...P(560, 124));
  s.bezierCurveTo(...P(625, 128), ...P(670, 160), ...P(712, 200));
  s.lineTo(...P(716, 214));
  return s;
}
function roofShape() {
  const s = new THREE.Shape();
  s.moveTo(...P(372, 134)); s.bezierCurveTo(...P(382, 130), ...P(390, 128.5), ...P(398, 128));
  s.lineTo(...P(560, 124)); s.bezierCurveTo(...P(570, 124.5), ...P(580, 126), ...P(590, 129));
  s.lineTo(...P(596, 142)); s.lineTo(...P(366, 142));
  return s;
}
function extrude(shape, width, bevel, mat) {
  const depth = width - 2 * bevel;
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelOffset: -bevel * 0.8, bevelSegments: 6, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return new THREE.Mesh(g, mat);
}

const paint = new THREE.MeshPhysicalMaterial({ color: 0x9a0f14, metalness: 0.35, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.06 });
const glass = new THREE.MeshPhysicalMaterial({ color: 0x040507, metalness: 0.1, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 });
const black = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.8, side: THREE.DoubleSide });
const trim = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.5, metalness: 0.3 });

const car = new THREE.Group(); scene.add(car);
car.add(extrude(lowerShape(), W, 0.12, paint));
const WG = 1.40;
car.add(extrude(cabinShape(), WG, 0.16, glass));
car.add(extrude(roofShape(), WG + 0.03, 0.1, paint));

/* parantes A, B y C en color carrocería */
function tube(points, z, r) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(...P(x, y), z)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r, 8, false), paint);
}
const zP = WG / 2 - 0.035;
for (const z of [zP, -zP]) {
  car.add(tube([[586, 130], [630, 150], [668, 176], [704, 204]], z, 0.04));      /* A */
  car.add(tube([[476, 132], [478, 168], [480, 206]], z, 0.035));                  /* B */
  car.add(tube([[372, 134], [320, 150], [272, 176], [232, 206]], z, 0.045));      /* C */
}

/* pasaruedas oscuros (tapan la vista a través del arco) */
for (const [x] of HUBS) {
  const g = new THREE.CylinderGeometry(76 * S - 0.01, 76 * S - 0.01, W - 0.12, 32, 1, true, Math.PI / 2, Math.PI);
  g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, black); m.position.set(x, 50 * S, 0); car.add(m);
}

/* ruedas */
const calipers = [];
const rubber = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.85 });
const alloy = new THREE.MeshStandardMaterial({ color: 0xc3c6cc, metalness: 1, roughness: 0.28 });
const darkAlloy = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, metalness: 0.8, roughness: 0.4 });
const discMat = new THREE.MeshStandardMaterial({ color: 0x6d6f73, metalness: 0.9, roughness: 0.45 });
function wheel() {
  const g = new THREE.Group();
  const cyl = (r, h, mat, z, open) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, !!open), mat); m.rotation.x = Math.PI / 2; m.position.z = z || 0; g.add(m); return m; };
  cyl(RT, 0.22, rubber);
  cyl(RT * 0.8, 0.225, rubber);
  cyl(0.225, 0.2, darkAlloy, 0, true);
  cyl(0.165, 0.025, discMat, 0.03);
  const cal = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.13, 0.06, 2, 0.015), new THREE.MeshStandardMaterial({ color: 0xc81e1a, roughness: 0.4, emissive: 0x000000 }));
  cal.position.set(-0.09, 0.11, 0.06); cal.rotation.z = 0.7; g.add(cal); calipers.push(cal);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.014, 10, 60), alloy); lip.position.z = 0.1; g.add(lip);
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.2, 0.025, 2, 0.01), alloy);
    const a = i / 5 * Math.PI * 2; sp.position.set(Math.sin(a) * 0.115, Math.cos(a) * 0.115, 0.1); sp.rotation.z = -a; g.add(sp);
  }
  cyl(0.055, 0.04, alloy, 0.1);
  return g;
}
for (const [x, y] of HUBS) for (const side of [1, -1]) {
  const w = wheel(); w.position.set(x, y, side * (W / 2 - 0.13)); if (side < 0) w.rotation.y = Math.PI; car.add(w);
}

/* luces, parrilla, espejos */
const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.4), mat); m.position.set(x, y, z); car.add(m); return m; };
const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d6, emissiveIntensity: 1.3 });
const tailMat = new THREE.MeshStandardMaterial({ color: 0x550000, emissive: 0xff1a10, emissiveIntensity: 1.1 });
for (const z of [0.56, -0.56]) {
  box(0.1, 0.07, 0.4, headMat, P(924, 238)[0], P(924, 238)[1], z);
  box(0.08, 0.07, 0.36, tailMat, P(86, 236)[0], P(86, 236)[1], z);
  const mir = box(0.16, 0.08, 0.12, paint, P(700, 206)[0], P(700, 206)[1] + 0.05, z * 1.62);
  mir.rotation.y = z > 0 ? 0.2 : -0.2;
}
box(0.05, 0.14, 0.86, trim, P(936, 286)[0], P(936, 286)[1], 0);

/* placas con texto en vivo */
const plateCv = document.createElement('canvas'); plateCv.width = 512; plateCv.height = 256;
const plateTex = new THREE.CanvasTexture(plateCv); plateTex.colorSpace = THREE.SRGBColorSpace; plateTex.anisotropy = 4;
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
const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.5, metalness: 0.1 });
for (const [x, y, ry] of [[P(78, 0)[0] - 0.025, P(0, 278)[1], -Math.PI / 2], [P(938, 0)[0] + 0.02, P(0, 296)[1], Math.PI / 2]]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.22), plateMat); m.position.set(x, y, 0); m.rotation.y = ry; car.add(m);
}
document.fonts.load('700 150px "Barlow Condensed"').then(drawPlate, drawPlate); drawPlate();

/* sombra de contacto */
{
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
  const c = cv.getContext('2d'), gr = c.createRadialGradient(128, 64, 4, 128, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(.6, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.scale(1, 1); c.fillStyle = gr; c.fillRect(0, 0, 256, 128); c.restore();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.003; scene.add(m);
}

/* ---------- puntos de servicio ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const HS = {
  mantenimiento: { p: V(...P(830, 210), 0.3), n: V(0.25, 1, 0.3) },
  afinamiento: { p: V(...P(750, 204), -0.32), n: V(0.25, 1, -0.3) },
  frenos: { p: V(HUBS[1][0], HUBS[1][1], W / 2 + 0.02), n: V(0, 0, 1) },
  suspension: { p: V(HUBS[0][0], P(0, 236)[1], W / 2 - 0.02), n: V(0, 0.3, 1) },
  direccion: { p: V(...P(612, 176), 0.34), n: V(1, 0.75, 0.25) },
  embrague: { p: V(...P(620, 290), W / 2 + 0.01), n: V(0, -0.1, 1) },
  glp: { p: V(...P(165, 214), 0), n: V(-0.4, 1, 0) },
  grua: { p: V(P(938, 0)[0] + 0.02, P(0, 300)[1], -0.48), n: V(1, 0, -0.25) },
  diagnostico: { p: V(...P(480, 122), 0), n: V(0, 1, 0) },
};
const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,70,50,1)'); g.addColorStop(.35, 'rgba(255,40,30,.45)'); g.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
const svcs = C.servicios.filter(s => HS[s.id]);
svcs.forEach((s, i) => {
  const h = HS[s.id]; h.n.normalize();
  const b = document.createElement('button'); b.type = 'button'; b.className = 'hs'; b.dataset.id = s.id;
  b.innerHTML = `<span class="dot">${i + 1}</span><span class="lab">${s.nombre}</span>`;
  b.setAttribute('aria-label', `Servicio: ${s.nombre}`);
  b.addEventListener('click', () => window.dispatchEvent(new CustomEvent('cot:toggle', { detail: s.id })));
  hsBox.appendChild(b); h.el = b;
  h.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  h.glow.scale.setScalar(0.9); h.glow.position.copy(h.p); scene.add(h.glow);
});

/* ---------- cámara: encuadre y vuelo hacia un servicio ---------- */
function fitDist() {
  const hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect);
  return Math.max(5.6, 2.8 / Math.tan(hf / 2) + 0.6);
}
let fly = null;
function flyTo(id) {
  const h = HS[id]; if (!h) return;
  /* acimut desde la normal del punto (si apunta hacia arriba, se mantiene el actual); elevación fija de ~26° */
  let az = Math.atan2(h.n.x, h.n.z);
  if (Math.hypot(h.n.x, h.n.z) < 0.5) az = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
  const el = 0.45, dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const tgt = h.p.clone().multiplyScalar(0.3).add(V(0, 0.5, 0)); tgt.y = 0.55;
  fly = { t0: performance.now(), d: 1100, fromP: camera.position.clone(), fromT: controls.target.clone(), toT: tgt, toP: tgt.clone().add(dir.multiplyScalar(fitDist() * 0.9)) };
  controls.autoRotate = false;
}
controls.addEventListener('start', () => { fly = null; controls.autoRotate = false; });

/* ---------- eventos del formulario ---------- */
let selected = new Set();
window.addEventListener('cot:plate', e => { plateText = e.detail || ''; drawPlate(); });
window.addEventListener('cot:sel', e => {
  selected = new Set(e.detail.ids);
  calipers.forEach(c => c.material.emissive.setHex(selected.has('frenos') ? 0x8a0d08 : 0x000000));
  if (e.detail.last) flyTo(e.detail.last);
});

/* ---------- tamaño y bucle ---------- */
function resize() {
  const w = viewer.clientWidth, h = viewer.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  const d = fitDist(); controls.minDistance = d * 0.6; controls.maxDistance = d * 1.6;
  if (!resize.done) { camera.position.set(d * 0.72, d * 0.3, d * 0.62); resize.done = true; }
}
new ResizeObserver(resize).observe(viewer); resize();

let visible = true;
new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(viewer);
const v3 = new THREE.Vector3(), toCam = new THREE.Vector3();
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let running = false;
function start() { if (!running) { running = true; requestAnimationFrame(loop); } }
function loop(now) {
  if (!visible || document.hidden) { running = false; return; }
  if (fly) {
    const t = Math.min(1, (now - fly.t0) / fly.d), k = ease(t);
    camera.position.lerpVectors(fly.fromP, fly.toP, k); controls.target.lerpVectors(fly.fromT, fly.toT, k);
    if (t >= 1) fly = null;
  }
  controls.update();
  renderer.render(scene, camera);
  const w = viewer.clientWidth, h = viewer.clientHeight;
  for (const s of svcs) {
    const hs = HS[s.id], on = selected.has(s.id);
    v3.copy(hs.p).project(camera);
    toCam.copy(camera.position).sub(hs.p).normalize();
    const back = toCam.dot(hs.n) < 0.05;
    hs.el.style.transform = `translate(${(v3.x * .5 + .5) * w - 15}px,${(-v3.y * .5 + .5) * h - 15}px)`;
    hs.el.classList.toggle('back', back); hs.el.classList.toggle('sel', on);
    hs.glow.material.opacity += ((on ? 0.9 : 0) - hs.glow.material.opacity) * 0.15;
  }
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
start();

window.SEFT_3D_OK = true;
document.getElementById('fallback').hidden = true;
window.SEFT_3D = { camera, controls, flyTo, renderer };
window.dispatchEvent(new CustomEvent('cot:ready3d'));
