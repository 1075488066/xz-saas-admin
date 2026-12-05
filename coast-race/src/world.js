import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const ROAD_HALF = 10.5;
const SEGMENT_LENGTH = 24;
const SEGMENT_COUNT = 34;
const PLAYER_Z = 6;

const curveAt = (s) => Math.sin(s * 0.0016) * 11 + Math.sin(s * 0.00057 + 1.2) * 19;
const curveSlope = (s) => Math.cos(s * 0.0016) * 0.0176 + Math.cos(s * 0.00057 + 1.2) * 0.01083;

function canvasTexture(draw, size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  draw(context, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function mergedMesh(geometries, material) {
  const merged = mergeGeometries(geometries, false);
  geometries.forEach((geometry) => geometry.dispose());
  return new THREE.Mesh(merged, material);
}

export class CoastWorld {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xe8b58d, 0.0034);
    this.camera = new THREE.PerspectiveCamera(59, 1, 0.1, 900);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.clock = new THREE.Clock();
    this.roadSegments = [];
    this.scenery = [];
    this.traffic = [];
    this.time = 0;
    this.distance = 0;
    this.cameraShake = 0;
    this.boostFov = 0;

    this.createLights();
    this.createSky();
    this.createOcean();
    this.createRoad();
    this.createScenery();
    this.player = this.createCar(0xf06a4f, true);
    this.scene.add(this.player.group);
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  createLights() {
    const hemisphere = new THREE.HemisphereLight(0xffddba, 0x28565a, 2.25);
    this.scene.add(hemisphere);

    this.sunLight = new THREE.DirectionalLight(0xffd0a0, 3.2);
    this.sunLight.position.set(-35, 55, 25);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1536, 1536);
    this.sunLight.shadow.camera.left = -28;
    this.sunLight.shadow.camera.right = 28;
    this.sunLight.shadow.camera.top = 35;
    this.sunLight.shadow.camera.bottom = -25;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 140;
    this.sunLight.shadow.bias = -0.00035;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const fill = new THREE.DirectionalLight(0x8fd7dc, 0.8);
    fill.position.set(30, 18, -30);
    this.scene.add(fill);
  }

  createSky() {
    const skyGeometry = new THREE.SphereGeometry(700, 32, 18);
    const skyMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x315d73) },
        middleColor: { value: new THREE.Color(0xd88e79) },
        bottomColor: { value: new THREE.Color(0xffd39a) }
      },
      vertexShader: `
        varying vec3 vPosition;
        void main() {
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPosition;
        uniform vec3 topColor;
        uniform vec3 middleColor;
        uniform vec3 bottomColor;
        void main() {
          float h = normalize(vPosition).y;
          vec3 low = mix(bottomColor, middleColor, smoothstep(-0.06, 0.18, h));
          vec3 color = mix(low, topColor, smoothstep(0.12, 0.65, h));
          gl_FragColor = vec4(color, 1.0);
        }
      `
    });
    this.sky = new THREE.Mesh(skyGeometry, skyMaterial);
    this.scene.add(this.sky);

    const sunTexture = canvasTexture((ctx, size) => {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, "rgba(255,244,196,1)");
      gradient.addColorStop(0.22, "rgba(255,211,126,.95)");
      gradient.addColorStop(0.45, "rgba(255,177,102,.28)");
      gradient.addColorStop(1, "rgba(255,160,90,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    });
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTexture, transparent: true, depthWrite: false, fog: false }));
    sprite.scale.set(180, 180, 1);
    sprite.position.set(-125, 63, -390);
    this.sun = sprite;
    this.scene.add(sprite);

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(21, 48),
      new THREE.MeshBasicMaterial({ color: 0xffe2a1, fog: false })
    );
    disc.position.set(-125, 63, -385);
    this.sunDisc = disc;
    this.scene.add(disc);

    const cloudTexture = canvasTexture((ctx, size) => {
      ctx.clearRect(0, 0, size, size);
      const gradient = ctx.createLinearGradient(0, 0, size, 0);
      gradient.addColorStop(0, "rgba(255,225,196,0)");
      gradient.addColorStop(0.25, "rgba(255,225,196,.24)");
      gradient.addColorStop(0.7, "rgba(255,225,196,.16)");
      gradient.addColorStop(1, "rgba(255,225,196,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(size * 0.5, size * 0.55, size * 0.44, size * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }, 512);
    this.clouds = [];
    for (let i = 0; i < 6; i += 1) {
      const cloud = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTexture, transparent: true, depthWrite: false, fog: false }));
      cloud.scale.set(180 + i * 18, 45, 1);
      cloud.position.set(-210 + i * 92, 85 + (i % 3) * 25, -360 - i * 24);
      this.clouds.push(cloud);
      this.scene.add(cloud);
    }
  }

  createOcean() {
    const waterTexture = canvasTexture((ctx, size) => {
      ctx.fillStyle = "#2c7f84";
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = "rgba(168,224,213,.23)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 24; i += 1) {
        const y = (i * 41) % size;
        const x = (i * 73) % size;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 22, y - 4, x + 52, y);
        ctx.stroke();
      }
    });
    waterTexture.wrapS = waterTexture.wrapT = THREE.RepeatWrapping;
    waterTexture.repeat.set(12, 42);
    this.waterTexture = waterTexture;

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(250, 1100),
      new THREE.MeshStandardMaterial({ map: waterTexture, color: 0x4b9b9a, roughness: 0.38, metalness: 0.12 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(-142, -1.8, -420);
    water.receiveShadow = true;
    this.scene.add(water);

    const beachTexture = canvasTexture((ctx, size) => {
      ctx.fillStyle = "#d9b77d";
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 700; i += 1) {
        const shade = 155 + Math.floor(Math.random() * 70);
        ctx.fillStyle = `rgba(${shade + 35},${shade + 10},${shade - 35},.25)`;
        ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
      }
    });
    beachTexture.wrapS = beachTexture.wrapT = THREE.RepeatWrapping;
    beachTexture.repeat.set(3, 18);
    this.beachTexture = beachTexture;
  }

  createRoad() {
    this.materials = {
      asphalt: new THREE.MeshStandardMaterial({ color: 0x354348, roughness: 0.93 }),
      line: new THREE.MeshBasicMaterial({ color: 0xf4ead5 }),
      yellow: new THREE.MeshBasicMaterial({ color: 0xf4c866 }),
      sand: new THREE.MeshStandardMaterial({ map: this.beachTexture, color: 0xe1c18c, roughness: 1 }),
      grass: new THREE.MeshStandardMaterial({ color: 0x526c50, roughness: 1 }),
      post: new THREE.MeshStandardMaterial({ color: 0xe9e4d3, roughness: 0.6 })
    };

    const roadGeometry = new THREE.BoxGeometry(ROAD_HALF * 2, 0.16, SEGMENT_LENGTH + 0.12);
    const shoulderGeometry = new THREE.BoxGeometry(7.5, 0.12, SEGMENT_LENGTH + 0.1);
    const groundGeometry = new THREE.BoxGeometry(30, 0.12, SEGMENT_LENGTH + 0.1);

    for (let i = 0; i < SEGMENT_COUNT; i += 1) {
      const group = new THREE.Group();
      const road = new THREE.Mesh(roadGeometry, this.materials.asphalt);
      road.position.y = -0.08;
      road.receiveShadow = true;
      group.add(road);

      const sand = new THREE.Mesh(shoulderGeometry, this.materials.sand);
      sand.position.set(-14.25, -0.18, 0);
      sand.receiveShadow = true;
      group.add(sand);

      const ground = new THREE.Mesh(groundGeometry, this.materials.grass);
      ground.position.set(25.5, -0.2, 0);
      ground.receiveShadow = true;
      group.add(ground);

      const markings = [];
      const addMark = (width, length, x, z, yellow = false) => {
        const geometry = new THREE.BoxGeometry(width, 0.018, length);
        geometry.translate(x, 0.015, z);
        if (yellow) {
          const mesh = new THREE.Mesh(geometry, this.materials.yellow);
          group.add(mesh);
        } else {
          markings.push(geometry);
        }
      };
      addMark(0.16, SEGMENT_LENGTH, -9.85, 0);
      addMark(0.16, SEGMENT_LENGTH, 9.85, 0);
      [-5.25, 0, 5.25].forEach((lane) => addMark(0.13, 5.4, lane, -3));
      group.add(mergedMesh(markings, this.materials.line));

      const postGeometry = new THREE.BoxGeometry(0.16, 0.8, 0.16);
      [-10.25, 10.25].forEach((x) => {
        const post = new THREE.Mesh(postGeometry, this.materials.post);
        post.position.set(x, 0.35, -SEGMENT_LENGTH / 2 + 2);
        group.add(post);
      });

      group.userData.z = PLAYER_Z + 12 - i * SEGMENT_LENGTH;
      this.positionRoadSegment(group, this.distance);
      this.roadSegments.push(group);
      this.scene.add(group);
    }
  }

  positionRoadSegment(group, distance) {
    const z = group.userData.z;
    const s = distance - z;
    group.position.set(curveAt(s), 0, z);
    group.rotation.y = -Math.atan(curveSlope(s));
  }

  createScenery() {
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x806047, roughness: 1 });
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x315f48, roughness: 0.9, side: THREE.DoubleSide });
    const trunkGeometry = new THREE.CylinderGeometry(0.16, 0.28, 6.2, 7);
    const leafGeometries = [];
    for (let i = 0; i < 7; i += 1) {
      const leaf = new THREE.ConeGeometry(0.72, 4.6, 4);
      leaf.translate(0, 2.1, 0);
      leaf.rotateZ(Math.PI / 2 + 0.16);
      leaf.rotateY((i / 7) * Math.PI * 2);
      leaf.translate(0, 6.1, 0);
      leafGeometries.push(leaf);
    }
    const leavesGeometry = mergeGeometries(leafGeometries, false);

    for (let i = 0; i < 32; i += 1) {
      const palm = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
      trunk.position.y = 3.1;
      trunk.rotation.z = i % 2 ? 0.055 : -0.045;
      trunk.castShadow = true;
      const leaves = new THREE.Mesh(leavesGeometry, leafMaterial);
      leaves.castShadow = true;
      palm.add(trunk, leaves);
      const side = i % 2 === 0 ? -1 : 1;
      palm.userData = {
        z: -20 - i * 24 - (i % 3) * 7,
        offset: side * (15 + (i * 7) % 10),
        scale: 0.75 + (i % 5) * 0.09
      };
      palm.scale.setScalar(palm.userData.scale);
      this.scenery.push(palm);
      this.scene.add(palm);
    }

    const rockMaterial = new THREE.MeshStandardMaterial({ color: 0x7b7764, roughness: 1 });
    for (let i = 0; i < 22; i += 1) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockMaterial);
      rock.scale.set(0.7 + (i % 4), 0.45 + (i % 3) * 0.35, 0.8 + (i % 5) * 0.4);
      rock.userData = { z: -35 - i * 35, offset: 14 + (i * 3) % 13, rock: true };
      rock.rotation.set(i * 0.3, i * 1.2, i * 0.17);
      this.scenery.push(rock);
      this.scene.add(rock);
    }

    const signTexture = canvasTexture((ctx, size) => {
      ctx.fillStyle = "#173f46";
      ctx.fillRect(0, 0, size, size / 2);
      ctx.strokeStyle = "#e9e4c9";
      ctx.lineWidth = 5;
      ctx.strokeRect(10, 10, size - 20, size / 2 - 20);
      ctx.fillStyle = "#fff4d8";
      ctx.font = "700 30px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("COAST  07", size / 2, 65);
      ctx.font = "18px sans-serif";
      ctx.fillText("NEXT  2 KM", size / 2, 98);
    }, 256);
    const signMaterial = new THREE.MeshBasicMaterial({ map: signTexture, side: THREE.DoubleSide });
    this.sign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), signMaterial);
    this.sign.position.set(14, 4.5, -95);
    this.scene.add(this.sign);
  }

  createCar(color, isPlayer = false) {
    const group = new THREE.Group();
    const paint = new THREE.MeshStandardMaterial({ color, metalness: 0.38, roughness: 0.28 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x101b1d, metalness: 0.35, roughness: 0.2 });
    const tire = new THREE.MeshStandardMaterial({ color: 0x0b0e0f, roughness: 0.88 });
    const rim = new THREE.MeshStandardMaterial({ color: 0xa8b0a8, metalness: 0.8, roughness: 0.25 });
    const tail = new THREE.MeshStandardMaterial({ color: 0xff3d2f, emissive: 0xff2418, emissiveIntensity: 1.7 });
    const head = new THREE.MeshStandardMaterial({ color: 0xfff2c5, emissive: 0xffe5a0, emissiveIntensity: 1.4 });

    const body = new THREE.Mesh(new RoundedBoxGeometry(2.08, 0.58, 4.35, 3, 0.18), paint);
    body.position.y = 0.62;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const hood = new THREE.Mesh(new RoundedBoxGeometry(1.92, 0.28, 1.35, 2, 0.12), paint);
    hood.position.set(0, 0.87, -1.35);
    hood.castShadow = true;
    group.add(hood);

    const cabin = new THREE.Mesh(new RoundedBoxGeometry(1.68, 0.58, 2.05, 3, 0.2), dark);
    cabin.position.set(0, 1.1, 0.18);
    cabin.castShadow = true;
    group.add(cabin);

    const roof = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.12, 1.55, 2, 0.06), paint);
    roof.position.set(0, 1.42, 0.28);
    group.add(roof);

    if (isPlayer) {
      const stripeMaterial = new THREE.MeshBasicMaterial({ color: 0xfff2dc });
      [-0.23, 0.23].forEach((x) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 1.2), stripeMaterial);
        stripe.position.set(x, 1.02, -1.35);
        group.add(stripe);
      });
      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.1, 0.42), dark);
      spoiler.position.set(0, 1.03, 1.94);
      group.add(spoiler);
      [-0.68, 0.68].forEach((x) => {
        const support = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.12), dark);
        support.position.set(x, 0.88, 1.9);
        group.add(support);
      });
    }

    const wheelGeometry = new THREE.CylinderGeometry(0.37, 0.37, 0.3, 14);
    const rimGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.315, 10);
    const wheels = [];
    [-1.04, 1.04].forEach((x) => {
      [-1.38, 1.38].forEach((z) => {
        const wheel = new THREE.Mesh(wheelGeometry, tire);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.39, z);
        wheel.castShadow = true;
        const hub = new THREE.Mesh(rimGeometry, rim);
        hub.rotation.z = Math.PI / 2;
        wheel.add(hub);
        group.add(wheel);
        wheels.push(wheel);
      });
    });

    [-0.67, 0.67].forEach((x) => {
      const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.055), tail);
      tailLight.position.set(x, 0.72, 2.19);
      group.add(tailLight);
      const headLight = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.055), head);
      headLight.position.set(x, 0.7, -2.19);
      group.add(headLight);
    });

    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 0.09), dark);
    bumper.position.set(0, 0.43, 2.2);
    group.add(bumper);

    const flames = [];
    if (isPlayer) {
      [-0.52, 0.52].forEach((x) => {
        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 1.25, 8),
          new THREE.MeshBasicMaterial({ color: 0x75e8ff, transparent: true, opacity: 0.85 })
        );
        flame.rotation.x = Math.PI / 2;
        flame.position.set(x, 0.5, 2.8);
        flame.visible = false;
        group.add(flame);
        flames.push(flame);
      });
    }

    return { group, wheels, flames, body };
  }

  createPickup() {
    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65, 0),
      new THREE.MeshStandardMaterial({ color: 0x72e8ef, emissive: 0x2bbbc8, emissiveIntensity: 1.5, metalness: 0.3, roughness: 0.2 })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.045, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xb8fbff, transparent: true, opacity: 0.75 })
    );
    group.add(core, ring);
    group.userData.core = core;
    group.userData.ring = ring;
    this.scene.add(group);
    return group;
  }

  removeTrafficCar(car) {
    this.scene.remove(car.group);
    car.group.traverse((object) => {
      if (object.geometry && !object.geometry.userData.shared) object.geometry.dispose();
    });
  }

  resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  }

  updateRoad(distance, dt) {
    const travel = Math.max(0, distance - (this.lastDistance ?? distance));
    this.lastDistance = distance;
    this.distance = distance;
    for (const segment of this.roadSegments) {
      segment.userData.z += travel;
      if (segment.userData.z > 30) segment.userData.z -= SEGMENT_LENGTH * SEGMENT_COUNT;
      this.positionRoadSegment(segment, distance);
    }
    for (const item of this.scenery) {
      item.userData.z += travel;
      if (item.userData.z > 28) item.userData.z -= SEGMENT_LENGTH * SEGMENT_COUNT;
      const s = distance - item.userData.z;
      const side = Math.sign(item.userData.offset) || 1;
      const offset = Math.abs(item.userData.offset);
      item.position.set(curveAt(s) + side * offset, item.userData.rock ? -0.05 : 0, item.userData.z);
      item.rotation.y = -Math.atan(curveSlope(s)) + (item.userData.rock ? item.rotation.y : 0);
    }
    if (this.sign) {
      this.signZ = (this.signZ ?? -95) + travel;
      if (this.signZ > 30) this.signZ -= 650;
      const z = this.signZ;
      this.sign.position.set(curveAt(distance - z) + 14, 4.5, z);
      this.sign.rotation.y = -Math.atan(curveSlope(distance - z));
    }
    this.waterTexture.offset.y -= dt * 0.006;
    this.sky.position.x = this.camera.position.x;
    this.sky.position.z = this.camera.position.z;
    this.sun.position.x = this.camera.position.x - 125;
    this.sunDisc.position.x = this.camera.position.x - 125;
    this.sun.position.z = this.camera.position.z - 390;
    this.sunDisc.position.z = this.camera.position.z - 385;
  }

  moveWithRoad(object, z, lateral, y = 0) {
    const s = this.distance - z;
    object.position.set(curveAt(s) + lateral, y, z);
    object.rotation.y = -Math.atan(curveSlope(s));
  }

  updatePlayer(lateral, speedRatio, steering, boosting, dt, collisionShake = 0) {
    this.cameraShake = Math.max(this.cameraShake, collisionShake);
    const playerS = this.distance - PLAYER_Z;
    const roadX = curveAt(playerS);
    this.player.group.position.x = roadX + lateral;
    this.player.group.position.z = PLAYER_Z;
    this.player.group.position.y = Math.sin(this.time * 12) * 0.012 * speedRatio;
    this.player.group.rotation.y = -Math.atan(curveSlope(playerS)) - steering * 0.075;
    this.player.group.rotation.z = -steering * 0.045;
    this.player.body.rotation.x = boosting ? -0.025 : 0;
    this.player.flames.forEach((flame, index) => {
      flame.visible = boosting;
      if (boosting) {
        flame.scale.y = 0.7 + Math.random() * 0.65;
        flame.material.opacity = 0.65 + Math.random() * 0.3;
      }
    });

    const lookAhead = this.distance + 24;
    const targetX = curveAt(lookAhead) + lateral * 0.24;
    const cameraX = roadX + lateral * 0.63 + steering * 0.35;
    const menu = this.menuBlend > 0.5;
    const desiredX = menu ? roadX + 4.8 : cameraX;
    const desiredY = menu ? 3.6 : 4.25;
    const desiredZ = menu ? 12.2 : 10.4;
    this.camera.position.x += (desiredX - this.camera.position.x) * Math.min(1, dt * 4.5);
    this.camera.position.y += (desiredY - this.camera.position.y) * Math.min(1, dt * 4);
    this.camera.position.z += (desiredZ - this.camera.position.z) * Math.min(1, dt * 5);
    if (this.cameraShake > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.5;
      this.cameraShake *= Math.pow(0.02, dt);
    }
    const lookX = menu ? roadX - 3.2 : targetX;
    this.camera.lookAt(lookX, menu ? 2.1 : 1.15, menu ? -18 : -30);
    const targetFov = 59 + (boosting ? 10 : 0) + speedRatio * 2;
    this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 4);
    this.camera.updateProjectionMatrix();

    this.sunLight.position.set(this.player.group.position.x - 35, 55, 25);
    this.sunLight.target.position.set(this.player.group.position.x, 0, -15);
    this.sunLight.target.updateMatrixWorld();
  }

  updatePickup(group, z, lateral, dt) {
    this.moveWithRoad(group, z, lateral, 1.2 + Math.sin(this.time * 3) * 0.2);
    group.userData.core.rotation.y += dt * 2.4;
    group.userData.core.rotation.x += dt * 0.8;
    group.userData.ring.rotation.z += dt * 1.3;
  }

  render(dt) {
    this.time += dt;
    this.renderer.render(this.scene, this.camera);
  }
}

export { PLAYER_Z, ROAD_HALF, SEGMENT_LENGTH, SEGMENT_COUNT, curveAt };
