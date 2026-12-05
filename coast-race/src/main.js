import "./style.css";
import { CoastWorld, PLAYER_Z } from "./world.js";
import { Coast2DWorld } from "./fallback.js";
import { RaceAudio } from "./audio.js";

const $ = (id) => document.getElementById(id);
const app = $("app");
const ui = {
  menu: $("menuScreen"), hud: $("hud"), pause: $("pauseScreen"), result: $("resultScreen"),
  countdown: $("countdown"), touch: $("touchControls"), score: $("score"), distance: $("distance"),
  speed: $("speed"), gear: $("gear"), nitroFill: $("nitroFill"), nitroValue: $("nitroValue"),
  health: $("healthPips"), combo: $("combo"), message: $("raceMessage"), best: $("bestScore"),
  menuBest: $("menuBestScore"), bestDistance: $("bestDistance"), bestCombo: $("bestCombo")
};

const SAVE_KEY = "coast-rush-save-v1";
function readSave() {
  try {
    const value = JSON.parse(localStorage.getItem(SAVE_KEY));
    return {
      bestScore: Number(value?.bestScore) || 0,
      bestDistance: Number(value?.bestDistance) || 0,
      bestCombo: Number(value?.bestCombo) || 1,
      sound: value?.sound !== false
    };
  } catch {
    return { bestScore: 0, bestDistance: 0, bestCombo: 1, sound: true };
  }
}
const save = readSave();
const audio = new RaceAudio(save.sound);
function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}
let world;
try {
  world = webglAvailable() ? new CoastWorld($("scene")) : new Coast2DWorld($("scene"));
} catch (error) {
  console.warn("WebGL unavailable, using 2D compatibility renderer.", error);
  world = new Coast2DWorld($("scene"));
}
document.body.classList.toggle("fallback-2d", world instanceof Coast2DWorld);
const lanes = [-7.875, -2.625, 2.625, 7.875];
const trafficColors = [0xf4eee0, 0x2d6b78, 0xe8b84f, 0xb94e42, 0x526469, 0x8ea69b, 0x1d343a];
const input = { left: false, right: false, throttle: false, brake: false, nitro: false };
const isTouch = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;

let mode = "menu";
let previousMode = "playing";
let speed = 0;
let lateral = 0;
let distance = 0;
let score = 0;
let health = 3;
let nitro = 100;
let combo = 1;
let comboTimer = 0;
let bestCombo = 1;
let overtakes = 0;
let nearMisses = 0;
let invulnerable = 0;
let spawnTimer = 1;
let pickupTimer = 9;
let countdown = 3;
let lastCountdown = 3;
let messageTimer = 0;
let finishTimer = 0;
let lastTime = performance.now();
let pickup = null;
let pickupLane = 0;

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ }
}

function updateRecords() {
  ui.best.textContent = String(Math.floor(save.bestScore)).padStart(6, "0");
  ui.menuBest.textContent = Math.floor(save.bestScore).toLocaleString("zh-CN");
  ui.bestDistance.innerHTML = `${save.bestDistance.toFixed(2)} <em>KM</em>`;
  ui.bestCombo.textContent = `×${save.bestCombo.toFixed(1)}`;
}

function updateSound() {
  $("soundButton").setAttribute("aria-pressed", String(save.sound));
  $("soundButton").setAttribute("aria-label", save.sound ? "关闭声音" : "开启声音");
}

function showMessage(title, subtitle = "", danger = false) {
  clearTimeout(messageTimer);
  ui.message.querySelector("b").textContent = title;
  ui.message.querySelector("span").textContent = subtitle;
  ui.message.classList.toggle("danger", danger);
  ui.message.classList.add("show");
  messageTimer = setTimeout(() => ui.message.classList.remove("show"), danger ? 1500 : 1050);
}

function spawnTraffic(z = -220, laneIndex = Math.floor(Math.random() * 4), initialSpeed) {
  const car = world.createCar(trafficColors[Math.floor(Math.random() * trafficColors.length)]);
  const cruise = initialSpeed ?? (19 + Math.random() * 15 + Math.min(9, distance * 0.002));
  const traffic = {
    ...car,
    z,
    lane: lanes[laneIndex],
    speed: cruise,
    resolved: false,
    hit: false
  };
  world.scene.add(car.group);
  world.traffic.push(traffic);
  return traffic;
}

function spawnWave() {
  const blockedCount = Math.random() < Math.min(0.55, 0.18 + distance * 0.00008) ? 2 : 1;
  const indices = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, blockedCount);
  const z = -205 - Math.random() * 35;
  indices.forEach((laneIndex, index) => {
    const occupied = world.traffic.some((car) => Math.abs(car.z - z) < 22 && car.lane === lanes[laneIndex]);
    if (!occupied) spawnTraffic(z - index * 9, laneIndex);
  });
}

function spawnPickup() {
  if (pickup) return;
  pickupLane = Math.floor(Math.random() * 4);
  pickup = { group: world.createPickup(), z: -215, lane: lanes[pickupLane] };
}

function clearWorldObjects() {
  for (const car of world.traffic) world.removeTrafficCar(car);
  world.traffic.length = 0;
  if (pickup) {
    world.scene.remove(pickup.group);
    pickup.group.traverse((object) => {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
      else object.material?.dispose();
    });
    pickup = null;
  }
}

function resetRace() {
  clearWorldObjects();
  speed = 0;
  lateral = 0;
  distance = 0;
  score = 0;
  health = 3;
  nitro = 100;
  combo = 1;
  comboTimer = 0;
  bestCombo = 1;
  overtakes = 0;
  nearMisses = 0;
  invulnerable = 0;
  spawnTimer = 1.4;
  pickupTimer = 9;
  finishTimer = 0;
  input.left = input.right = input.throttle = input.brake = input.nitro = false;
  for (let i = 0; i < 6; i += 1) {
    spawnTraffic(-48 - i * 37, (i * 3 + 1) % 4, 20 + (i % 3) * 3);
  }
  world.lastDistance = 0;
  world.updateRoad(0, 0.016);
  updateHud();
}

function setMode(next) {
  mode = next;
  app.dataset.state = next;
  ui.menu.hidden = next !== "menu";
  ui.hud.hidden = !["countdown", "playing", "paused", "finishing"].includes(next);
  ui.pause.hidden = next !== "paused";
  ui.result.hidden = next !== "gameover";
  ui.countdown.hidden = next !== "countdown";
  ui.touch.hidden = !(isTouch && ["countdown", "playing"].includes(next));
  $("pauseButton").hidden = !["countdown", "playing", "paused"].includes(next);
  $("footerHint").hidden = next !== "menu";
  world.menuBlend = next === "menu" ? 1 : 0;
}

function startRace() {
  audio.unlock();
  audio.play("click");
  resetRace();
  countdown = 3;
  lastCountdown = 3;
  setMode("countdown");
  showCountdown(3);
  audio.setRunning(false);
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

function showCountdown(value) {
  ui.countdown.textContent = value === 0 ? "GO!" : value;
  ui.countdown.classList.remove("pop");
  void ui.countdown.offsetWidth;
  ui.countdown.classList.add("pop");
}

function pauseRace() {
  if (!["playing", "countdown"].includes(mode)) return;
  previousMode = mode;
  setMode("paused");
  clearInputs();
  audio.setRunning(false);
  audio.play("click");
  $("resumeButton").focus({ preventScroll: true });
}

function resumeRace() {
  if (mode !== "paused") return;
  setMode(previousMode);
  audio.setRunning(previousMode === "playing");
  audio.play("click");
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

function quitToMenu() {
  saveProgress();
  clearWorldObjects();
  resetRace();
  setMode("menu");
  audio.setRunning(false);
  updateRecords();
  audio.play("click");
}

function saveProgress() {
  const previousBest = save.bestScore;
  save.bestScore = Math.max(save.bestScore, Math.floor(score));
  save.bestDistance = Math.max(save.bestDistance, distance);
  save.bestCombo = Math.max(save.bestCombo, bestCombo);
  persist();
  updateRecords();
  return score > previousBest;
}

function finishRace() {
  const isRecord = saveProgress();
  $("finalScore").textContent = Math.floor(score).toLocaleString("zh-CN");
  $("finalDistance").textContent = `${distance.toFixed(2)} KM`;
  $("finalOvertakes").textContent = overtakes;
  $("finalNear").textContent = nearMisses;
  $("finalCombo").textContent = `×${bestCombo.toFixed(1)}`;
  $("newRecord").hidden = !isRecord;
  $("resultTitle").textContent = distance < 0.1 ? "再试一次，海风正合适" : "本次海岸旅程结束";
  setMode("gameover");
  audio.setRunning(false);
  audio.play("finish");
  $("againButton").focus({ preventScroll: true });
}

function clearInputs() {
  Object.keys(input).forEach((key) => { input[key] = false; });
  document.querySelectorAll("[data-key].pressed").forEach((button) => button.classList.remove("pressed"));
}

function collide(car) {
  if (invulnerable > 0 || car.hit) return;
  health -= 1;
  combo = 1;
  comboTimer = 0;
  score = Math.max(0, score - 150);
  speed *= 0.55;
  invulnerable = 2;
  car.hit = true;
  lateral += lateral <= car.lane ? -0.65 : 0.65;
  world.cameraShake = 0.45;
  app.classList.remove("impact");
  void app.offsetWidth;
  app.classList.add("impact");
  showMessage(health ? "发生碰撞" : "车辆无法继续行驶", health ? "车身耐久 -1 · 连击中断" : "本次旅程结束", true);
  audio.play("crash");
  if (health <= 0) {
    finishTimer = 1.1;
    setMode("finishing");
    clearInputs();
    audio.setRunning(false);
  }
}

function passTraffic(car, gap) {
  if (car.resolved) return;
  car.resolved = true;
  if (gap < 1.75) {
    collide(car);
    return;
  }
  if (invulnerable > 0 && gap < 1.75) return;
  overtakes += 1;
  const near = gap >= 1.75 && gap < 2.75;
  const points = Math.round((near ? 250 : 100) * combo);
  score += points;
  if (near) {
    nearMisses += 1;
    nitro = Math.min(100, nitro + 14);
    showMessage("极限超车", `+${points} · 氮气 +14`);
    audio.play("near");
  } else {
    audio.play("overtake");
  }
  combo = Math.min(8, Math.round((combo + 0.25) * 100) / 100);
  bestCombo = Math.max(bestCombo, combo);
  comboTimer = 7;
}

function updatePlaying(dt) {
  const steering = Number(input.right) - Number(input.left);
  const boosting = input.nitro && !input.brake && nitro > 0.5 && speed > 40;
  if (boosting) nitro = Math.max(0, nitro - 25 * dt);
  invulnerable = Math.max(0, invulnerable - dt);
  if (comboTimer > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0) combo = 1;
  }

  const maxSpeed = boosting ? 355 : 305;
  const cruising = isTouch || input.throttle;
  const target = input.brake ? 75 : cruising ? maxSpeed : 235;
  speed += (target - speed) * Math.min(1, dt * (input.brake ? 2.4 : 0.75));
  if (steering) lateral += steering * (5.4 + speed * 0.012) * dt;
  lateral = Math.max(-9.2, Math.min(9.2, lateral));
  if (Math.abs(lateral) > 8.9) speed = Math.min(speed, 155);

  const meters = speed / 3.6 * dt;
  distance += meters / 1000;
  score += meters * 1.8;
  world.updateRoad(distance, dt);
  world.updatePlayer(lateral, speed / 355, steering, boosting, dt);
  audio.update(speed, boosting);

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnWave();
    spawnTimer = Math.max(0.85, 1.65 - distance * 0.00025) * (0.85 + Math.random() * 0.3);
  }
  pickupTimer -= dt;
  if (pickupTimer <= 0) {
    spawnPickup();
    pickupTimer = 11 + Math.random() * 4;
  }

  for (const car of world.traffic) {
    car.z += (car.speed - speed / 3.6) * dt;
    world.moveWithRoad(car.group, car.z, car.lane);
    car.group.rotation.z = car.hit ? Math.sin(performance.now() * 0.02) * 0.04 : 0;
    const gap = Math.abs(lateral - car.lane);
    if (!car.resolved && car.z <= PLAYER_Z && car.z > PLAYER_Z - 8) passTraffic(car, gap);
    if (Math.abs(car.z - PLAYER_Z) < 2.9 && gap < 1.8) collide(car);
    if (car.z > 32 || car.z < -330) car.remove = true;
  }
  for (const car of world.traffic) {
    if (car.remove) world.removeTrafficCar(car);
  }
  world.traffic = world.traffic.filter((car) => !car.remove);

  if (pickup) {
    pickup.z -= speed / 3.6 * dt;
    world.updatePickup(pickup.group, pickup.z, pickup.lane, dt);
    if (Math.abs(pickup.z - PLAYER_Z) < 3 && Math.abs(lateral - pickup.lane) < 2) {
      nitro = Math.min(100, nitro + 35);
      score += 150;
      showMessage("氮气补给", "+35% NITRO");
      audio.play("pickup");
      world.scene.remove(pickup.group);
      pickup = null;
    } else if (pickup.z > 25 || pickup.z < -300) {
      world.scene.remove(pickup.group);
      pickup = null;
    }
  }
  updateHud();
}

function updateMenu(dt) {
  const demoSpeed = 85;
  distance += demoSpeed / 3.6 * dt / 8;
  world.updateRoad(distance, dt);
  world.updatePlayer(Math.sin(performance.now() * 0.00025) * 0.4, 0.25, 0, false, dt);
  for (const car of world.traffic) {
    car.z += (car.speed - demoSpeed / 3.6) * dt;
    world.moveWithRoad(car.group, car.z, car.lane);
    if (car.z > 30) car.z = -220;
  }
}

function updateCountdown(dt) {
  countdown -= dt;
  const value = Math.max(0, Math.ceil(countdown));
  if (value !== lastCountdown && countdown > 0) {
    lastCountdown = value;
    showCountdown(value);
    audio.play("count");
  }
  if (countdown <= 0) {
    showCountdown(0);
    setMode("playing");
    audio.setRunning(true);
    audio.play("go");
  }
  world.updateRoad(distance, dt);
  world.updatePlayer(lateral, 0, 0, false, dt);
}

function updateFinishing(dt) {
  finishTimer -= dt;
  speed = Math.max(0, speed - 80 * dt);
  const meters = speed / 3.6 * dt;
  distance += meters / 1000;
  world.updateRoad(distance, dt);
  world.updatePlayer(lateral, 0, 0, false, dt);
  if (finishTimer <= 0) finishRace();
}

function updateHud() {
  ui.score.textContent = String(Math.floor(score)).padStart(6, "0");
  ui.distance.textContent = distance.toFixed(2);
  ui.speed.textContent = String(Math.round(speed));
  ui.gear.textContent = speed < 2 ? "N" : String(Math.min(6, Math.floor(speed / 52) + 1));
  ui.nitroFill.style.width = `${nitro}%`;
  ui.nitroValue.textContent = `${Math.ceil(nitro)}%`;
  ui.nitroFill.parentElement.classList.toggle("active", nitro > 0 && input.nitro);
  Array.from(ui.health.children).forEach((pip, index) => pip.classList.toggle("lost", index >= health));
  ui.health.classList.toggle("danger", health === 1);
  ui.combo.classList.toggle("visible", combo > 1.05);
  ui.combo.querySelector("b").textContent = `×${combo.toFixed(1)}`;
  app.classList.toggle("boosting", input.nitro && nitro > 0 && speed > 40 && mode === "playing");
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (mode === "playing") updatePlaying(dt);
  else if (mode === "menu") updateMenu(dt);
  else if (mode === "countdown") updateCountdown(dt);
  else if (mode === "finishing") updateFinishing(dt);
  else if (mode === "paused" || mode === "gameover") { /* frozen scene */ }
  world.pickup = pickup;
  world.render(dt);
  requestAnimationFrame(frame);
}

$("startButton").addEventListener("click", startRace);
$("againButton").addEventListener("click", startRace);
$("resumeButton").addEventListener("click", resumeRace);
$("restartButton").addEventListener("click", startRace);
$("pauseButton").addEventListener("click", pauseRace);
$("quitButton").addEventListener("click", quitToMenu);
$("homeButton").addEventListener("click", quitToMenu);
$("soundButton").addEventListener("click", () => {
  save.sound = !save.sound;
  audio.setEnabled(save.sound);
  if (save.sound) { audio.unlock(); audio.play("click"); }
  persist();
  updateSound();
});

let helpPaused = false;
$("helpButton").addEventListener("click", () => {
  helpPaused = ["playing", "countdown"].includes(mode);
  if (helpPaused) pauseRace();
  $("helpDialog").showModal();
});
function closeHelp() { $("helpDialog").close(); }
$("closeHelp").addEventListener("click", closeHelp);
$("gotItButton").addEventListener("click", closeHelp);
$("helpDialog").addEventListener("click", (event) => {
  if (event.target === $("helpDialog")) closeHelp();
});
$("helpDialog").addEventListener("close", () => {
  if (helpPaused) {
    helpPaused = false;
    resumeRace();
  }
});

const keyMap = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  ArrowUp: "throttle", KeyW: "throttle", ArrowDown: "brake", KeyS: "brake",
  Space: "nitro", ShiftLeft: "nitro", ShiftRight: "nitro"
};
document.addEventListener("keydown", (event) => {
  if ($("helpDialog").open) return;
  const key = keyMap[event.code];
  if (key) {
    const buttonFocused = document.activeElement?.closest("button");
    if (event.code === "Space" && mode !== "playing" && buttonFocused) return;
    event.preventDefault();
    input[key] = true;
    return;
  }
  if (event.repeat) return;
  if (event.code === "KeyP" || event.code === "Escape") {
    if (mode === "paused") resumeRace();
    else pauseRace();
  }
  if (event.code === "Enter" && !document.activeElement?.closest("button")) {
    if (mode === "menu" || mode === "gameover") startRace();
    else if (mode === "paused") resumeRace();
  }
});
document.addEventListener("keyup", (event) => {
  const key = keyMap[event.code];
  if (key) { event.preventDefault(); input[key] = false; }
});
window.addEventListener("blur", () => {
  clearInputs();
  if (["playing", "countdown"].includes(mode)) pauseRace();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ["playing", "countdown"].includes(mode)) pauseRace();
});

document.querySelectorAll("[data-key]").forEach((button) => {
  const key = button.dataset.key;
  const release = (event) => {
    button.classList.remove("pressed");
    input[key] = false;
    if (button.hasPointerCapture?.(event.pointerId)) button.releasePointerCapture(event.pointerId);
  };
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    button.setPointerCapture?.(event.pointerId);
    button.classList.add("pressed");
    input[key] = true;
    audio.unlock();
  });
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", () => {
    button.classList.remove("pressed");
    input[key] = false;
  });
});

// Initial live attract scene.
resetRace();
setMode("menu");
updateRecords();
updateSound();
world.updatePlayer(0, 0.2, 0, false, 0.016);
world.render(0.016);
requestAnimationFrame(frame);
