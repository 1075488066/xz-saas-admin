import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createCharacter } from "./character.js";

const canvas = document.querySelector("#viewer");
const loading = document.querySelector("#loading");
const errorPanel = document.querySelector("#error");
const rotateButton = document.querySelector("#rotateButton");
const viewButtons = [...document.querySelectorAll("[data-view]")];

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (error) {
  loading.classList.add("done");
  document.body.classList.add("fallback");
  document.querySelector("#modelPoster").hidden = false;
  document.querySelector("#fallbackNote").hidden = false;
  document.querySelector("#fileSize").textContent = "GLB";
  document.querySelector(".status").innerHTML = "<i></i> 静态预览 · 可下载 GLB";
  throw error;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.enablePan = false;
controls.minDistance = 6;
controls.maxDistance = 22;
controls.minPolarAngle = 0.55;
controls.maxPolarAngle = 1.68;
controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
controls.autoRotateSpeed = 0.72;
controls.target.set(0, 3.25, 0);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.65;

const hemisphere = new THREE.HemisphereLight(0xffffff, 0x8b789e, 1.35);
scene.add(hemisphere);
const keyLight = new THREE.DirectionalLight(0xfff4df, 2.5);
keyLight.position.set(-4.5, 9, 7);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -5;
keyLight.shadow.camera.right = 5;
keyLight.shadow.camera.top = 8;
keyLight.shadow.camera.bottom = -2;
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 24;
keyLight.shadow.bias = -0.00025;
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0xb7a5ff, 1.65);
rimLight.position.set(5, 6, -6);
scene.add(rimLight);
const fillLight = new THREE.DirectionalLight(0xd9f2ff, 0.75);
fillLight.position.set(5, 3, 5);
scene.add(fillLight);

const pedestal = new THREE.Group();
const baseMaterial = new THREE.MeshStandardMaterial({ color: 0xe7e0eb, roughness: 0.48, metalness: 0.08 });
const base = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.94, 0.16, 80), baseMaterial);
base.position.y = -0.16;
base.scale.z = 0.72;
base.receiveShadow = true;
base.castShadow = true;
pedestal.add(base);
const goldRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.82, 0.015, 6, 80),
  new THREE.MeshStandardMaterial({ color: 0xb7985e, roughness: 0.28, metalness: 0.7 })
);
goldRing.rotation.x = Math.PI / 2;
goldRing.scale.y = 0.72;
goldRing.position.y = -0.073;
pedestal.add(goldRing);
scene.add(pedestal);

const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.ShadowMaterial({ color: 0x4a365c, opacity: 0.13 })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = -0.25;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

const dustGeometry = new THREE.BufferGeometry();
const dustPositions = [];
for (let i = 0; i < 70; i += 1) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 2.2 + Math.random() * 3.5;
  dustPositions.push(Math.cos(angle) * radius, 0.8 + Math.random() * 6.2, Math.sin(angle) * radius);
}
dustGeometry.setAttribute("position", new THREE.Float32BufferAttribute(dustPositions, 3));
const dust = new THREE.Points(
  dustGeometry,
  new THREE.PointsMaterial({ color: 0xb29462, size: 0.035, transparent: true, opacity: 0.4, depthWrite: false })
);
scene.add(dust);

const views = {
  front: new THREE.Vector3(0, 3.6, 12.8),
  three: new THREE.Vector3(6.7, 4.7, 10.6),
  side: new THREE.Vector3(12.8, 3.8, 0.01),
  back: new THREE.Vector3(0, 3.8, -12.8)
};
let cameraTween = null;
let model = null;
let compact = window.innerWidth < 700;

function framedPosition(name) {
  const position = views[name].clone();
  if (compact) {
    const direction = position.clone().sub(controls.target).normalize();
    position.copy(controls.target).addScaledVector(direction, name === "three" ? 16.4 : 17.2);
    position.y += 0.4;
  }
  return position;
}

function setView(name, immediate = false) {
  const destination = framedPosition(name);
  controls.autoRotate = false;
  rotateButton.setAttribute("aria-pressed", "false");
  viewButtons.forEach((button) => button.classList.toggle("active", button.dataset.view === name));
  if (immediate) {
    camera.position.copy(destination);
    controls.target.set(0, 3.25, 0);
    controls.update();
    cameraTween = null;
  } else {
    cameraTween = { from: camera.position.clone(), to: destination, started: performance.now(), duration: 650 };
  }
}

const previewShot = new URLSearchParams(window.location.search).has("model-shot");
if (previewShot) {
  document.body.classList.add("model-shot");
  controls.autoRotate = false;
}
setView("three", true);

viewButtons.forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
rotateButton.addEventListener("click", () => {
  controls.autoRotate = !controls.autoRotate;
  rotateButton.setAttribute("aria-pressed", String(controls.autoRotate));
  if (controls.autoRotate) viewButtons.forEach((button) => button.classList.remove("active"));
});
controls.addEventListener("start", () => {
  cameraTween = null;
  controls.autoRotate = false;
  rotateButton.setAttribute("aria-pressed", "false");
});

function formatBytes(bytes) {
  if (!bytes) return "GLB";
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

fetch("./model-info.json")
  .then((response) => response.ok ? response.json() : null)
  .then((info) => { document.querySelector("#fileSize").textContent = formatBytes(info?.bytes); })
  .catch(() => { document.querySelector("#fileSize").textContent = "GLB"; });

const loader = new GLTFLoader();
loader.load(
  "./LunarWing.glb",
  (gltf) => {
    model = gltf.scene;
    model.name = "LunarWing_GLB";
    model.traverse((object) => {
      if (!object.isMesh) return;
      object.castShadow = true;
      object.receiveShadow = true;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((mat) => {
        if (mat?.map) mat.map.colorSpace = THREE.SRGBColorSpace;
      });
    });
    scene.add(model);
    loading.classList.add("done");
  },
  (event) => {
    if (event.total) document.querySelector("#loading small").textContent = `${Math.round(event.loaded / event.total * 100)}% LOADING`;
  },
  (error) => {
    console.warn("GLB could not be loaded; showing procedural model instead.", error);
    model = createCharacter();
    model.traverse((object) => {
      if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; }
    });
    scene.add(model);
    loading.classList.add("done");
    document.querySelector(".status").innerHTML = "<i></i> 程序预览 · GLB 可下载";
  }
);

window.addEventListener("resize", () => {
  const nextCompact = window.innerWidth < 700;
  if (nextCompact !== compact) {
    compact = nextCompact;
    setView("three", true);
  }
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});

const clock = new THREE.Clock();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  if (cameraTween) {
    const progress = Math.min(1, (now - cameraTween.started) / cameraTween.duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    camera.position.lerpVectors(cameraTween.from, cameraTween.to, eased);
    if (progress >= 1) cameraTween = null;
  }
  dust.rotation.y += dt * 0.018;
  controls.update();
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
