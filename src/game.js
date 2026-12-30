import * as THREE from "../vendor/three.module.js";

const $ = (selector) => document.querySelector(selector);
const sceneHost = $("#scene");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#3b4050");
scene.fog = new THREE.FogExp2("#73717b", 0.012);
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(240, 40, 24),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `varying vec3 vDirection; void main() { vDirection = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vDirection; void main() { float h = clamp(normalize(vDirection).y * 0.5 + 0.5, 0.0, 1.0); float dusk = exp(-pow((h - 0.47) * 11.0, 2.0)); vec3 upper = vec3(0.045, 0.075, 0.12); vec3 lower = vec3(0.28, 0.27, 0.36); vec3 color = mix(lower, upper, smoothstep(0.36, 0.84, h)); color += vec3(0.35, 0.15, 0.09) * dusk; gl_FragColor = vec4(color, 1.0); }`,
  }),
);
scene.add(sky);

const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 420);
camera.position.set(0, 5.2, 9.2);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.outputColorSpace = THREE.SRGBColorSpace;
sceneHost.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight("#b5c9d4", "#262632", 2.0);
scene.add(hemi);
const moon = new THREE.DirectionalLight("#b7c8df", 2.8);
moon.position.set(-11, 20, 7);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -18; moon.shadow.camera.right = 18;
moon.shadow.camera.top = 20; moon.shadow.camera.bottom = -12;
moon.shadow.bias = -0.00025;
moon.shadow.radius = 5;
scene.add(moon);
const sunset = new THREE.PointLight("#ee956c", 185, 90, 2);
sunset.position.set(6, 9, -72);
scene.add(sunset);

const mats = {
  asphalt: new THREE.MeshStandardMaterial({ color: "#283039", roughness: 0.23, metalness: 0.24 }),
  sidewalk: new THREE.MeshStandardMaterial({ color: "#46464a", roughness: 0.8 }),
  concrete: new THREE.MeshStandardMaterial({ color: "#55545a", roughness: 0.82 }),
  dark: new THREE.MeshStandardMaterial({ color: "#10191f", roughness: 0.42, metalness: 0.55 }),
  trim: new THREE.MeshStandardMaterial({ color: "#9cb4b7", roughness: 0.38, metalness: 0.72 }),
  window: new THREE.MeshStandardMaterial({ color: "#6d9ca0", emissive: "#274a53", emissiveIntensity: 0.8, roughness: 0.3, metalness: 0.45 }),
  windowLit: new THREE.MeshStandardMaterial({ color: "#e5bd8a", emissive: "#f29d57", emissiveIntensity: 1.8, roughness: 0.28 }),
  gold: new THREE.MeshStandardMaterial({ color: "#ffd48a", emissive: "#e6953c", emissiveIntensity: 1.35, metalness: 0.72, roughness: 0.22 }),
  suit: new THREE.MeshStandardMaterial({ color: "#263c43", roughness: 0.71, metalness: 0.08 }),
  coat: new THREE.MeshStandardMaterial({ color: "#a94e37", roughness: 0.72, metalness: 0.05 }),
  pants: new THREE.MeshStandardMaterial({ color: "#20242b", roughness: 0.8 }),
  skin: new THREE.MeshStandardMaterial({ color: "#bc8067", roughness: 0.73 }),
  hair: new THREE.MeshStandardMaterial({ color: "#171c24", roughness: 0.85 }),
  shoe: new THREE.MeshStandardMaterial({ color: "#c5e1d7", roughness: 0.42, metalness: 0.22 }),
  cone: new THREE.MeshStandardMaterial({ color: "#db7045", roughness: 0.64 }),
  car: new THREE.MeshStandardMaterial({ color: "#61716e", metalness: .66, roughness: .26 }),
  power: new THREE.MeshStandardMaterial({ color: "#b6ffe0", emissive: "#47d89e", emissiveIntensity: 1.4, metalness: .55, roughness: .23 }),
};

function box(parent, size, material, position, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  if (opts.rotation) mesh.rotation.set(...opts.rotation);
  if (opts.cast !== false) mesh.castShadow = true;
  mesh.receiveShadow = opts.receive !== false;
  parent.add(mesh);
  return mesh;
}
function cylinder(parent, radiusTop, radiusBottom, height, material, position, segments = 12) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const world = new THREE.Group();
scene.add(world);
box(world, [13, 0.24, 450], mats.asphalt, [0, -0.24, -182], { cast: false });
box(world, [2.4, 0.38, 450], mats.sidewalk, [-7.65, -0.18, -182], { cast: false });
box(world, [2.4, 0.38, 450], mats.sidewalk, [7.65, -0.18, -182], { cast: false });
const roadMarkMaterial = new THREE.MeshStandardMaterial({ color: "#9faaa6", emissive: "#617879", emissiveIntensity: 0.4, roughness: 0.5 });
const roadMarks = [];
for (let i = 0; i < 42; i++) {
  for (const x of [-2.15, 2.15]) {
    const mark = box(world, [0.07, 0.018, 2.7], roadMarkMaterial, [x, -0.105, -i * 10 - 2], { cast: false });
    roadMarks.push(mark);
  }
}
for (const x of [-6.25, 6.25]) {
  box(world, [0.08, 0.035, 450], new THREE.MeshStandardMaterial({ color: "#b98763", emissive: "#9c573a", emissiveIntensity: 0.37 }), [x, -0.1, -182], { cast: false });
}

const city = new THREE.Group();
world.add(city);
const buildingMats = ["#343b47", "#44424a", "#323e49", "#4b4243", "#3a3f4a"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, metalness: 0.12 }));
const windowGeo = new THREE.PlaneGeometry(0.55, 0.82);
const windowDummy = new THREE.Object3D();
const buildingRows = [];
for (let row = 0; row < 31; row++) {
  const z = -row * 12 - 15;
  for (const side of [-1, 1]) {
    const width = 4.8 + Math.random() * 5.5;
    const height = 13 + Math.random() * 29;
    const x = side * (11.4 + width * 0.5);
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    city.add(group);
    const body = box(group, [width, height, 9 + Math.random() * 2], buildingMats[Math.floor(Math.random() * buildingMats.length)], [0, height / 2 - 0.1, 0]);
    body.receiveShadow = true;
    const floors = Math.floor(height / 2.2);
    const cols = Math.max(2, Math.floor(width / 1.4));
    const windowCapacity = floors * cols;
    const darkWindows = new THREE.InstancedMesh(windowGeo, mats.window, windowCapacity);
    const litWindows = new THREE.InstancedMesh(windowGeo, mats.windowLit, windowCapacity);
    darkWindows.castShadow = litWindows.castShadow = false;
    darkWindows.receiveShadow = litWindows.receiveShadow = false;
    let darkCount = 0, litCount = 0;
    for (let floor = 0; floor < floors; floor++) {
      for (let col = 0; col < cols; col++) {
        if (Math.random() < 0.22) continue;
        const xw = -width / 2 + ((col + 0.5) * width) / cols;
        const yw = 1.3 + floor * 2.15;
        windowDummy.position.set(xw, yw, 4.52);
        windowDummy.updateMatrix();
        if (Math.random() < 0.24) litWindows.setMatrixAt(litCount++, windowDummy.matrix);
        else darkWindows.setMatrixAt(darkCount++, windowDummy.matrix);
      }
    }
    darkWindows.count = darkCount;
    litWindows.count = litCount;
    group.add(darkWindows, litWindows);
    const roof = box(group, [width + 0.25, 0.35, 9.3], mats.dark, [0, height, 0], { cast: false });
    if (Math.random() > 0.65) cylinder(group, 0.05, 0.05, 3.5, mats.trim, [0, height + 1.9, 0], 8);
    buildingRows.push({ group, z, cycle: 372 });
  }
}

const props = new THREE.Group();
world.add(props);
const streetLights = [];
for (let i = 0; i < 20; i++) {
  const z = -i * 19 - 8;
  for (const side of [-1, 1]) {
    const x = side * (7.2 + (i % 3) * 0.35);
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    props.add(g);
    cylinder(g, 0.07, 0.11, 6.2, mats.dark, [0, 3.1, 0], 10);
    cylinder(g, 0.045, 0.045, 1.9, mats.dark, [-side * 0.83, 6, 0], 8).rotation.z = side * Math.PI / 2;
    box(g, [0.52, 0.18, 0.34], mats.gold, [-side * 1.55, 5.95, 0]);
    const lamp = new THREE.PointLight("#ffc98d", 76, 15, 2);
    lamp.position.set(-side * 1.55, 5.85, 0);
    g.add(lamp);
    streetLights.push({ group: g, z, cycle: 380 });
  }
}
const trees = [];
const leafMat = new THREE.MeshStandardMaterial({ color: "#263b3a", roughness: 0.9 });
for (let i = 0; i < 26; i++) {
  for (const side of [-1, 1]) {
    const z = -i * 15 - 10;
    const g = new THREE.Group();
    g.position.set(side * (9 + Math.random() * 2), 0, z);
    props.add(g);
    cylinder(g, 0.14, 0.24, 3.2, new THREE.MeshStandardMaterial({ color: "#40372e" }), [0, 1.6, 0], 8);
    for (let j = 0; j < 5; j++) {
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + Math.random() * 0.48, 1), leafMat);
      crown.position.set((Math.random() - .5) * .8, 3.1 + Math.random() * 1.3, (Math.random() - .5) * .8);
      crown.castShadow = true;
      g.add(crown);
    }
    trees.push({ group: g, z, cycle: 390 });
  }
}

const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0, 1.3);
const runner = new THREE.Group();
player.add(runner);
const hip = new THREE.Group();
hip.position.y = 1.0;
runner.add(hip);
const torso = box(hip, [0.61, 0.75, 0.34], mats.coat, [0, 0.43, 0]);
box(hip, [0.64, 0.1, 0.36], mats.dark, [0, 0.09, 0]);
box(hip, [0.52, 0.07, 0.365], mats.gold, [0, 0.61, 0]);
box(hip, [0.1, 0.23, 0.02], mats.shoe, [0.19, 0.47, 0.18], { cast: false });
cylinder(hip, 0.105, 0.105, 0.09, mats.skin, [0, 0.88, 0], 12);
const head = new THREE.Group();
head.position.set(0, 1.12, 0.015);
hip.add(head);
const face = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 16), mats.skin);
face.scale.set(0.83, 1.14, 0.88);
face.castShadow = true;
head.add(face);
const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.239, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), mats.hair);
hairCap.scale.set(0.88, 1.08, 0.9);
hairCap.position.set(0, 0.07, -0.016);
head.add(hairCap);
const pony = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mats.hair);
pony.scale.set(0.85, 1.6, 0.75);
pony.position.set(0, 0.17, -0.2);
head.add(pony);
const eyeMat = new THREE.MeshStandardMaterial({ color: "#111820", roughness: 0.4 });
for (const x of [-0.08, 0.08]) {
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), eyeMat);
  eye.position.set(x, 0.025, 0.195);
  head.add(eye);
}
const limbs = [];
function makeLimb(parent, upperLength, lowerLength, width, material, isArm = false) {
  const joint = new THREE.Group();
  parent.add(joint);
  const upper = cylinder(joint, width * 0.44, width * 0.5, upperLength, material, [0, -upperLength / 2, 0], 10);
  const pivot = new THREE.Group();
  pivot.position.y = -upperLength;
  joint.add(pivot);
  cylinder(pivot, width * 0.34, width * 0.42, lowerLength, material, [0, -lowerLength / 2, 0], 10);
  const end = box(pivot, [width * 0.74, 0.13, 0.27], isArm ? mats.skin : mats.shoe, [0, -lowerLength + 0.01, 0.09]);
  return { joint, pivot };
}
for (const side of [-1, 1]) {
  const leg = makeLimb(hip, 0.55, 0.54, 0.25, mats.pants);
  leg.joint.position.set(side * 0.18, 0.05, 0);
  limbs.push({ ...leg, kind: "leg", side });
  const arm = makeLimb(hip, 0.46, 0.4, 0.17, mats.coat, true);
  arm.joint.position.set(side * 0.37, 0.77, 0);
  limbs.push({ ...arm, kind: "arm", side });
}
const backpack = box(hip, [0.4, 0.49, 0.19], mats.dark, [0, 0.48, -0.25]);
box(hip, [0.27, 0.08, 0.03], mats.gold, [0, 0.53, -0.355], { cast: false });
const playerLight = new THREE.PointLight("#f4a26a", 9, 5, 2);
playerLight.position.set(0, 2.2, 0);
player.add(playerLight);

const obstacleGroup = new THREE.Group();
scene.add(obstacleGroup);
const obstacles = [];
const collectibles = [];
const pickups = [];
const rowObjects = [];
const coinGeo = new THREE.TorusGeometry(0.25, 0.075, 8, 18);
const coinMat = new THREE.MeshStandardMaterial({ color: "#ffe0a2", emissive: "#e79132", emissiveIntensity: 1.5, metalness: 0.78, roughness: 0.2 });
const laneX = [-3.35, 0, 3.35];
const powerTypes = ["SHIELD", "MAGNET", "DOUBLE"];
let state = "ready";
let lane = 1;
let jumpVelocity = 0;
let isJumping = false;
let slideTimer = 0;
let invincible = 0;
let magnetTimer = 0;
let doubleTimer = 0;
let distance = 0;
let score = 0;
let coins = 0;
let speed = 13.2;
let spawnDistance = 25;
let time = 0;
let soundEnabled = true;
let audio;
let ambience;
let footstepTimer = 0;
let rain;
let rainVelocities;
const bestKey = "afterglow-best";
let best = Number(localStorage.getItem(bestKey) || 0);
$("#best-inline").textContent = String(best).padStart(6, "0");

function makeObstacle(type, x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  if (type === "barrier") {
    box(group, [2.5, 0.92, 0.5], mats.concrete, [0, 0.46, 0]);
    for (let j = -1; j <= 1; j++) box(group, [0.39, 0.96, 0.54], mats.gold, [j * 0.72, 0.46, 0.01], { rotation: [0, 0, -0.38] });
  } else if (type === "gate") {
    box(group, [2.8, 0.22, 0.38], mats.gold, [0, 1.65, 0]);
    for (const xx of [-1.25, 1.25]) box(group, [0.18, 1.65, 0.25], mats.trim, [xx, 0.82, 0]);
    box(group, [2.25, 0.14, 0.46], mats.dark, [0, 1.42, 0]);
  } else if (type === "cone") {
    cylinder(group, 0.03, 0.34, 0.79, mats.cone, [0, 0.4, 0], 9);
    cylinder(group, 0.18, 0.18, 0.08, mats.concrete, [0, 0.08, 0], 10);
    cylinder(group, 0.22, 0.22, 0.11, mats.shoe, [0, 0.46, 0], 10);
  } else {
    const bus = type === "bus";
    const car = new THREE.Group();
    box(car, [bus ? 2.75 : 2.3, bus ? 2.8 : 1.25, bus ? 5.3 : 3.8], bus ? mats.window : mats.car, [0, bus ? 1.5 : 0.79, 0]);
    box(car, [bus ? 2.53 : 1.86, bus ? 1.3 : 0.62, 0.04], mats.windowLit, [0, bus ? 2.15 : 1.02, 2.02], { cast: false });
    box(car, [bus ? 2.53 : 1.86, bus ? 1.18 : 0.55, 0.04], mats.window, [0, bus ? 2.15 : 1.02, -2.02], { cast: false });
    for (const xx of [-1, 1]) for (const zz of (bus ? [-1.8, 1.8] : [-1.1, 1.1])) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .18, 12), mats.dark);
      wheel.rotation.z = Math.PI / 2; wheel.position.set(xx * (bus ? 1.35 : 1.12), .42, zz); wheel.castShadow = true; car.add(wheel);
    }
    for (const xx of [-.7, .7]) box(car, [.35, .18, .07], mats.gold, [xx, bus ? .3 : .63, 2.05], { cast: false });
    group.add(car);
    group.userData.type = type;
  }
  group.userData.type = type;
  obstacleGroup.add(group);
  obstacles.push(group);
  rowObjects.push(group);
}
function makeCoin(x, z, kind = "coin") {
  const coin = new THREE.Mesh(kind === "coin" ? coinGeo : new THREE.IcosahedronGeometry(.35, 1), kind === "coin" ? coinMat : mats.power);
  coin.position.set(x, kind === "coin" ? 1.25 : 1.45, z);
  coin.rotation.x = Math.PI / 2;
  coin.castShadow = true;
  coin.userData.kind = kind;
  obstacleGroup.add(coin);
  (kind === "coin" ? collectibles : pickups).push(coin);
  rowObjects.push(coin);
}
function clearWorldItems() {
  for (const item of rowObjects) {
    obstacleGroup.remove(item);
    disposeItem(item);
  }
  obstacles.length = collectibles.length = pickups.length = rowObjects.length = 0;
}
function disposeItem(item) {
  item.traverse((child) => {
    if (child.geometry && child.geometry !== coinGeo) child.geometry.dispose();
  });
}
function retireItem(item, list, index) {
  obstacleGroup.remove(item);
  disposeItem(item);
  list.splice(index, 1);
  const rowIndex = rowObjects.indexOf(item);
  if (rowIndex !== -1) rowObjects.splice(rowIndex, 1);
}
function spawnRow(z) {
  const blocked = new Set();
  const count = Math.random() < 0.32 ? 2 : 1;
  while (blocked.size < count) blocked.add(Math.floor(Math.random() * 3));
  const types = ["car", "barrier", "gate", "cone", "bus"];
  for (const l of blocked) {
    const roll = Math.random();
    const type = roll < .33 ? "barrier" : roll < .51 ? "gate" : roll < .68 ? "cone" : roll < .91 ? "car" : "bus";
    makeObstacle(type, laneX[l], z);
  }
  const open = [0, 1, 2].filter((l) => !blocked.has(l));
  const coinLane = open[Math.floor(Math.random() * open.length)];
  for (let i = 0; i < 4; i++) makeCoin(laneX[coinLane], z - 1.2 - i * 1.35);
  if (Math.random() < .18) makeCoin(laneX[open[0]], z - 7, powerTypes[Math.floor(Math.random() * powerTypes.length)]);
}

const rainCount = 1300;
const rainGeo = new THREE.BufferGeometry();
const rainPositions = new Float32Array(rainCount * 3);
rainVelocities = new Float32Array(rainCount);
for (let i = 0; i < rainCount; i++) {
  rainPositions[i * 3] = (Math.random() - .5) * 48;
  rainPositions[i * 3 + 1] = Math.random() * 23;
  rainPositions[i * 3 + 2] = -Math.random() * 70 + 12;
  rainVelocities[i] = 9 + Math.random() * 13;
}
rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: "#b7d1dc", size: .035, transparent: true, opacity: .53, sizeAttenuation: true }));
scene.add(rain);

function sound(freq = 440, duration = .09, type = "sine", volume = .045) {
  if (!soundEnabled) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, audio.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(50, freq * .65), audio.currentTime + duration);
    gain.gain.setValueAtTime(volume, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
    osc.connect(gain); gain.connect(audio.destination); osc.start(); osc.stop(audio.currentTime + duration);
  } catch { /* Audio is optional when browser policy blocks it. */ }
}
function startAmbience() {
  if (!soundEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  audio ||= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  if (ambience) return;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0, audio.currentTime);
  gain.gain.linearRampToValueAtTime(.018, audio.currentTime + 1.1);
  gain.connect(audio.destination);
  const oscillators = [110, 164.81, 220].map((frequency, index) => {
    const oscillator = audio.createOscillator();
    const voice = audio.createGain();
    oscillator.type = index === 1 ? "triangle" : "sine";
    oscillator.frequency.value = frequency;
    voice.gain.value = [0.19, 0.12, 0.08][index];
    oscillator.connect(voice); voice.connect(gain); oscillator.start();
    return oscillator;
  });
  ambience = { gain, oscillators };
}
function stopAmbience() {
  if (!ambience || !audio) return;
  const active = ambience;
  ambience = null;
  active.gain.gain.cancelScheduledValues(audio.currentTime);
  active.gain.gain.setTargetAtTime(0, audio.currentTime, .12);
  for (const oscillator of active.oscillators) oscillator.stop(audio.currentTime + .7);
}
function showToast(message) {
  const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
  clearTimeout(showToast.timeout); showToast.timeout = setTimeout(() => toast.classList.remove("show"), 1200);
}
function powerName(name) {
  if (name === "SHIELD") { invincible = 8; playerLight.color.set("#9cffd0"); }
  else if (name === "MAGNET") magnetTimer = 8;
  else doubleTimer = 8;
  $("#powerup-name").textContent = name;
  $("#powerup").hidden = false;
  sound(680, .22, "sine", .07);
  showToast(`${name} ACTIVE`);
}
function updatePowerupUI() {
  const remaining = Math.max(invincible, magnetTimer, doubleTimer);
  $("#powerup").hidden = remaining <= 0;
  if (remaining > 0) $("#powerup-time").textContent = `ACTIVE · ${remaining.toFixed(1)}s`;
  if (remaining <= 0) playerLight.color.set("#f4a26a");
}
function updateHud() {
  $("#distance").textContent = String(Math.floor(distance)).padStart(3, "0");
  $("#score").textContent = String(Math.floor(score)).padStart(6, "0");
  $("#coins").textContent = coins;
}
function setScreen(name) {
  $("#start-screen").hidden = name !== "ready";
  $("#pause-screen").hidden = name !== "paused";
  $("#gameover-screen").hidden = name !== "over";
  $("#hud").hidden = name !== "running";
  $("#pause-button").hidden = name !== "running";
}
function startGame() {
  clearWorldItems();
  lane = 1; player.position.x = 0; player.position.y = 0;
  jumpVelocity = 0; isJumping = false; slideTimer = 0; invincible = magnetTimer = doubleTimer = 0;
  distance = score = coins = 0; speed = 13.2; spawnDistance = 22;
  footstepTimer = 0;
  setScreen("running"); state = "running"; updateHud();
  sound(440, .17, "triangle", .05);
  startAmbience();
}
function pauseGame() {
  if (state !== "running") return;
  state = "paused"; setScreen("paused"); stopAmbience(); sound(330, .13);
}
function resumeGame() {
  if (state !== "paused") return;
  state = "running"; setScreen("running"); startAmbience(); sound(520, .12);
}
function endGame() {
  if (state !== "running") return;
  stopAmbience();
  state = "over";
  best = Math.max(best, Math.floor(score));
  localStorage.setItem(bestKey, String(best));
  $("#best-inline").textContent = String(best).padStart(6, "0");
  $("#final-score").textContent = String(Math.floor(score)).padStart(6, "0");
  $("#best-score").textContent = String(best).padStart(6, "0");
  $("#final-coins").textContent = coins;
  $("#run-summary").textContent = `You made it ${Math.floor(distance)} meters. The night is still young.`;
  setScreen("over");
  sound(115, .42, "sawtooth", .055);
}
function moveLane(direction) {
  if (state !== "running") return;
  lane = THREE.MathUtils.clamp(lane + direction, 0, 2);
  sound(300 + lane * 60, .06, "triangle", .025);
}
function jump() {
  if (state !== "running" || isJumping || slideTimer > 0) return;
  isJumping = true; jumpVelocity = 8.1; sound(510, .1, "triangle", .035);
}
function slide() {
  if (state !== "running" || isJumping) return;
  slideTimer = .74; sound(210, .12, "sawtooth", .025);
}
function action(key) {
  if (key === "ArrowLeft" || key === "a") moveLane(-1);
  else if (key === "ArrowRight" || key === "d") moveLane(1);
  else if (key === "ArrowUp" || key === "w" || key === " ") jump();
  else if (key === "ArrowDown" || key === "s") slide();
}
window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(event.key)) event.preventDefault();
  if (event.key === "Escape" || event.key.toLowerCase() === "p") state === "running" ? pauseGame() : resumeGame();
  else if (event.key === "Enter" && (state === "ready" || state === "over")) startGame();
  else action(event.key.length === 1 ? event.key.toLowerCase() : event.key);
});
let touchStart = null;
sceneHost.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0]; touchStart = { x: touch.clientX, y: touch.clientY, t: performance.now() };
}, { passive: true });
sceneHost.addEventListener("touchend", (event) => {
  if (!touchStart) return;
  const touch = event.changedTouches[0], dx = touch.clientX - touchStart.x, dy = touch.clientY - touchStart.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) jump();
  else if (Math.abs(dx) > Math.abs(dy)) moveLane(dx > 0 ? 1 : -1);
  else dy < 0 ? jump() : slide();
  touchStart = null;
}, { passive: true });
$("#start-button").addEventListener("click", startGame);
$("#restart-button").addEventListener("click", startGame);
$("#pause-button").addEventListener("click", pauseGame);
$("#resume-button").addEventListener("click", resumeGame);
$("#pause-restart").addEventListener("click", startGame);
$("#sound-toggle").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  $("#sound-icon").textContent = soundEnabled ? "♫" : "♪";
  $("#sound-toggle").setAttribute("aria-label", soundEnabled ? "Mute sound" : "Enable sound");
  if (soundEnabled) { sound(520, .1); if (state === "running") startAmbience(); }
  else stopAmbience();
});

function update(dt) {
  time += dt;
  const scenerySpeed = state === "running" ? speed : state === "paused" ? 0 : 2.2;
  const positions = rain.geometry.attributes.position.array;
  for (let i = 0; i < rainCount; i++) {
    positions[i * 3 + 1] -= rainVelocities[i] * dt;
    positions[i * 3] += dt * 1.2;
    if (positions[i * 3 + 1] < 0) {
      positions[i * 3 + 1] = 20 + Math.random() * 6;
      positions[i * 3] = (Math.random() - .5) * 48;
      positions[i * 3 + 2] = -Math.random() * 70 + 12;
    }
  }
  rain.geometry.attributes.position.needsUpdate = true;
  sunset.intensity = 175 + Math.sin(time * .35) * 18;
  for (const mark of roadMarks) {
    mark.position.z += scenerySpeed * dt;
    if (mark.position.z > 8) mark.position.z -= 420;
  }
  for (const item of [...buildingRows, ...streetLights, ...trees]) {
    item.group.position.z += scenerySpeed * dt * .64;
    if (item.group.position.z > 25) item.group.position.z -= item.cycle;
  }
  if (state === "running") {
    const currentSpeed = speed;
    speed = Math.min(24, 13.2 + distance * .018);
    const movement = speed * dt;
    distance += movement;
    score += movement * (doubleTimer > 0 ? 2 : 1);
    spawnDistance -= movement;
    if (spawnDistance <= 0) {
      spawnRow(-82);
      spawnDistance = 10.5 + Math.random() * 5;
    }
    footstepTimer -= dt;
    if (footstepTimer <= 0 && !isJumping && slideTimer <= 0) {
      sound(76 + Math.random() * 18, .055, "triangle", .018);
      footstepTimer = Math.max(.2, .37 - speed * .004);
    }
    player.position.x = THREE.MathUtils.damp(player.position.x, laneX[lane], 13, dt);
    runner.position.y = slideTimer > 0 ? -0.48 : (isJumping ? 0 : Math.sin(time * speed * .65) * .035);
    if (isJumping) {
      player.position.y += jumpVelocity * dt;
      jumpVelocity -= 20 * dt;
      if (player.position.y <= 0) { player.position.y = 0; isJumping = false; sound(130, .035, "triangle", .012); }
    }
    if (slideTimer > 0) {
      slideTimer = Math.max(0, slideTimer - dt);
      runner.rotation.x = THREE.MathUtils.damp(runner.rotation.x, -.58, 12, dt);
    } else runner.rotation.x = THREE.MathUtils.damp(runner.rotation.x, 0, 12, dt);
    for (const limb of limbs) {
      const phase = time * (speed * .77) + (limb.kind === "arm" ? Math.PI : 0) + (limb.side < 0 ? Math.PI : 0);
      limb.joint.rotation.x = slideTimer > 0 ? (limb.kind === "leg" ? -.15 : -1.05) : isJumping ? (limb.kind === "leg" ? .55 : -.85) : Math.sin(phase) * (limb.kind === "leg" ? .76 : .57);
      limb.pivot.rotation.x = slideTimer > 0 ? .8 : Math.max(0, Math.sin(phase + .5)) * (limb.kind === "leg" ? 1.0 : .3);
    }
    for (const group of [...obstacles, ...collectibles, ...pickups]) {
      group.position.z += movement;
      if (group.userData.kind !== undefined) group.rotation.y += dt * 2.5;
    }
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obstacle = obstacles[i];
      if (obstacle.position.z > 8) { retireItem(obstacle, obstacles, i); continue; }
      if (Math.abs(obstacle.position.z - player.position.z) < 1.05 && Math.abs(obstacle.position.x - player.position.x) < 1.35) {
        const type = obstacle.userData.type;
        const avoided = invincible > 0 || (type === "barrier" && player.position.y > .72) || (type === "cone" && player.position.y > .52) || (type === "gate" && slideTimer > .12);
        if (!avoided) { endGame(); break; }
        obstacle.position.z = 9;
      }
    }
    for (let i = collectibles.length - 1; i >= 0; i--) {
      const coin = collectibles[i];
      if (coin.position.z > 8) { retireItem(coin, collectibles, i); continue; }
      const magnetic = magnetTimer > 0 && Math.abs(coin.position.z - player.position.z) < 12;
      if (magnetic) coin.position.x = THREE.MathUtils.damp(coin.position.x, player.position.x, 5, dt);
      if (Math.abs(coin.position.z - player.position.z) < 1.1 && Math.abs(coin.position.x - player.position.x) < 1.3 && Math.abs(coin.position.y - (player.position.y + 1.25)) < 1.7) {
        coins++; score += 100 * (doubleTimer > 0 ? 2 : 1);
        retireItem(coin, collectibles, i);
        sound(770 + Math.random() * 120, .1, "sine", .04);
      }
    }
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pickup = pickups[i];
      if (pickup.position.z > 8) { retireItem(pickup, pickups, i); continue; }
      if (Math.abs(pickup.position.z - player.position.z) < 1.25 && Math.abs(pickup.position.x - player.position.x) < 1.4) {
        powerName(pickup.userData.kind); retireItem(pickup, pickups, i);
      }
    }
    invincible = Math.max(0, invincible - dt);
    magnetTimer = Math.max(0, magnetTimer - dt);
    doubleTimer = Math.max(0, doubleTimer - dt);
    updatePowerupUI(); updateHud();
    const camTargetX = player.position.x * .12;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetX, 2.5, dt);
    camera.position.y = 5.25 + Math.sin(time * 1.6) * .045;
    camera.position.z = 9.4;
  } else {
    player.position.x = THREE.MathUtils.damp(player.position.x, 0, 2, dt);
    runner.position.y = Math.sin(time * 2) * .025;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, 1.5, dt);
    camera.position.y = 5.2 + Math.sin(time * .6) * .06;
  }
  camera.lookAt(player.position.x * .12, 1.2, -4.5);
}
let previous = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - previous) / 1000, .05);
  previous = now;
  update(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "running") pauseGame();
});
