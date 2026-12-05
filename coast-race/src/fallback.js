const PLAYER_Z = 6;
const LANE_SCALE = 10.5;

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  const left = x - width / 2;
  const top = y - height;
  ctx.beginPath();
  ctx.moveTo(left + r, top);
  ctx.lineTo(left + width - r, top);
  ctx.quadraticCurveTo(left + width, top, left + width, top + r);
  ctx.lineTo(left + width, top + height - r);
  ctx.quadraticCurveTo(left + width, top + height, left + width - r, top + height);
  ctx.lineTo(left + r, top + height);
  ctx.quadraticCurveTo(left, top + height, left, top + height - r);
  ctx.lineTo(left, top + r);
  ctx.quadraticCurveTo(left, top, left + r, top);
  ctx.closePath();
}

export class Coast2DWorld {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    if (!this.ctx) throw new Error("Canvas 2D is unavailable");
    this.traffic = [];
    this.scene = { add() {} };
    this.menuBlend = 1;
    this.distance = 0;
    this.lateral = 0;
    this.steering = 0;
    this.boosting = false;
    this.speedRatio = 0;
    this.time = 0;
    this.cameraShake = 0;
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  createCar(color, isPlayer = false) {
    return {
      color,
      isPlayer,
      group: { rotation: { z: 0 } },
      body: { rotation: { x: 0 } },
      flames: [],
      wheels: []
    };
  }

  createPickup() {
    return { group: { traverse() {} } };
  }

  removeTrafficCar() {}
  moveWithRoad() {}
  updatePickup() {}

  updateRoad(distance) {
    this.distance = distance;
  }

  updatePlayer(lateral, speedRatio, steering, boosting, dt, shake = 0) {
    this.lateral = lateral;
    this.speedRatio = speedRatio;
    this.steering = steering;
    this.boosting = boosting;
    this.cameraShake = Math.max(this.cameraShake, shake);
    if (this.cameraShake > 0.01) this.cameraShake *= Math.pow(0.03, dt);
  }

  project(z) {
    const w = this.width;
    const h = this.height;
    const p = Math.max(0, PLAYER_Z - z);
    const depth = Math.min(1, p / 300);
    const perspective = Math.pow(1 - depth, 1.55);
    const horizon = h * (w < 700 ? 0.39 : 0.43);
    const roadBottom = h * 1.04;
    const y = horizon + (roadBottom - horizon) * perspective;
    const half = w * (w < 700 ? 0.48 : 0.36) * perspective + w * 0.008;
    const bend = Math.sin(this.distance * 0.0008 + p * 0.012) * w * 0.075 * depth;
    const baseX = w * (w < 700 ? 0.5 : 0.55) + bend;
    return { x: baseX, y, half, scale: perspective, p };
  }

  render(dt) {
    this.time += dt;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.save();
    if (this.cameraShake > 0.1) {
      ctx.translate((Math.random() - 0.5) * this.cameraShake * 18, (Math.random() - 0.5) * this.cameraShake * 10);
    }
    this.drawSky(ctx, w, h);
    this.drawOcean(ctx, w, h);
    this.drawMountains(ctx, w, h);
    this.drawRoad(ctx, w, h);
    this.drawRoadside(ctx, w, h);
    this.drawObjects(ctx);
    if (this.boosting) this.drawSpeedLines(ctx, w, h);
    ctx.restore();
  }

  drawSky(ctx, w, h) {
    const horizon = h * (w < 700 ? 0.39 : 0.43);
    const gradient = ctx.createLinearGradient(0, 0, 0, horizon * 1.2);
    gradient.addColorStop(0, "#315d73");
    gradient.addColorStop(0.52, "#b77f79");
    gradient.addColorStop(0.83, "#efb18b");
    gradient.addColorStop(1, "#ffd59c");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, horizon + 2);

    const sunX = w * (w < 700 ? 0.73 : 0.69);
    const sunY = horizon * 0.57;
    const radius = Math.min(58, w * 0.075);
    const glow = ctx.createRadialGradient(sunX, sunY, radius * 0.3, sunX, sunY, radius * 3.2);
    glow.addColorStop(0, "rgba(255,226,157,.45)");
    glow.addColorStop(1, "rgba(255,196,124,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - radius * 3.2, sunY - radius * 3.2, radius * 6.4, radius * 6.4);
    ctx.fillStyle = "#ffe3a0";
    ctx.beginPath();
    ctx.arc(sunX, sunY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(222,157,124,.38)";
    for (let i = 0; i < 4; i += 1) ctx.fillRect(sunX - radius, sunY + i * 9 + 7, radius * 2, 2 + i * 0.5);

    ctx.fillStyle = "rgba(255,224,196,.13)";
    for (let i = 0; i < 5; i += 1) {
      const x = ((i * w * 0.27 + this.time * 1.5) % (w * 1.3)) - w * 0.15;
      const y = horizon * (0.25 + i * 0.12);
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.12, 5 + i, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawOcean(ctx, w, h) {
    const horizon = h * (w < 700 ? 0.39 : 0.43);
    const ocean = ctx.createLinearGradient(0, horizon, 0, h);
    ocean.addColorStop(0, "#6b9c94");
    ocean.addColorStop(0.35, "#397e7d");
    ocean.addColorStop(1, "#1d565b");
    ctx.fillStyle = ocean;
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(w * 0.54, horizon);
    ctx.lineTo(w * 0.34, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(218,241,218,.25)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 22; i += 1) {
      const p = i / 22;
      const y = horizon + p * (h - horizon) * 0.8;
      const left = 8;
      const right = w * (0.48 - p * 0.17);
      const offset = Math.sin(this.time * 0.7 + i) * 15;
      ctx.beginPath();
      ctx.moveTo(left + (i % 4) * 13, y);
      ctx.quadraticCurveTo((left + right) / 2 + offset, y - 3, right - (i % 3) * 20, y);
      ctx.stroke();
    }
  }

  drawMountains(ctx, w, h) {
    const horizon = h * (w < 700 ? 0.39 : 0.43);
    ctx.fillStyle = "#315c55";
    ctx.beginPath();
    ctx.moveTo(w * 0.39, horizon);
    ctx.lineTo(w * 0.48, horizon - h * 0.1);
    ctx.lineTo(w * 0.55, horizon - h * 0.045);
    ctx.lineTo(w * 0.64, horizon - h * 0.14);
    ctx.lineTo(w * 0.76, horizon);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#23483f";
    ctx.beginPath();
    ctx.moveTo(w * 0.62, horizon);
    ctx.lineTo(w * 0.73, horizon - h * 0.08);
    ctx.lineTo(w * 0.82, horizon - h * 0.055);
    ctx.lineTo(w, horizon - h * 0.13);
    ctx.lineTo(w, horizon);
    ctx.closePath();
    ctx.fill();
  }

  quad(ctx, a, b, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(a.x - a.half, a.y);
    ctx.lineTo(a.x + a.half, a.y);
    ctx.lineTo(b.x + b.half, b.y);
    ctx.lineTo(b.x - b.half, b.y);
    ctx.closePath();
    ctx.fill();
  }

  drawRoad(ctx, w, h) {
    const far = this.project(-300);
    const near = this.project(PLAYER_Z);
    this.quad(ctx, far, near, "#c5a675");

    const step = 8;
    for (let z = -300; z < PLAYER_Z; z += step) {
      const a = this.project(z + step);
      const b = this.project(z);
      const index = Math.floor((this.distance + z) / 12);
      this.quad(ctx, a, b, index % 2 ? "#354348" : "#303e43");

      if (index % 3 === 0) {
        [-5.25, 0, 5.25].forEach((lane) => {
          const ax = a.x + (lane / LANE_SCALE) * a.half;
          const bx = b.x + (lane / LANE_SCALE) * b.half;
          ctx.strokeStyle = "rgba(244,234,213,.65)";
          ctx.lineWidth = Math.max(0.6, a.scale * 2);
          ctx.beginPath();
          ctx.moveTo(ax, a.y);
          ctx.lineTo(bx, b.y);
          ctx.stroke();
        });
      }
      [-9.85, 9.85].forEach((edge) => {
        ctx.strokeStyle = "rgba(244,234,213,.75)";
        ctx.lineWidth = Math.max(0.8, a.scale * 2.4);
        ctx.beginPath();
        ctx.moveTo(a.x + edge / LANE_SCALE * a.half, a.y);
        ctx.lineTo(b.x + edge / LANE_SCALE * b.half, b.y);
        ctx.stroke();
      });
    }

    const haze = ctx.createLinearGradient(0, far.y - 20, 0, far.y + h * 0.2);
    haze.addColorStop(0, "rgba(238,183,139,.35)");
    haze.addColorStop(1, "rgba(238,183,139,0)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, far.y - 20, w, h * 0.25);
  }

  drawRoadside(ctx, w, h) {
    for (let i = 0; i < 14; i += 1) {
      const z = -295 + ((i * 34 + this.distance * 2.2) % 300);
      const p = this.project(z);
      const side = i % 2 ? 1 : -1;
      const x = p.x + side * p.half * 1.22;
      const size = p.scale * Math.min(95, w * 0.11);
      if (size < 3) continue;
      ctx.save();
      ctx.translate(x, p.y);
      ctx.strokeStyle = "#254738";
      ctx.lineWidth = Math.max(1, size * 0.055);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(size * 0.08, -size * 0.55, side * size * 0.08, -size);
      ctx.stroke();
      ctx.fillStyle = "#315b43";
      for (let leaf = 0; leaf < 6; leaf += 1) {
        const angle = (leaf / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(angle) * size * 0.25,
          -size + Math.sin(angle) * size * 0.09,
          size * 0.34,
          size * 0.09,
          angle * 0.25,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawObjects(ctx) {
    const objects = [
      ...this.traffic.map((car) => ({ z: car.z, type: "car", data: car })),
      ...(this.pickup ? [{ z: this.pickup.z, type: "pickup", data: this.pickup }] : [])
    ];
    objects.sort((a, b) => a.z - b.z);
    for (const object of objects) {
      if (object.z > PLAYER_Z || object.z < -295) continue;
      const p = this.project(object.z);
      const lane = object.type === "car" ? object.data.lane : object.data.lane;
      const x = p.x + lane / LANE_SCALE * p.half;
      if (object.type === "car") this.drawCar(ctx, x, p.y, p.half * 0.19, object.data.color, p.scale);
      else this.drawPickup(ctx, x, p.y - p.half * 0.18, p.half * 0.09);
    }
    const player = this.project(PLAYER_Z);
    const x = player.x + this.lateral / LANE_SCALE * player.half;
    const y = this.height * 0.88;
    const width = Math.min(this.width * 0.145, player.half * 0.23);
    this.drawCar(ctx, x, y, width, 0xf06a4f, 1, true);
  }

  drawCar(ctx, x, y, width, color, scale, player = false) {
    const height = width * 0.72;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(player ? -this.steering * 0.035 : 0);
    ctx.fillStyle = "rgba(5,17,18,.38)";
    ctx.beginPath();
    ctx.ellipse(0, 2, width * 0.55, width * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    if (player && this.boosting) {
      const flame = ctx.createLinearGradient(0, 0, 0, width * 0.8);
      flame.addColorStop(0, "rgba(210,255,255,.95)");
      flame.addColorStop(1, "rgba(83,215,223,0)");
      ctx.fillStyle = flame;
      [-width * 0.27, width * 0.27].forEach((exhaust) => {
        ctx.beginPath();
        ctx.moveTo(exhaust - width * 0.06, -height * 0.06);
        ctx.lineTo(exhaust + width * 0.06, -height * 0.06);
        ctx.lineTo(exhaust, width * (0.45 + Math.random() * 0.25));
        ctx.closePath();
        ctx.fill();
      });
    }

    ctx.fillStyle = "#0a1112";
    roundedRect(ctx, -width * 0.47, -height * 0.3, width * 0.15, height * 0.45, width * 0.04);
    ctx.fill();
    roundedRect(ctx, width * 0.47, -height * 0.3, width * 0.15, height * 0.45, width * 0.04);
    ctx.fill();

    ctx.fillStyle = this.hex(color);
    roundedRect(ctx, 0, 0, width * 0.96, height * 0.64, width * 0.1);
    ctx.fill();
    ctx.fillStyle = this.shade(color, -28);
    roundedRect(ctx, 0, -height * 0.38, width * 0.84, height * 0.36, width * 0.09);
    ctx.fill();
    ctx.fillStyle = "#132629";
    roundedRect(ctx, 0, -height * 0.48, width * 0.64, height * 0.25, width * 0.07);
    ctx.fill();
    ctx.fillStyle = "rgba(166,211,204,.35)";
    ctx.beginPath();
    ctx.moveTo(-width * 0.27, -height * 0.47);
    ctx.lineTo(width * 0.27, -height * 0.47);
    ctx.lineTo(width * 0.21, -height * 0.31);
    ctx.lineTo(-width * 0.21, -height * 0.31);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = "#ff4938";
    ctx.shadowBlur = 12 * scale;
    ctx.fillStyle = "#ff5948";
    ctx.fillRect(-width * 0.37, -height * 0.19, width * 0.24, Math.max(2, height * 0.075));
    ctx.fillRect(width * 0.13, -height * 0.19, width * 0.24, Math.max(2, height * 0.075));
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#0a1110";
    ctx.fillRect(-width * 0.39, -height * 0.08, width * 0.78, height * 0.12);
    ctx.fillStyle = "#d6d8c8";
    ctx.font = `${Math.max(6, width * 0.09)}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(player ? "COAST 07" : "RUSH", 0, -height * 0.005);
    if (player) {
      ctx.fillStyle = "rgba(255,244,220,.85)";
      ctx.fillRect(-width * 0.08, -height * 0.64, width * 0.055, height * 0.28);
      ctx.fillRect(width * 0.025, -height * 0.64, width * 0.055, height * 0.28);
    }
    ctx.restore();
  }

  drawPickup(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.time * 1.2);
    ctx.shadowColor = "#72e8ef";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "rgba(114,232,239,.25)";
    ctx.strokeStyle = "#a8f8ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.7, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawSpeedLines(ctx, w, h) {
    ctx.strokeStyle = "rgba(255,236,170,.28)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i += 1) {
      const side = i % 2 ? 1 : -1;
      const x = w / 2 + side * w * (0.2 + ((i * 0.13) % 0.3));
      const y = h * (0.35 + ((i * 0.17 + this.time) % 0.55));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + side * 18, y + 70);
      ctx.stroke();
    }
  }

  hex(color) {
    return `#${color.toString(16).padStart(6, "0")}`;
  }

  shade(color, amount) {
    const r = Math.max(0, Math.min(255, (color >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((color >> 8) & 255) + amount));
    const b = Math.max(0, Math.min(255, (color & 255) + amount));
    return `rgb(${r},${g},${b})`;
  }
}
