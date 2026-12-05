(() => {
  "use strict";

  const W = 1280;
  const SEGMENT_LENGTH = 200;
  const DRAW_DISTANCE = 145;
  const ROAD_WIDTH = 1500;
  const CAMERA_HEIGHT = 1100;
  const CAMERA_DEPTH = 0.84;
  const MAX_NITRO = 100;
  const TAU = Math.PI * 2;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (from, to, amount) => from + (to - from) * amount;
  const approach = (value, target, amount, dt) => {
    if (value < target) return Math.min(target, value + amount * dt);
    return Math.max(target, value - amount * dt);
  };
  const hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  class RacingGame {
    constructor(canvas, car, audio, hooks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.car = car;
      this.audio = audio;
      this.hooks = hooks;
      this.input = { left: false, right: false, brake: false, throttle: false, nitro: false };
      this.mode = "menu";
      this.previousMode = "playing";
      this.position = 0;
      this.time = 0;
      this.lastFrame = performance.now();
      this.traffic = [];
      this.pickups = [];
      this.particles = [];
      this.points = [];
      this.stars = [];
      this.cityFar = [];
      this.cityNear = [];
      this.playerX = 0;
      this.playerY = 620;
      this.horizon = 216;
      this.playerZ = 1400;
      this.roadWidth = ROAD_WIDTH;
      this.roadHalfAtPlayer = 520;
      this.autoThrottle = false;
      this.speed = 0;
      this.score = 0;
      this.distance = 0;
      this.health = 3;
      this.nitro = 45;
      this.combo = 1;
      this.comboTimer = 0;
      this.bestCombo = 1;
      this.overtakes = 0;
      this.nearMisses = 0;
      this.invulnerable = 0;
      this.spawnTimer = 0;
      this.pickupTimer = 8;
      this.endTimer = 0;
      this.countdown = 3;
      this.lastCountdown = 3;
      this.shake = 0;
      this.offroad = false;
      this.boosting = false;
      this.lastTimestamp = 0;

      this.resize = this.resize.bind(this);
      this.frame = this.frame.bind(this);
      this.resize();
      this.createScenery();
      if ("ResizeObserver" in window) {
        this.resizeObserver = new ResizeObserver(this.resize);
        this.resizeObserver.observe(canvas.parentElement);
      } else {
        window.addEventListener("resize", this.resize);
      }
      requestAnimationFrame(this.frame);
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.scale = this.canvas.width / W;
      this.H = W * (rect.height / rect.width);
      this.horizon = this.H * (this.H > 950 ? 0.28 : 0.3);
      this.playerY = this.H - (this.H > 950 ? Math.min(190, this.H * 0.13) : 100);
      const delta = Math.max(180, this.playerY - this.horizon);
      this.playerZ = CAMERA_DEPTH * CAMERA_HEIGHT * (W / 2) / delta;
      // Portrait viewports need a narrower virtual road so all four lanes remain readable.
      this.roadWidth = ROAD_WIDTH * clamp(430 / delta, 0.34, 1);
      this.roadHalfAtPlayer = this.roadWidth / CAMERA_HEIGHT * delta;
      this.autoThrottle = Boolean(
        window.matchMedia?.("(pointer: coarse)").matches ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth <= 720
      );
      if (this.ctx) this.ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    }

    createScenery() {
      let seed = 17;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 100; i += 1) {
        this.stars.push({ x: random(), y: random() * 0.78, r: 0.5 + random() * 1.2, phase: random() * TAU });
      }
      const makeBuildings = (count, minHeight, maxHeight) => {
        const buildings = [];
        let x = -80;
        for (let i = 0; i < count; i += 1) {
          const width = 30 + random() * 95;
          buildings.push({
            x,
            width,
            height: minHeight + random() * (maxHeight - minHeight),
            windows: Math.floor(2 + random() * 8),
            antenna: random() > 0.82
          });
          x += width + 4 + random() * 20;
        }
        return buildings;
      };
      this.cityFar = makeBuildings(24, 35, 125);
      this.cityNear = makeBuildings(18, 55, 185);
    }

    setCar(car) {
      this.car = car;
    }

    setInput(control, pressed) {
      if (control in this.input) this.input[control] = pressed;
    }

    clearInput() {
      Object.keys(this.input).forEach((key) => { this.input[key] = false; });
    }

    startRace() {
      this.resetRun();
      this.mode = "countdown";
      this.countdown = 3;
      this.lastCountdown = 3;
      this.audio.unlock();
      this.audio.setPaused(false);
      this.audio.setRacing(false);
      this.audio.play("countdown");
      this.hooks.onCountdown?.(3);
      this.emitStats();
    }

    resetRun() {
      this.position = 0;
      this.playerX = 0;
      this.speed = 0;
      this.score = 0;
      this.distance = 0;
      this.health = 3;
      this.nitro = 45;
      this.combo = 1;
      this.comboTimer = 0;
      this.bestCombo = 1;
      this.overtakes = 0;
      this.nearMisses = 0;
      this.invulnerable = 0;
      this.traffic = [];
      this.pickups = [];
      this.particles = [];
      this.spawnTimer = 1.4;
      this.pickupTimer = 8;
      this.endTimer = 0;
      this.shake = 0;
      this.clearInput();
      for (let i = 0; i < 7; i += 1) {
        const lanes = [-0.75, -0.25, 0.25, 0.75];
        const lane = lanes[Math.floor(Math.random() * lanes.length)];
        this.spawnTraffic(this.playerZ + 3400 + i * 3100 + Math.random() * 900, lane, 80 + Math.random() * 65);
      }
    }

    pause() {
      if (this.mode !== "playing" && this.mode !== "countdown") return false;
      this.previousMode = this.mode;
      this.mode = "paused";
      this.clearInput();
      this.audio.setPaused(true);
      return true;
    }

    resume() {
      if (this.mode !== "paused") return null;
      this.mode = this.previousMode;
      this.audio.setPaused(false);
      this.audio.setRacing(this.mode === "playing");
      return this.mode;
    }

    quitToMenu() {
      this.mode = "menu";
      this.speed = 0;
      this.clearInput();
      this.traffic = [];
      this.pickups = [];
      this.particles = [];
      this.audio.setRacing(false);
      this.audio.setPaused(false);
    }

    beginEnding() {
      if (this.mode === "ending" || this.mode === "gameover") return;
      this.mode = "ending";
      this.endTimer = 1.35;
      this.clearInput();
      this.audio.setRacing(false);
      this.audio.play("gameover");
    }

    getStats() {
      return {
        score: Math.floor(this.score),
        speed: Math.round(this.speed),
        distance: this.distance,
        health: this.health,
        nitro: this.nitro,
        combo: this.combo,
        bestCombo: this.bestCombo,
        overtakes: this.overtakes,
        nearMisses: this.nearMisses,
        bestDistance: this.distance,
        boosting: this.boosting,
        offroad: this.offroad
      };
    }

    emitStats() {
      this.hooks.onStats?.(this.getStats());
    }

    frame(timestamp) {
      const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastFrame) / 1000));
      this.lastFrame = timestamp;
      this.time += dt;

      if (this.mode === "menu") {
        this.position += dt * 1700;
      } else if (this.mode === "countdown") {
        this.updateCountdown(dt);
      } else if (this.mode === "playing") {
        this.updatePlaying(dt);
      } else if (this.mode === "ending") {
        this.updateEnding(dt);
      } else if (this.mode === "gameover") {
        this.updateParticles(dt);
      }

      this.render();
      requestAnimationFrame(this.frame);
    }

    updateCountdown(dt) {
      this.countdown -= dt;
      const current = Math.max(1, Math.ceil(this.countdown));
      if (current !== this.lastCountdown && this.countdown > 0) {
        this.lastCountdown = current;
        this.audio.play("countdown");
        this.hooks.onCountdown?.(current);
      }
      if (this.countdown <= 0) {
        this.mode = "playing";
        this.audio.setRacing(true);
        this.audio.play("go");
        this.hooks.onCountdown?.(0);
      }
      this.updateParticles(dt);
    }

    updatePlaying(dt) {
      const difficulty = clamp(this.distance / 12, 0, 1);
      const steering = Number(this.input.right) - Number(this.input.left);
      this.offroad = Math.abs(this.playerX) > 1.03;
      this.boosting = Boolean(this.input.nitro && !this.input.brake && this.nitro > 0.5 && this.speed > 30);

      if (this.boosting) {
        this.nitro = Math.max(0, this.nitro - 31 * dt / this.car.nitro);
      }

      const maxSpeed = this.car.maxSpeed * (this.boosting ? 1.15 : 1) * (this.offroad ? 0.39 : 1);
      if (this.input.brake) {
        this.speed = approach(this.speed, 0, 285, dt);
      } else {
        const fullThrottle = this.input.throttle || this.autoThrottle;
        const target = fullThrottle || this.boosting ? maxSpeed : Math.min(165, maxSpeed);
        const accelerating = this.speed < target;
        const rate = accelerating
          ? (this.boosting ? 88 : this.input.throttle || this.autoThrottle ? 51 : 27) * this.car.acceleration
          : 76;
        this.speed = approach(this.speed, target, rate, dt);
      }

      if (steering) {
        const steeringRate = (0.76 + clamp(this.speed / 250, 0, 1) * 0.6) * this.car.handling;
        this.playerX = clamp(this.playerX + steering * steeringRate * dt, -1.34, 1.34);
      }

      if (this.offroad && this.speed > 70) {
        this.shake = Math.min(7, this.speed / 48);
        if (Math.random() < dt * 18) this.spawnDust();
      } else {
        this.shake = approach(this.shake, 0, 24, dt);
      }

      const meters = this.speed / 3.6 * dt;
      this.position += meters * 40;
      this.distance += meters / 1000;
      this.score += meters * 2;
      this.invulnerable = Math.max(0, this.invulnerable - dt);

      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.combo = 1;
      }

      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnWave(difficulty);
        this.spawnTimer = lerp(1.55, 0.83, difficulty) * (0.85 + Math.random() * 0.35);
      }
      this.pickupTimer -= dt;
      if (this.pickupTimer <= 0) {
        this.spawnPickup();
        this.pickupTimer = 10 + Math.random() * 5;
      }

      this.updateTraffic(dt);
      if (this.mode !== "playing") return;
      this.updatePickups(dt);
      this.updateParticles(dt);
      this.audio.updateEngine(this.speed / this.car.maxSpeed, this.boosting);
      this.emitStats();
    }

    updateEnding(dt) {
      this.endTimer -= dt;
      this.speed = approach(this.speed, 0, 105, dt);
      this.position += this.speed / 3.6 * 40 * dt;
      this.shake = approach(this.shake, 0, 18, dt);
      this.updateTraffic(dt, true);
      this.updateParticles(dt);
      this.audio.updateEngine(0, false);
      this.emitStats();
      if (this.endTimer <= 0) {
        this.mode = "gameover";
        this.audio.setRacing(false);
        this.hooks.onFinish?.(this.getStats());
      }
    }

    curveAt(index) {
      return Math.sin(index / 142) * 2.15 + Math.sin(index / 47 + 1.7) * 0.72;
    }

    project(z, curveX = 0) {
      const scale = CAMERA_DEPTH / Math.max(1, z);
      const halfRoad = scale * this.roadWidth * (W / 2);
      return {
        z,
        scale,
        halfRoad,
        x: W / 2 - this.playerX * 0.55 * halfRoad + scale * curveX * (W / 2),
        y: this.horizon + scale * CAMERA_HEIGHT * (W / 2)
      };
    }

    projectAtZ(z) {
      if (!this.points.length) return this.project(z, 0);
      const first = this.points[0];
      const last = this.points[this.points.length - 1];
      if (z <= first.z) return first;
      if (z >= last.z) return last;

      let low = 0;
      let high = this.points.length - 1;
      while (high - low > 1) {
        const middle = (low + high) >> 1;
        if (this.points[middle].z <= z) low = middle;
        else high = middle;
      }
      const a = this.points[low];
      const b = this.points[high];
      const amount = clamp((z - a.z) / (b.z - a.z), 0, 1);
      return {
        z,
        scale: lerp(a.scale, b.scale, amount),
        halfRoad: lerp(a.halfRoad, b.halfRoad, amount),
        x: lerp(a.x, b.x, amount),
        y: lerp(a.y, b.y, amount)
      };
    }

    spawnTraffic(z, lane, speed) {
      this.traffic.push({
        z,
        previousZ: z,
        lane,
        speed,
        color: window.ApexData.TRAFFIC_COLORS[Math.floor(Math.random() * window.ApexData.TRAFFIC_COLORS.length)],
        type: Math.random() < 0.16 ? "truck" : "car",
        resolved: false,
        hit: false,
        seed: Math.random() * 1000
      });
    }

    spawnWave(difficulty) {
      const lanes = [-0.75, -0.25, 0.25, 0.75];
      const z = this.playerZ + 20500 + Math.random() * 4200;
      const shuffled = [...lanes].sort(() => Math.random() - 0.5);
      const blockCount = difficulty > 0.28 && Math.random() < 0.22 + difficulty * 0.25 ? 2 : 1;
      let spawned = 0;
      for (const lane of shuffled) {
        const occupied = this.traffic.some((car) => car.lane === lane && Math.abs(car.z - z) < 2600);
        if (occupied) continue;
        const speed = 82 + Math.random() * 72 + difficulty * 34;
        this.spawnTraffic(z + Math.random() * 900, lane, speed);
        spawned += 1;
        if (spawned >= blockCount) break;
      }
    }

    spawnPickup() {
      const lanes = [-0.75, -0.25, 0.25, 0.75];
      const lane = lanes[Math.floor(Math.random() * lanes.length)];
      const z = this.playerZ + 22000;
      const blocked = this.traffic.some((car) => car.lane === lane && Math.abs(car.z - z) < 3500);
      if (blocked) return;
      this.pickups.push({ z, previousZ: z, lane, phase: Math.random() * TAU, collected: false });
    }

    updateTraffic(dt, ending = false) {
      const worldSpeed = this.speed / 3.6 * 40;
      for (const car of this.traffic) {
        car.previousZ = car.z;
        car.z += (car.speed / 3.6 * 40 - worldSpeed) * dt;

        if (!ending && this.mode === "playing" && !car.resolved && car.previousZ > this.playerZ && car.z <= this.playerZ) {
          car.resolved = true;
          this.resolveTrafficPass(car);
          if (this.mode !== "playing") break;
        }
      }
      this.traffic = this.traffic.filter((car) => car.z > -500 && car.z < 47000);
    }

    resolveTrafficPass(car) {
      const gap = Math.abs(car.lane - this.playerX);
      const protectedRun = this.invulnerable > 0;
      const collision = !protectedRun && gap < 0.34;
      const nearMiss = !protectedRun && !collision && gap >= 0.34 && gap < 0.49;

      if (protectedRun && gap < 0.34) return;

      if (collision) {
        this.registerCollision(car);
        return;
      }

      this.overtakes += 1;
      let points = Math.round(100 * this.combo);
      if (nearMiss) {
        this.nearMisses += 1;
        points = Math.round(260 * this.combo);
        this.nitro = Math.min(MAX_NITRO, this.nitro + 13);
        this.hooks.onEvent?.("极限超车", `+${points} · 氮气 +13`, "near");
        this.audio.play("near");
        this.spawnSparks(this.playerScreenX || W / 2, this.playerY - 60, "#d7ff3f", 10);
      } else {
        this.nitro = Math.min(MAX_NITRO, this.nitro + 1.5);
        this.audio.play("overtake");
        if (this.combo >= 1.8) {
          this.hooks.onEvent?.("干净超车", `+${points} · 连击 ×${this.combo.toFixed(1)}`, "overtake");
        }
      }

      this.score += points;
      this.combo = Math.min(8, Math.round((this.combo + 0.2) * 10) / 10);
      this.comboTimer = 6;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
    }

    registerCollision(car) {
      this.health -= 1;
      this.combo = 1;
      this.comboTimer = 0;
      this.score = Math.max(0, this.score - 150);
      this.invulnerable = 1.8;
      this.speed *= 0.56;
      this.shake = 12;
      car.hit = true;
      car.speed = Math.max(45, car.speed * 0.55);
      const pushDirection = this.playerX === car.lane ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(this.playerX - car.lane);
      this.playerX = clamp(this.playerX + pushDirection * 0.24, -1.34, 1.34);
      this.spawnSparks(this.playerScreenX || W / 2, this.playerY - 45, "#ff725c", 26);
      this.hooks.onDamage?.(this.health);
      this.hooks.onEvent?.("发生碰撞", this.health > 0 ? "车身耐久 -1 · 连击中断" : "车身耐久耗尽", "danger");
      this.audio.play("collision");
      if (this.health <= 0) this.beginEnding();
    }

    updatePickups(dt) {
      const worldSpeed = this.speed / 3.6 * 40;
      for (const pickup of this.pickups) {
        pickup.previousZ = pickup.z;
        pickup.z -= worldSpeed * dt;
        pickup.phase += dt * 3;
        if (!pickup.collected && pickup.previousZ > this.playerZ && pickup.z <= this.playerZ) {
          if (Math.abs(pickup.lane - this.playerX) < 0.38) {
            pickup.collected = true;
            this.nitro = Math.min(MAX_NITRO, this.nitro + 32);
            this.score += 150;
            this.hooks.onEvent?.("氮气补给", "+32% NITRO · 继续冲刺", "pickup");
            this.audio.play("pickup");
            this.spawnSparks(this.playerScreenX || W / 2, this.playerY - 70, "#53d7df", 16);
          }
        }
      }
      this.pickups = this.pickups.filter((pickup) => pickup.z > -300 && !pickup.collected);
    }

    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * TAU;
        const speed = 70 + Math.random() * 280;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          life: 0.35 + Math.random() * 0.45,
          maxLife: 0.8,
          color,
          size: 1 + Math.random() * 3
        });
      }
    }

    spawnDust() {
      const x = this.playerScreenX || W / 2;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 190,
        y: this.playerY - 5,
        vx: (Math.random() - 0.5) * 70,
        vy: -30 - Math.random() * 50,
        life: 0.45,
        maxLife: 0.45,
        color: "#8b9a83",
        size: 5 + Math.random() * 9,
        dust: true
      });
    }

    updateParticles(dt) {
      for (const particle of this.particles) {
        particle.life -= dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += (particle.dust ? -10 : 330) * dt;
        particle.vx *= 0.985;
      }
      this.particles = this.particles.filter((particle) => particle.life > 0);
    }

    render() {
      const ctx = this.ctx;
      ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
      ctx.clearRect(0, 0, W, this.H);
      ctx.save();
      if (this.shake > 0.1 && this.mode !== "menu") {
        ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake * 0.55);
      }
      this.drawSky(ctx);
      this.drawRoad(ctx);
      this.drawRoadside(ctx);
      this.drawWorldObjects(ctx);
      if (this.mode !== "menu") this.drawPlayer(ctx);
      this.drawParticles(ctx);
      if (this.boosting && this.mode === "playing") this.drawSpeedLines(ctx);
      ctx.restore();
    }

    drawSky(ctx) {
      const horizon = this.horizon;
      const sky = ctx.createLinearGradient(0, 0, 0, horizon + 80);
      sky.addColorStop(0, "#06120f");
      sky.addColorStop(0.62, "#10231b");
      sky.addColorStop(1, "#29372a");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, horizon + 2);

      const ground = ctx.createLinearGradient(0, horizon, 0, this.H);
      ground.addColorStop(0, "#101d17");
      ground.addColorStop(1, "#060e0b");
      ctx.fillStyle = ground;
      ctx.fillRect(0, horizon, W, this.H - horizon);

      for (const star of this.stars) {
        const alpha = 0.22 + (Math.sin(this.time * 1.4 + star.phase) + 1) * 0.13;
        ctx.fillStyle = `rgba(214,230,216,${alpha})`;
        ctx.fillRect(star.x * W, star.y * horizon, star.r, star.r);
      }

      const moonX = W * 0.77 - this.playerX * 13;
      const moonY = horizon * 0.43;
      const moonRadius = Math.min(62, horizon * 0.22);
      const glow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, moonRadius * 2.7);
      glow.addColorStop(0, "rgba(215,255,63,.13)");
      glow.addColorStop(1, "rgba(215,255,63,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(moonX - moonRadius * 3, moonY - moonRadius * 3, moonRadius * 6, moonRadius * 6);
      ctx.fillStyle = "rgba(207,220,198,.72)";
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRadius, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#0c1b15";
      for (let i = 0; i < 5; i += 1) {
        ctx.fillRect(moonX - moonRadius - 2, moonY - moonRadius * 0.15 + i * moonRadius * 0.24, moonRadius * 2 + 4, 2 + i);
      }

      const curveShift = this.curveAt(Math.floor(this.position / SEGMENT_LENGTH)) * 10;
      this.drawCityLayer(ctx, this.cityFar, horizon, -this.playerX * 10 + curveShift, "#102019", 0.72, false);
      this.drawCityLayer(ctx, this.cityNear, horizon, -this.playerX * 22 + curveShift * 1.7, "#08150f", 1, true);

      const haze = ctx.createLinearGradient(0, horizon - 70, 0, horizon + 50);
      haze.addColorStop(0, "rgba(119,145,105,0)");
      haze.addColorStop(1, "rgba(139,160,122,.12)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, horizon - 70, W, 120);
    }

    drawCityLayer(ctx, buildings, horizon, shift, color, alpha, windows) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      for (const building of buildings) {
        const x = building.x + shift;
        if (x > W + 120 || x + building.width < -120) continue;
        const top = horizon - building.height;
        ctx.fillRect(x, top, building.width, building.height);
        if (building.antenna) ctx.fillRect(x + building.width * 0.55, top - 18, 2, 18);
        if (windows) {
          ctx.fillStyle = "rgba(201,220,151,.22)";
          const cols = Math.max(1, Math.floor(building.width / 18));
          const rows = Math.max(1, Math.floor(building.height / 24));
          for (let row = 1; row < rows; row += 1) {
            for (let col = 0; col < cols; col += 1) {
              if (hash(building.x + row * 31 + col * 17) > 0.72) {
                ctx.fillRect(x + 7 + col * 17, top + 10 + row * 21, 3, 5);
              }
            }
          }
          ctx.fillStyle = color;
        }
      }
      ctx.restore();
    }

    drawRoad(ctx) {
      const baseIndex = Math.floor(this.position / SEGMENT_LENGTH);
      const percent = (this.position % SEGMENT_LENGTH) / SEGMENT_LENGTH;
      this.points = [];
      let dx = 0;
      let curveX = 0;

      for (let n = 0; n <= DRAW_DISTANCE; n += 1) {
        const index = baseIndex + n;
        const curve = this.curveAt(index);
        dx += curve * 1.35;
        curveX += dx;
        const z = (n + 1 - percent) * SEGMENT_LENGTH;
        const point = this.project(z, curveX);
        point.index = index;
        point.curve = curve;
        this.points.push(point);
      }

      for (let i = this.points.length - 2; i >= 0; i -= 1) {
        const a = this.points[i];
        const b = this.points[i + 1];
        if (b.y < this.horizon - 20) continue;
        const index = a.index || baseIndex;
        const alternate = Math.floor(index / 3) % 2 === 0;
        this.drawQuad(ctx, a.x - a.halfRoad * 1.14, a.y, a.x + a.halfRoad * 1.14, a.y, b.x + b.halfRoad * 1.14, b.y, b.x - b.halfRoad * 1.14, b.y, alternate ? "#7d8f80" : "#25362d");
        this.drawQuad(ctx, a.x - a.halfRoad, a.y, a.x + a.halfRoad, a.y, b.x + b.halfRoad, b.y, b.x - b.halfRoad, b.y, alternate ? "#1a2521" : "#18221f");

        this.drawRoadLine(ctx, a, b, -0.96, 0.009, "rgba(211,222,211,.5)");
        this.drawRoadLine(ctx, a, b, 0.96, 0.009, "rgba(211,222,211,.5)");
        if (index % 6 < 3) {
          [-0.5, 0, 0.5].forEach((lane) => this.drawRoadLine(ctx, a, b, lane, 0.006, "rgba(197,211,199,.34)"));
        }
      }

      const fog = ctx.createLinearGradient(0, this.horizon, 0, this.horizon + (this.playerY - this.horizon) * 0.65);
      fog.addColorStop(0, "rgba(9,22,16,.72)");
      fog.addColorStop(1, "rgba(9,22,16,0)");
      ctx.fillStyle = fog;
      ctx.fillRect(0, this.horizon - 2, W, Math.max(80, this.playerY - this.horizon));
    }

    drawQuad(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.closePath();
      ctx.fill();
    }

    drawRoadLine(ctx, a, b, lane, width, color) {
      const aw = Math.max(0.45, a.halfRoad * width);
      const bw = Math.max(0.25, b.halfRoad * width);
      this.drawQuad(
        ctx,
        a.x + lane * a.halfRoad - aw, a.y,
        a.x + lane * a.halfRoad + aw, a.y,
        b.x + lane * b.halfRoad + bw, b.y,
        b.x + lane * b.halfRoad - bw, b.y,
        color
      );
    }

    drawRoadside(ctx) {
      const baseIndex = Math.floor(this.position / SEGMENT_LENGTH);
      for (let n = DRAW_DISTANCE - 1; n >= 1; n -= 1) {
        const point = this.points[n + 1];
        if (!point || point.z < this.playerZ * 0.62) continue;
        const index = baseIndex + n;
        const fogAlpha = clamp(1 - n / DRAW_DISTANCE, 0.08, 1);

        if (index % 7 === 0) {
          const side = Math.floor(index / 7) % 2 === 0 ? -1 : 1;
          this.drawLightPole(ctx, point, side, fogAlpha);
        }
        if (index % 73 === 0) {
          const side = hash(index) > 0.5 ? -1 : 1;
          this.drawBillboard(ctx, point, side, index, fogAlpha);
        }
        if (index % 137 === 0) this.drawGantry(ctx, point, fogAlpha);
      }
    }

    drawLightPole(ctx, point, side, alpha) {
      const x = point.x + side * point.halfRoad * 1.2;
      const unit = point.halfRoad / this.roadWidth;
      const height = Math.min(620, 880 * unit);
      if (height < 3) return;
      ctx.save();
      ctx.globalAlpha = alpha * 0.8;
      ctx.strokeStyle = "#52665a";
      ctx.lineWidth = Math.max(1, 7 * unit);
      ctx.beginPath();
      ctx.moveTo(x, point.y);
      ctx.lineTo(x, point.y - height);
      ctx.lineTo(x - side * 42 * unit, point.y - height);
      ctx.stroke();
      const lampX = x - side * 48 * unit;
      const lampW = Math.max(2, 34 * unit);
      ctx.fillStyle = "rgba(222,244,183,.85)";
      ctx.shadowColor = "#d7ff3f";
      ctx.shadowBlur = Math.min(18, 12 * unit);
      ctx.fillRect(lampX - lampW / 2, point.y - height - 2, lampW, Math.max(1.5, 4 * unit));
      ctx.restore();
    }

    drawBillboard(ctx, point, side, index, alpha) {
      const unit = point.halfRoad / this.roadWidth;
      const width = Math.min(300, 1250 * unit);
      const height = width * 0.43;
      if (width < 8) return;
      const x = point.x + side * point.halfRoad * 1.65;
      const y = point.y - 430 * unit;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.fillStyle = "#0a1511";
      ctx.strokeStyle = "rgba(215,255,63,.55)";
      ctx.lineWidth = Math.max(1, 2 * unit);
      ctx.fillRect(-width / 2, -height / 2, width, height);
      ctx.strokeRect(-width / 2, -height / 2, width, height);
      ctx.fillStyle = index % 2 ? "#d7ff3f" : "#9fb4a4";
      ctx.font = `700 ${Math.max(6, height * 0.34)}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(index % 2 ? "APEX / NIGHT" : "SECTOR 07", 0, 0);
      ctx.restore();
    }

    drawGantry(ctx, point, alpha) {
      const unit = point.halfRoad / this.roadWidth;
      const width = point.halfRoad * 2.35;
      const height = Math.min(500, 760 * unit);
      if (width < 30 || height < 8) return;
      const x = point.x;
      const y = point.y;
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = "#405449";
      ctx.lineWidth = Math.max(1, 10 * unit);
      ctx.beginPath();
      ctx.moveTo(x - width / 2, y);
      ctx.lineTo(x - width / 2, y - height);
      ctx.moveTo(x + width / 2, y);
      ctx.lineTo(x + width / 2, y - height);
      ctx.moveTo(x - width / 2, y - height);
      ctx.lineTo(x + width / 2, y - height);
      ctx.stroke();
      const signW = Math.min(360, width * 0.36);
      const signH = Math.max(8, 54 * unit);
      ctx.fillStyle = "#0a1511";
      ctx.fillRect(x - signW / 2, y - height - signH * 0.2, signW, signH);
      ctx.strokeStyle = "rgba(215,255,63,.55)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x - signW / 2, y - height - signH * 0.2, signW, signH);
      ctx.fillStyle = "#d7ff3f";
      ctx.font = `700 ${Math.max(6, signH * 0.52)}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("NIGHT EXPRESSWAY  /  07", x, y - height + signH * 0.3);
      ctx.restore();
    }

    drawWorldObjects(ctx) {
      const objects = [];
      for (const car of this.traffic) objects.push({ z: car.z, kind: "traffic", data: car });
      for (const pickup of this.pickups) objects.push({ z: pickup.z, kind: "pickup", data: pickup });
      objects.sort((a, b) => b.z - a.z);

      for (const object of objects) {
        if (object.z > DRAW_DISTANCE * SEGMENT_LENGTH || object.z < this.playerZ * 0.28) continue;
        const point = this.projectAtZ(object.z);
        if (object.kind === "traffic") {
          const car = object.data;
          const x = point.x + car.lane * point.halfRoad;
          const width = point.halfRoad * (car.type === "truck" ? 0.44 : 0.38);
          const alpha = clamp(1 - (object.z / (DRAW_DISTANCE * SEGMENT_LENGTH)) * 0.65, 0.25, 1);
          this.drawCar(ctx, x, point.y, width, car.color, {
            traffic: true,
            truck: car.type === "truck",
            alpha,
            hit: car.hit
          });
        } else {
          const pickup = object.data;
          const x = point.x + pickup.lane * point.halfRoad;
          const size = Math.max(4, point.halfRoad * 0.2);
          this.drawPickup(ctx, x, point.y - point.halfRoad * 0.28 + Math.sin(pickup.phase) * size * 0.15, size, pickup.phase);
        }
      }
    }

    drawPickup(ctx, x, y, size, phase) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(phase) * 0.16);
      ctx.shadowColor = "#53d7df";
      ctx.shadowBlur = size * 0.8;
      ctx.fillStyle = "rgba(83,215,223,.16)";
      ctx.strokeStyle = "#53d7df";
      ctx.lineWidth = Math.max(1, size * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.72, 0);
      ctx.lineTo(0, size);
      ctx.lineTo(-size * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#d9ffff";
      ctx.beginPath();
      ctx.moveTo(size * 0.12, -size * 0.55);
      ctx.lineTo(-size * 0.28, size * 0.08);
      ctx.lineTo(size * 0.04, size * 0.08);
      ctx.lineTo(-size * 0.12, size * 0.55);
      ctx.lineTo(size * 0.34, -size * 0.12);
      ctx.lineTo(size * 0.02, -size * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawPlayer(ctx) {
      const point = this.projectAtZ(this.playerZ);
      this.playerScreenX = point.x + this.playerX * point.halfRoad;
      const width = point.halfRoad * 0.4;
      const blink = this.invulnerable > 0 && Math.floor(this.invulnerable * 12) % 2 === 0;
      const tilt = this.mode === "ending" ? Math.sin(this.time * 16) * 0.08 : (Number(this.input.right) - Number(this.input.left)) * 0.025;
      this.drawCar(ctx, this.playerScreenX, this.playerY + 8, width, this.car.color, {
        player: true,
        alpha: blink ? 0.38 : 1,
        tilt,
        boost: this.boosting
      });
    }

    drawCar(ctx, x, y, width, color, options = {}) {
      const w = Math.max(8, width);
      const scale = w / 200;
      const traffic = options.traffic;
      const truck = options.truck;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(options.tilt || 0);
      ctx.scale(scale, scale);
      ctx.globalAlpha = options.alpha ?? 1;

      ctx.fillStyle = "rgba(0,0,0,.42)";
      ctx.beginPath();
      ctx.ellipse(0, 1, 102, 16, 0, 0, TAU);
      ctx.fill();

      if (options.boost) {
        const flameLength = 45 + Math.random() * 55;
        for (const exhaustX of [-55, 55]) {
          const flame = ctx.createLinearGradient(0, 4, 0, flameLength);
          flame.addColorStop(0, "#f4ffd0");
          flame.addColorStop(0.3, "#d7ff3f");
          flame.addColorStop(1, "rgba(83,215,223,0)");
          ctx.fillStyle = flame;
          ctx.beginPath();
          ctx.moveTo(exhaustX - 12, 1);
          ctx.lineTo(exhaustX + 12, 1);
          ctx.lineTo(exhaustX + Math.random() * 8 - 4, flameLength);
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.fillStyle = "#050908";
      ctx.fillRect(-94, -42, 23, 42);
      ctx.fillRect(71, -42, 23, 42);

      if (truck) {
        ctx.fillStyle = "#111c18";
        ctx.fillRect(-91, -142, 182, 112);
        ctx.fillStyle = color;
        ctx.globalAlpha *= 0.72;
        ctx.fillRect(-86, -137, 172, 94);
        ctx.globalAlpha = options.alpha ?? 1;
        ctx.fillStyle = "#101a17";
        ctx.fillRect(-78, -39, 156, 34);
        ctx.fillStyle = "rgba(198,216,204,.28)";
        for (let line = 0; line < 4; line += 1) ctx.fillRect(-75, -126 + line * 20, 150, 2);
      } else {
        const body = ctx.createLinearGradient(-100, -90, 100, 0);
        body.addColorStop(0, this.shadeColor(color, -35));
        body.addColorStop(0.35, color);
        body.addColorStop(0.68, this.shadeColor(color, -18));
        body.addColorStop(1, this.shadeColor(color, -48));
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(-96, -18);
        ctx.lineTo(-93, -49);
        ctx.quadraticCurveTo(-84, -73, -57, -88);
        ctx.lineTo(57, -88);
        ctx.quadraticCurveTo(84, -73, 93, -49);
        ctx.lineTo(96, -18);
        ctx.lineTo(82, -7);
        ctx.lineTo(-82, -7);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#0a1412";
        ctx.beginPath();
        ctx.moveTo(-60, -82);
        ctx.lineTo(-43, -105);
        ctx.lineTo(43, -105);
        ctx.lineTo(60, -82);
        ctx.closePath();
        ctx.fill();

        const glass = ctx.createLinearGradient(0, -103, 0, -76);
        glass.addColorStop(0, "#29433c");
        glass.addColorStop(1, "#0b1714");
        ctx.fillStyle = glass;
        ctx.beginPath();
        ctx.moveTo(-48, -98);
        ctx.lineTo(-35, -81);
        ctx.lineTo(35, -81);
        ctx.lineTo(48, -98);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,.18)";
        ctx.beginPath();
        ctx.moveTo(-78, -55);
        ctx.lineTo(-58, -76);
        ctx.lineTo(-48, -76);
        ctx.lineTo(-68, -51);
        ctx.closePath();
        ctx.fill();

        if (options.player) {
          ctx.fillStyle = "#09110f";
          ctx.fillRect(-88, -72, 176, 8);
          ctx.fillRect(-79, -78, 7, 16);
          ctx.fillRect(72, -78, 7, 16);
        }
      }

      ctx.fillStyle = "#0a100e";
      ctx.fillRect(-88, -28, 176, 20);
      ctx.fillStyle = traffic ? "#ff4f43" : "#ff6552";
      ctx.shadowColor = "#ff493b";
      ctx.shadowBlur = traffic ? 8 : 13;
      if (truck) {
        ctx.fillRect(-79, -34, 35, 8);
        ctx.fillRect(44, -34, 35, 8);
      } else {
        ctx.fillRect(-82, -43, 51, 8);
        ctx.fillRect(31, -43, 51, 8);
        if (options.player) {
          ctx.fillStyle = "#ff8a76";
          ctx.fillRect(-24, -42, 48, 4);
        }
      }
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#111b17";
      ctx.fillRect(-43, -23, 86, 13);
      ctx.fillStyle = "#b8c6b7";
      ctx.font = "700 10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(options.player ? "APEX 07" : "NIGHT", 0, -16.5);

      ctx.fillStyle = "#050a08";
      if (options.player) {
        ctx.beginPath();
        ctx.ellipse(-55, -5, 13, 7, 0, 0, TAU);
        ctx.ellipse(55, -5, 13, 7, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    shadeColor(hex, amount) {
      const value = hex.replace("#", "");
      const number = parseInt(value.length === 3 ? value.split("").map((c) => c + c).join("") : value, 16);
      const r = clamp((number >> 16) + amount, 0, 255);
      const g = clamp(((number >> 8) & 255) + amount, 0, 255);
      const b = clamp((number & 255) + amount, 0, 255);
      return `rgb(${r},${g},${b})`;
    }

    drawParticles(ctx) {
      for (const particle of this.particles) {
        const alpha = clamp(particle.life / particle.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;
        if (particle.dust) {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size * (1.4 - alpha * 0.4), 0, TAU);
          ctx.fill();
        } else {
          ctx.fillRect(particle.x, particle.y, particle.size, particle.size * 2.2);
        }
        ctx.restore();
      }
    }

    drawSpeedLines(ctx) {
      ctx.save();
      ctx.strokeStyle = "rgba(221,255,143,.24)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 22; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        const seed = hash(i + Math.floor(this.time * 14) * 23);
        const y = this.horizon + seed * (this.H - this.horizon);
        const x = W / 2 + side * (W * (0.32 + hash(i * 7) * 0.25));
        const length = 35 + seed * 100;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + side * length * 0.25, y + length);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  window.RacingGame = RacingGame;
})();
