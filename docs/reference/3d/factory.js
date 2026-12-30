import * as THREE from 'three';
import { OrbitControls } from './lib/OrbitControls.js';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { ICONS } from './icons.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Data: the same sample lots as the dashboard ---------- */
const STAGES = ['Cutting', 'Stitching', 'Washing', 'Quality check', 'Packing', 'Dispatch'];
// id, garment, buyer, cloth, pieces at the start, pieces now, stage, where pieces went missing
const LOTS = [
  ['106', 'Zip hoodie', 'Harbor Basics', 'mustard', 280, 280, 0],
  ['105', 'Kids frock', 'Nila Kids', 'dots', 240, 240, 0],
  ['104', 'Navy polo', 'Harbor Basics', 'navy', 500, 500, 0],
  ['103', 'Check shirt', 'Oak and Thread', 'check', 420, 420, 1],
  ['102', 'Striped tee', 'Nila Kids', 'stripe', 300, 300, 1],
  ['101', 'Denim shirt', 'Oak and Thread', 'denim', 500, 480, 2, 'stitching'],
  ['099', 'Pinstripe shirt', 'Harbor Basics', 'pin', 450, 450, 2],
  ['098', 'Navy chinos', 'Oak and Thread', 'navy', 360, 360, 3],
  ['097', 'Linen kurta', 'Sutra Home', 'linen', 300, 296, 3, 'stitching'],
  ['096', 'Mustard tee', 'Harbor Basics', 'mustard', 600, 592, 4, 'quality check'],
  ['095', 'Check pyjama', 'Sutra Home', 'check', 400, 400, 4],
  ['093', 'Striped shirt', 'Nila Kids', 'stripe', 350, 350, 5],
  ['092', 'Denim skirt', 'Oak and Thread', 'denim', 220, 220, 5]
].map(([id, garment, buyer, cloth, start, count, stage, lostIn]) => ({ id, garment, buyer, cloth, start, count, stage, first: stage, lostIn }));

const SUPERVISORS = ['Ramesh', 'Farida', 'Suresh', 'Lata', 'Imran', 'Devi'];
const ROOM_ICONS = ['cut', 'sew', 'wash', 'check', 'pack', 'truck'];
// Each made-up buyer has a mark: an icon on its own colour.
const BUYERS = { 'Harbor Basics': ['harbor', '#c27a1e'], 'Nila Kids': ['nila', '#c04c78'], 'Oak and Thread': ['oak', '#2f6fc4'], 'Sutra Home': ['sutra', '#7560cf'] };
const svg = (name, color = 'currentColor', extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${ICONS[name]}</svg>`;

/* ---------- Scene ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch {
  $('sum').textContent = 'This browser cannot show 3D.';
  throw new Error('WebGL is not available');
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0f1111');
const camera = new THREE.PerspectiveCamera(26, 1, 1, 400);
const controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, { enableDamping: true, maxPolarAngle: 1.35, minPolarAngle: 0.25, minDistance: 22, maxDistance: 190 });

// Steel and glass need something to reflect.
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;
scene.add(new THREE.HemisphereLight('#eaf3ef', '#4a5450', 0.55));
const sun = new THREE.DirectionalLight('#fff1dc', 1.95);
sun.position.set(-16, 30, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 24, bottom: -24, near: 1, far: 80 });
scene.add(sun);

/* ---------- Small helpers to build with ---------- */
// Lays the cloth pattern on a shape from the side each face looks to, always at the same size.
function wrapCloth(geometry, size = 0.6) {
  const { position: p, normal: n } = geometry.attributes, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    const flat = nx > ny && nx > nz ? [p.getZ(i), p.getY(i)] : ny > nz ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv.set([flat[0] / size, flat[1] / size], i * 2);
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geometry;
}
const mats = {};
const mat = (color) => (mats[color] ??= new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
function add(geometry, material, x, y, z, parent) {
  const mesh = new THREE.Mesh(geometry, typeof material === 'string' ? mat(material) : material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
// Boxes stand on y, not around it.
const box = (w, h, d, color, x, y, z, parent) =>
  add(wrapCloth(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.18)), color, x, y + h / 2, z, parent);
const tube = (r, h, color, x, y, z, parent) => add(new THREE.CylinderGeometry(r, r, h, 24), color, x, y + h / 2, z, parent);

// A flat picture: a round-cornered card with an icon, and a word beside it if there is one.
function decal(w, h, icon, color, word, x, y, z, parent = home) {
  const c = document.createElement('canvas'), k = 256 / h;
  c.width = Math.round(w * k); c.height = 256;
  const g = c.getContext('2d'), map = new THREE.CanvasTexture(c), img = new Image();
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  img.onload = () => {
    const pad = word ? 30 : 0, size = 256 - pad * 2;
    g.fillStyle = color;
    g.beginPath(); g.roundRect(pad, pad, size, size, size * 0.26); g.fill();
    g.drawImage(img, pad + size * 0.19, pad + size * 0.19, size * 0.62, size * 0.62);
    if (word) { g.font = "700 104px 'Mona Sans', system-ui, sans-serif"; g.textBaseline = 'middle'; g.fillText(word, 254, 134, c.width - 270); }
    map.needsUpdate = true;
  };
  img.src = 'data:image/svg+xml,' + encodeURIComponent(svg(icon, '#ffffff').replaceAll(' width="24" height="24"', ' width="192" height="192"'));
  const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.7 }), x, y, z, parent);
  m.castShadow = false;
  return m;
}

function drawCloth(name) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const fill = (color, ...r) => { g.fillStyle = color; g.fillRect(...(r.length ? r : [0, 0, 64, 64])); };
  const twill = (a, b) => {
    fill(a); g.strokeStyle = b; g.lineWidth = 3;
    for (let i = -64; i < 64; i += 8) { g.beginPath(); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); }
  };
  if (name === 'denim') twill('#34528a', '#5578b5');
  if (name === 'navy') twill('#26325c', '#3a4a80');
  if (name === 'mustard') { fill('#d2962b'); for (let i = 0; i < 64; i += 8) fill('#e5b24c', 0, i, 64, 4); }
  if (name === 'stripe') { fill('#f4f1ea'); for (let i = 0; i < 64; i += 16) fill('#b8443a', i, 0, 6, 64); }
  if (name === 'pin') { fill('#edf3f9'); for (let i = 0; i < 64; i += 8) fill('#6d97c2', i, 0, 2, 64); }
  if (name === 'linen') { fill('#dccfb0'); for (let i = 0; i < 64; i += 4) { fill('rgb(120 104 72/.22)', i, 0, 1, 64); fill('rgb(120 104 72/.22)', 0, i, 64, 1); } }
  if (name === 'check') { fill('#e6efe9'); for (let i = 0; i < 64; i += 32) { fill('rgb(20 92 78/.6)', i, 0, 16, 64); fill('rgb(20 92 78/.6)', 0, i, 64, 16); } }
  if (name === 'dots') { fill('#c9567c'); g.fillStyle = '#fff'; for (const [x, y] of [[16, 16], [48, 48], [48, 16], [16, 48]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return { url: c.toDataURL(), material: new THREE.MeshStandardMaterial({ map, roughness: 0.95 }) };
}
const CLOTH = {};
const cloth = (name) => (CLOTH[name] ??= drawCloth(name));

/* ---------- The building ---------- */
const FLOOR = '#b4c0ba', WALL = '#dfe6e1', METAL = '#eef2ef', DARK = '#3c4744', TEAL = '#1d8c7a', WOOD = '#b98d5e', CARD = '#c79a66';
// Work flows right along the back row, then left along the front row. s is the side away from the aisle.
const ROOMS = STAGES.map((name, i) => ({ name, s: i < 3 ? -1 : 1, x: (i < 3 ? i - 1 : 4 - i) * 12.5, z: i < 3 ? -6.7 : 6.7, slots: [null, null, null, null], group: new THREE.Group() }));
let home = scene; // The group that new parts go into.
for (const r of ROOMS) scene.add(r.group);
const spins = [];

box(39, 0.6, 24, '#222a28', 0, -0.95, 0, scene);
box(38, 0.3, 4.2, '#4c5855', 0, -0.33, 0, scene);
for (const r of ROOMS) {
  home = r.group;
  box(11.6, 0.4, 8.6, FLOOR, r.x, -0.4, r.z, home);
  if (r.s < 0) box(11.6, 2.5, 0.25, WALL, r.x, 0, r.z - 4.15, home);
  else box(11.6, 0.35, 0.25, WALL, r.x, 0, r.z + 4.15, home);
  for (const side of [-1, 1]) box(0.25, side < 0 && r.s < 0 ? 1.5 : 0.35, 8.4, WALL, r.x + side * 5.7, 0, r.z, home);
}
// The route is a line of stitches.
for (const z of [-0.8, 0.8]) for (let x = -15.6; x < 12.6; x += 1.1) box(0.62, 0.05, 0.13, '#f7ab4a', x, -0.03, z, scene).castShadow = false;
for (let z = -0.35; z < 0.5; z += 0.7) box(0.13, 0.05, 0.4, '#f7ab4a', 13, -0.03, z, scene).castShadow = false;

// Arrows show which way the work goes, and two pads mark where it starts and ends.
for (const z of [-0.8, 0.8]) for (const x of [-14, -6.2, 0.4, 7]) {
  const arrow = add(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 3), '#f7ab4a', x, 0.02, z, scene);
  arrow.rotation.y = z < 0 ? Math.PI / 2 : -Math.PI / 2;
  arrow.castShadow = false;
}
const ENDS = [['Start', 'play', '#6fdcc8', -1], ['End', 'flag', '#f1f4f3', 1]].map(([name, icon, color, side]) => {
  const x = -17.1, z = side * 0.95;
  tube(0.82, 0.1, color, x, -0.03, z, scene);
  tube(0.55, 0.05, '#2a3331', x, 0.06, z, scene);
  tube(0.05, 1.5, color, x, 0, z, scene);
  return { name, icon, at: side < 0 ? new THREE.Vector3(x - 1.2, 1.7, -3.1) : new THREE.Vector3(x - 3.4, 0.2, 2.7) };
});

/* ---------- Models ----------
   Written in models/factory_models.py with sand3d, kept in models.json as GLB files in base64. Every model is packed into one
   mesh per colour, so that the scene stays quick. Parts that move (a drum, a needle) stay on their own. */
const MOVING = ['drum', 'needle'];
const MODELS = {};
let files;
async function load(name) {
  const bytes = Uint8Array.from(atob(files[name]), (c) => c.charCodeAt(0));
  const { scene: root } = await new GLTFLoader().parseAsync(bytes.buffer, '');
  root.updateMatrixWorld(true);
  const parts = {};
  root.traverse((o) => {
    if (!o.isMesh) return;
    let mover = o;
    while (mover && !MOVING.includes(mover.name.split('_')[0])) mover = mover.parent;
    const m = o.material, key = [mover?.name ?? '', m.color.getHexString(), m.roughness, m.metalness, m.opacity, m.emissive.getHexString()].join();
    const part = (parts[key] ??= { mover: mover?.name, at: mover?.matrixWorld, material: m, color: '#' + m.color.getHexString(), list: [] });
    const g = o.geometry.clone();
    for (const extra of Object.keys(g.attributes)) if (!['position', 'normal'].includes(extra)) g.deleteAttribute(extra);
    g.applyMatrix4(mover ? mover.matrixWorld.clone().invert().multiply(o.matrixWorld) : o.matrixWorld);
    part.list.push(g);
  });
  MODELS[name] = Object.values(parts).map(({ list, ...part }) => ({ ...part, geometry: wrapCloth(mergeGeometries(list)) }));
}
try {
  files = await (await fetch('./models.json')).json();
  await Promise.all(Object.keys(files).map(load));
} catch (problem) {
  $('sum').textContent = 'The 3D models did not load. Reload the page to try again.';
  throw problem;
}
// Puts a copy of a model somewhere. Its two placeholder colours become a cloth and a shirt.
function model(name, x, y, z, parent, { fabric, shirt, turn = 0, size = 1 } = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = turn;
  g.scale.setScalar(size);
  g.moving = {};
  for (const part of MODELS[name]) {
    const mesh = new THREE.Mesh(part.geometry, part.color === '#ff00ff' ? cloth(fabric).material : part.color === '#00ff00' ? mat(shirt) : part.material);
    mesh.receiveShadow = true;
    mesh.castShadow = part.material.opacity === 1;
    if (!part.mover) { g.add(mesh); continue; }
    if (!g.moving[part.mover]) {
      g.moving[part.mover] = new THREE.Group();
      g.moving[part.mover].applyMatrix4(part.at);
      g.add(g.moving[part.mover]);
    }
    g.moving[part.mover].add(mesh);
  }
  parent.add(g);
  return g;
}
const mover = (g) => Object.values(g.moving)[0];

function person(x, z, shirt, turn = 0) {
  const p = model('worker', x, 0, z, home, { shirt, turn, size: 1.02 });
  if (!calm) spins.push((t) => { p.rotation.y = turn + Math.sin(t * 1.3 + x * 2) * 0.09; });
}
const table = (w, d, x, z, top = METAL) => {
  box(w, 0.12, d, top, x, 0.88, z, home);
  box(w - 0.2, 0.1, d - 0.2, DARK, x, 0.79, z, home);
  for (const a of [-1, 0, 1]) for (const b of [-1, 1]) box(0.1, 0.82, 0.1, DARK, x + a * (w / 2 - 0.25), 0, z + b * (d / 2 - 0.2), home);
};
{ // Cutting: cloth laid out on long tables, with rolls against the wall
  const { x, z } = ROOMS[0];
  home = ROOMS[0].group;
  for (const [dz, name] of [[-1.9, 'dots'], [0.3, 'mustard']]) {
    table(8.4, 1.45, x + 0.4, z + dz);
    for (let i = 0; i < 3; i++) box(5.6, 0.04, 1.2, cloth(name).material, x - 0.6, 1 + i * 0.04, z + dz, home);
    const roll = model('cloth_roll', x + 3.3, 1.27, z + dz + 1, home, { fabric: name });
    roll.rotation.x = -Math.PI / 2;
    const knife = model('cutter', x + 0.9, 1.12, z + dz + 0.1, home, { size: 1.05 });
    if (!calm) spins.push((t) => { knife.position.x = x - 0.5 + Math.sin(t * 0.5 + dz) * 1.9; });
  }
  ['denim', 'stripe', 'navy', 'check', 'linen', 'mustard', 'pin'].forEach((fabric, i) => model('cloth_roll', x - 4.7 + i * 0.68, 0, z - 3.65, home, { fabric, turn: 0.4 }).rotation.x = -0.06);
  person(x + 1.6, z - 0.75, '#e6c37a', Math.PI);
  person(x - 2.2, z + 1.55, '#8fc7bb', Math.PI);
}
{ // Stitching: two rows of sewing machines
  const { x, z } = ROOMS[1];
  home = ROOMS[1].group;
  for (const [row, dz] of [-2.1, 0.55].entries()) for (let i = 0; i < 4; i++) {
    const mx = x - 3.9 + i * 2.6;
    const station = model('sewing_station', mx, 0, z + dz, home, { fabric: ['dots', 'denim', 'stripe', 'check', 'pin', 'mustard', 'navy', 'linen'][row * 4 + i], turn: Math.PI });
    const needle = mover(station), rest = needle.position.y;
    if (!calm) spins.push((t) => { needle.position.y = rest + Math.sin(t * 15 + i * 2 + row) * 0.045; });
    if ((i + row) % 2 === 0) person(mx + 0.3, z + dz - 0.95, ['#e6c37a', '#8fc7bb', '#c98aa3', '#9fb5da'][i]);
  }
}
{ // Washing: big drums that turn, with clothes inside
  const { x, z } = ROOMS[2];
  home = ROOMS[2].group;
  for (let i = 0; i < 4; i++) {
    const drum = mover(model('washer', x - 4 + i * 2.55, 0, z - 2.75, home));
    ['denim', 'pin', 'stripe', 'dots'].forEach((name, k) => {
      const bit = add(wrapCloth(new THREE.SphereGeometry(0.27, 14, 12)), cloth(name).material, Math.cos(k * 1.5) * 0.28, 0, 0, drum);
      bit.position.set(Math.cos(k * 1.5) * 0.28, 0.66, Math.sin(k * 1.5) * 0.28);
      bit.scale.y = 0.6;
    });
    const rest = drum.quaternion.clone(), axis = new THREE.Vector3(0, 0, 1), turn = new THREE.Quaternion();
    if (!calm) spins.push((t) => { drum.quaternion.copy(turn.setFromAxisAngle(axis, t * (1.7 + i * 0.3))).multiply(rest); });
  }
  person(x + 3.5, z + 0.1, '#8fc7bb', 2.7);
}
{ // Quality check: shirts on a rail, and a lit table
  const { x, z } = ROOMS[3];
  home = ROOMS[3].group;
  for (const rx of [-4.7, 0.9]) { tube(0.05, 2.2, METAL, x + rx, 0, z + 2.7, home); box(0.12, 0.08, 1.1, DARK, x + rx, 0, z + 2.7, home); }
  const rail = tube(0.045, 5.6, METAL, x - 1.9, 0, z + 2.7, home);
  rail.position.y = 2.2; rail.rotation.z = Math.PI / 2;
  ['stripe', 'navy', 'linen', 'denim', 'check', 'mustard', 'dots'].forEach((fabric, i) => {
    const s = model('shirt', x - 4.25 + i * 0.78, 1, z + 2.7, home, { fabric, turn: 0.95 });
    if (!calm) spins.push((t) => { s.rotation.y = 0.95 + Math.sin(t * 0.9 + i) * 0.04; });
  });
  model('light_table', x + 3.5, 0, z + 1.1, home, { turn: Math.PI });
  box(1.1, 0.05, 0.85, cloth('linen').material, x + 3.6, 0.97, z + 1.1, home);
  person(x + 3.4, z + 2.45, '#9fb5da', Math.PI);
}
{ // Packing: boxes ride over the rollers
  const { x, z } = ROOMS[4];
  home = ROOMS[4].group;
  model('conveyor', x, 0, z + 1.2, home);
  for (let i = 0; i < 4; i++) {
    const b = model('carton', x - 3.6 + i * 2.4, 0.93, z + 1.2, home);
    if (!calm) spins.push((t) => { b.position.x = x + 4.2 - ((t * 0.7 + i * 2.1) % 8.4); });
  }
  for (const [bx, by, turn] of [[-4.5, 0, 0], [-3.4, 0, 0.12], [-3.95, 0.66, -0.1], [3.2, 0, 0.2], [4.4, 0, -0.08], [4.35, 0.66, 0.15]]) model('carton', x + bx, by, z + 3.35, home, { turn });
  person(x + 0.6, z + 2.6, '#c98aa3', Math.PI);
}
// One supervisor in every room, by the aisle, in a yellow vest.
ROOMS.forEach((r, i) => {
  const spot = new THREE.Vector3(r.x + 5.2, 0, r.z - r.s * 3.1);
  const boss = model('supervisor', spot.x, 0, spot.z, r.group, { shirt: '#ffd21f', turn: -0.25, size: 1.14 });
  r.boss = { name: SUPERVISORS[i], at: spot.clone().setY(3.2), model: boss };
  if (!calm) spins.push((t) => { boss.rotation.y = -0.25 + Math.sin(t * 0.7 + i) * 0.35; });
});
const truckDoor = new THREE.Vector3();
{ // Dispatch: a truck being loaded
  const { x, z } = ROOMS[5];
  home = ROOMS[5].group;
  const tz = z + 1.75, tx = x - 1.05;
  model('truck', tx, 0, tz, home, { size: 0.93 });
  // The factory's own mark on the side of the truck
  decal(3.5, 1.2, 'marigold', TEAL, 'Marigold', tx + 0.55, 2.0, tz + 1.045);
  for (const [bx, by, bz] of [[4.9, 0, 3.4], [4.9, 0.66, 3.4], [3.8, 0, 3.5]]) model('carton', x + bx, by, z + bz, home, { turn: 0.1 });
  person(x + 4.7, z + 0.75, '#e6c37a', -1.9);
  truckDoor.set(x + 3.9, 0, tz);
}

/* ---------- Carts ---------- */
const carts = [];
const pick = [];
for (const lot of LOTS) {
  const g = new THREE.Group();
  model('cart', 0, 0, 0, g);
  for (let i = 0; i < 4; i++) model('folded', 0.08, 0.42 + i * 0.285, 0, g, { fabric: lot.cloth, turn: (i % 2) * Math.PI });
  const card = decal(0.72, 0.72, BUYERS[lot.buyer][0], BUYERS[lot.buyer][1], '', 0.08, 1.575, 0, g);
  card.rotation.x = -Math.PI / 2;
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2, 2.2, 1.8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 1;
  hit.userData.lot = lot;
  g.add(hit);
  pick.push(hit);
  scene.add(g);
  lot.cart = g;
  carts.push(g);
}
// A room can be clicked too, anywhere on its floor.
const roomHits = ROOMS.map((r, i) => {
  const hit = new THREE.Mesh(new THREE.BoxGeometry(11.8, 1.4, 8.8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(r.x, 0.3, r.z);
  hit.userData.room = i;
  scene.add(hit);
  return hit;
});

/* ---------- The outline, as in Blender ----------
   The hovered and the selected thing are drawn once more, flat, into a small picture: hovered in
   red, selected in green. Around that shape, a shader then draws the line on top of the scene. */
const HOVER = 1, SELECT = 2;
const shapes = new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
const flat = { [HOVER]: new THREE.MeshBasicMaterial({ color: '#ff0000', side: THREE.DoubleSide }), [SELECT]: new THREE.MeshBasicMaterial({ color: '#00ff00', side: THREE.DoubleSide }) };
const line = new THREE.ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false,
  uniforms: { shapes: { value: shapes.texture }, px: { value: new THREE.Vector2() }, hover: { value: new THREE.Color('#ff8a1f') }, select: { value: new THREE.Color('#6fdcc8') } },
  vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D shapes; uniform vec2 px; uniform vec3 hover, select; varying vec2 at;
    void main() {
      vec2 here = texture2D(shapes, at).rg, near = here;
      for (int i = 0; i < 16; i++) {
        float a = float(i) * 0.3927;
        near = max(near, texture2D(shapes, at + vec2(cos(a), sin(a)) * px).rg);
        near = max(near, texture2D(shapes, at + vec2(cos(a), sin(a)) * px * 0.5).rg);
      }
      vec2 edge = clamp(near - here, 0.0, 1.0);
      gl_FragColor = vec4(mix(select, hover, step(0.01, edge.r)), max(edge.r, edge.g));
      #include <colorspace_fragment>
    }`
});
const overlay = new THREE.Scene(), flatCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), line);
sheet.frustumCulled = false;
overlay.add(sheet);
const marked = { [HOVER]: null, [SELECT]: null };
function mark(kind, object) {
  if (marked[kind] === object) return;
  marked[kind]?.traverse((o) => o.layers.disable(kind));
  object?.traverse((o) => o.layers.enable(kind));
  marked[kind] = object;
}
function drawOutline() {
  if (!marked[HOVER] && !marked[SELECT]) return;
  const back = scene.background;
  scene.background = null;
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(shapes);
  renderer.setClearColor('#000000', 0);
  renderer.clear();
  renderer.autoClear = false;
  for (const kind of [SELECT, HOVER]) if (marked[kind]) {
    renderer.clearDepth();
    camera.layers.set(kind);
    scene.overrideMaterial = flat[kind];
    renderer.render(scene, camera);
  }
  scene.overrideMaterial = null;
  scene.background = back;
  camera.layers.set(0);
  renderer.setRenderTarget(null);
  renderer.render(overlay, flatCamera);
  renderer.autoClear = true;
  renderer.shadowMap.autoUpdate = true;
}

const slotAt = (stage, i) => { const r = ROOMS[stage]; return new THREE.Vector3(r.x - 3.9 + i * 2.6, 0, r.z - r.s * 3.05); };

/* ---------- Moving lots ---------- */
let selected = null, room = null, hot = null, playing = !calm, sinceMove = 0, order = 0;

function restart() {
  for (const r of ROOMS) r.slots.fill(null);
  for (const lot of LOTS) {
    lot.stage = lot.first;
    const i = ROOMS[lot.stage].slots.indexOf(null);
    ROOMS[lot.stage].slots[i] = lot;
    lot.path = [];
    lot.loaded = false;
    lot.moved = order++;
    lot.cart.visible = true;
    lot.cart.scale.setScalar(1);
    lot.cart.rotation.y = 0;
    lot.cart.position.copy(slotAt(lot.stage, i));
  }
}
function loadTruck() {
  const { slots } = ROOMS[5];
  const waiting = slots.filter((l) => l && !l.path.length).sort((a, b) => a.moved - b.moved)[0];
  if (!waiting) return false;
  slots[slots.indexOf(waiting)] = null;
  waiting.loaded = true;
  waiting.path = [new THREE.Vector3(truckDoor.x + 0.15, 0, waiting.cart.position.z), truckDoor.clone()];
  if (calm) { waiting.path = []; waiting.cart.visible = false; }
  return true;
}
function canMove(lot) {
  return lot.stage < 5 && !lot.path.length && ROOMS[lot.stage + 1].slots.includes(null);
}
function moveOn(lot) {
  if (!canMove(lot)) return;
  const from = ROOMS[lot.stage].slots, lane = lot.stage < 3 ? -0.8 : 0.8;
  from[from.indexOf(lot)] = null;
  lot.stage++;
  const to = ROOMS[lot.stage].slots, i = to.indexOf(null), end = slotAt(lot.stage, i);
  to[i] = lot;
  lot.moved = order++;
  lot.path = [new THREE.Vector3(lot.cart.position.x, 0, lane), new THREE.Vector3(end.x, 0, lane), end];
  if (calm) { lot.cart.position.copy(end); lot.path = []; }
  if (lot.stage === 5 && !to.includes(null)) loadTruck();
  refresh();
}
function autoStep() {
  const next = LOTS.filter(canMove).sort((a, b) => a.moved - b.moved)[0];
  if (next) moveOn(next);
  else if (LOTS.every((l) => l.stage === 5 && !l.path.length)) { restart(); refresh(); }
}
function drive(lot, dt) {
  let left = dt * 6.5;
  const p = lot.cart.position;
  while (left > 0 && lot.path.length) {
    const to = lot.path[0], d = p.distanceTo(to);
    if (d > 0.01) {
      const want = Math.atan2(-(to.z - p.z), to.x - p.x);
      let turn = want - lot.cart.rotation.y;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      lot.cart.rotation.y += turn * Math.min(1, dt * 12);
    }
    if (d <= left) { p.copy(to); left -= d; lot.path.shift(); } else { p.lerp(to, left / d); left = 0; }
  }
  if (!lot.path.length) {
    if (lot.loaded) lot.cart.visible = false;
    if (lot.stage === 5 && !ROOMS[5].slots.includes(null)) loadTruck();
    refresh();
  }
}

/* ---------- Words on top of the scene ---------- */
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const labels = [];
// Pointing at a word on the page outlines the thing it stands for.
function hoverMarks(e, object) {
  e.onpointerenter = (p) => { if (p.pointerType === 'mouse') hot = object; };
  e.onpointerleave = () => { hot = null; };
}
function logo(buyer) {
  const s = el('span', 'logo');
  s.style.background = BUYERS[buyer][1];
  s.innerHTML = svg(BUYERS[buyer][0]);
  return s;
}
ROOMS.forEach((r, i) => {
  const b = el('button', 'room raised');
  b.type = 'button';
  b.innerHTML = svg(ROOM_ICONS[i]);
  b.append(r.name);
  hoverMarks(b, r.group);
  b.append(r.badge = el('span'));
  b.onclick = () => { selected = null; room = i; refresh(); };
  $('labels').append(b);
  labels.push({ e: b, at: () => new THREE.Vector3(r.x, r.s < 0 ? 3.3 : -0.4, r.s < 0 ? r.z - 4.1 : r.z + 5.6) });
});
ROOMS.forEach((r, i) => {
  const e = el('span', 'boss');
  e.innerHTML = svg('boss');
  e.append(r.boss.name);
  $('labels').append(e);
  labels.push({ e, at: () => r.boss.at });
});
for (const end of ENDS) {
  const e = el('span', 'point ' + end.name.toLowerCase());
  e.innerHTML = svg(end.icon);
  e.append(end.name);
  $('labels').append(e);
  labels.push({ e, at: () => end.at });
}
for (const lot of LOTS) if (lot.start > lot.count) {
  const e = el('span', 'tag');
  e.innerHTML = svg('warn');
  e.append(lot.start - lot.count + ' short');
  $('labels').append(e);
  labels.push({ e, lot, at: () => lot.cart.position.clone().setY(2.35) });
}
const swatch = (lot) => { const s = el('span', 'cloth'); s.style.background = `url(${cloth(lot.cloth).url}) center/36px`; return s; };
function closeButton() {
  const x = el('button', 'x');
  x.innerHTML = svg('x');
  x.type = 'button';
  x.setAttribute('aria-label', 'Close');
  x.onclick = () => { selected = room = null; refresh(); };
  return x;
}
function refresh() {
  ROOMS.forEach((r, i) => { r.badge.textContent = LOTS.filter((l) => l.stage === i).length; });
  const sent = LOTS.filter((l) => l.stage === 5).length;
  $('sum').textContent = `${LOTS.length} lots: ${LOTS.length - sent} in production, ${sent} dispatched`;
  $('short').textContent = LOTS.reduce((t, l) => t + l.start - l.count, 0) + ' pieces short';
  $('play').innerHTML = svg(playing ? 'pause' : 'play') + (playing ? 'Pause' : 'Play');
  const panel = $('panel'), top = el('div', 'top'), words = el('div');
  panel.hidden = !selected && room === null;
  hot = null;
  panel.replaceChildren(top);
  makeRoom();
  if (selected) {
    const lot = selected, count = el('p', 'count', `of ${lot.start} pieces`);
    count.prepend(el('span', 'num', lot.count));
    words.append(el('h2', '', 'Lot ' + lot.id), el('p', '', lot.garment));
    top.append(swatch(lot), words, closeButton());
    const buyer = el('p', 'buyer');
    buyer.append(logo(lot.buyer), lot.buyer);
    panel.append(buyer, count);
    if (lot.lostIn) {
      const warn = el('p', 'warn');
      warn.innerHTML = svg('warn');
      warn.append(`${lot.start - lot.count} went missing in ${lot.lostIn}`);
      panel.append(warn);
    }
    const go = el('button', 'go', lot.stage === 5 ? (lot.loaded ? 'On the truck' : 'Ready for the truck') : 'Move to ' + STAGES[lot.stage + 1].toLowerCase());
    go.type = 'button';
    if (lot.stage < 5) go.insertAdjacentHTML('beforeend', svg(ROOM_ICONS[lot.stage + 1]));
    go.disabled = !canMove(lot);
    go.onclick = () => { sinceMove = 0; moveOn(lot); };
    panel.append(go);
    if (lot.stage < 5 && !lot.path.length && go.disabled) panel.append(el('p', 'sub', 'That room is full right now.'));
  } else if (room !== null) {
    const here = LOTS.filter((l) => l.stage === room);
    words.append(el('h2', '', STAGES[room]), el('p', '', here.reduce((t, l) => t + l.count, 0).toLocaleString('en-IN') + ' pieces'));
    const sign = el('span', 'sign');
    sign.innerHTML = svg(ROOM_ICONS[room]);
    top.append(sign, words, closeButton());
    const boss = el('p', 'buyer');
    const badge = el('span', 'logo vest');
    badge.innerHTML = svg('boss');
    boss.append(badge, SUPERVISORS[room] + ', supervisor');
    hoverMarks(boss, ROOMS[room].boss.model);
    panel.append(boss);
    for (const lot of here) {
      const row = el('button', 'row');
      row.type = 'button';
      hoverMarks(row, lot.cart);
      row.append(swatch(lot), el('span', '', `Lot ${lot.id}, ${lot.garment}`), el('span', 'sub', lot.count));
      row.onclick = () => { selected = lot; refresh(); };
      panel.append(row);
    }
    if (!here.length) panel.append(el('p', 'count', 'No lots here right now.'));
  }
}

/* ---------- Camera ---------- */
function resetView() {
  camera.clearViewOffset();
  camera.aspect = innerWidth / innerHeight;
  const tall = camera.aspect < 0.9; // On a phone, look along the building so that it fills the screen.
  const dir = (tall ? new THREE.Vector3(1, 1.25, 0.3) : new THREE.Vector3(0.42, 0.86, 1)).normalize(), v = new THREE.Vector3();
  controls.target.set(0, 0, 0.6);
  const topRoom = 1 - 2 * (tall ? 120 : 84) / innerHeight, lowRoom = -1 + 2 * 84 / innerHeight;
  for (let d = 30; d < 185; d += 1) {
    camera.position.copy(controls.target).addScaledVector(dir, d);
    camera.lookAt(controls.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const fits = [-19.5, 19.5].every((x) => [-12, 13].every((z) => [0, 3.4].every((y) => {
      v.set(x, z > 0 ? 0 : y, z).project(camera);
      return Math.abs(v.x) < (tall ? 0.7 : 0.95) && v.y < topRoom && v.y > lowRoom;
    })));
    if (fits) break;
  }
  controls.update();
  makeRoom();
}
// Slide the picture aside, so the open panel covers no room.
function makeRoom() {
  if (!$('panel').hidden && innerWidth > 900) camera.setViewOffset(innerWidth, innerHeight, 150, -10, innerWidth, innerHeight);
  else camera.clearViewOffset();
}
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  const dpr = renderer.getPixelRatio();
  shapes.setSize(innerWidth * dpr, innerHeight * dpr);
  line.uniforms.px.value.set(2.6 / innerWidth, 2.6 / innerHeight);
  resetView();
}
addEventListener('resize', resize);
$('view').onclick = resetView;
$('play').onclick = () => { playing = !playing; refresh(); };

/* ---------- Clicking a cart ---------- */
const ray = new THREE.Raycaster();
let down = null;
// What is under the pointer: a cart first, or else a room.
const under = (e) => {
  ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
  return (ray.intersectObjects(pick.filter((h) => h.parent.visible))[0] ?? ray.intersectObjects(roomHits)[0])?.object.userData ?? {};
};
renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; hot = null; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const hit = under(e);
  if (hit.lot) { selected = hit.lot; room = null; refresh(); }
  else if (hit.room !== undefined) { selected = null; room = hit.room; refresh(); }
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.buttons || e.pointerType !== 'mouse') return;
  const hit = under(e);
  hot = hit.lot?.cart ?? ROOMS[hit.room]?.group ?? null;
  renderer.domElement.style.cursor = hot ? 'pointer' : '';
});
renderer.domElement.addEventListener('pointerleave', () => { hot = null; });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { selected = room = null; refresh(); } });

/* ---------- Every frame ---------- */
let last = performance.now(), clock = 0;
const v = new THREE.Vector3();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (playing) {
    clock += dt;
    sinceMove += dt;
    for (const spin of spins) spin(clock);
    if (sinceMove > 1.9) { sinceMove = 0; autoStep(); }
  }
  for (const lot of LOTS) if (lot.path.length) drive(lot, dt);
  controls.update();
  renderer.render(scene, camera);
  mark(HOVER, hot);
  mark(SELECT, selected ? selected.cart : room !== null ? ROOMS[room].group : null);
  drawOutline();
  for (const l of labels) {
    v.copy(l.at()).project(camera);
    // A word at the edge of a small screen stays readable, as long as its place is in sight.
    const half = l.e.offsetWidth / 2 + 8;
    let sx = ((v.x + 1) / 2) * innerWidth;
    if (sx > 0 && sx < innerWidth) sx = Math.min(innerWidth - half, Math.max(half, sx));
    l.e.style.visibility = l.lot && !l.lot.cart.visible ? 'hidden' : '';
    l.e.style.transform = `translate(${sx}px,${((1 - v.y) / 2) * innerHeight}px) translate(-50%,-50%)`;
  }
  requestAnimationFrame(frame);
}
$('view').insertAdjacentHTML('afterbegin', svg('reset'));
$('mark').innerHTML = svg('marigold');
restart();
refresh();
resize();
requestAnimationFrame(frame);
