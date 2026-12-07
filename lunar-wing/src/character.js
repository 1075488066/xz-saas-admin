import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const TAU = Math.PI * 2;

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.02,
    ...options
  });
}

export function createCharacter() {
  const root = new THREE.Group();
  root.name = "LunarWing_StaticCharacter";

  const mats = {
    skin: material(0xffe5dc, { roughness: 0.72 }),
    skinShade: material(0xf3cfc8, { roughness: 0.75 }),
    hair: material(0xb9c9f2, { roughness: 0.48, metalness: 0.04 }),
    hairLight: material(0xd5ddfa, { roughness: 0.5 }),
    hairShade: material(0x9faede, { roughness: 0.55 }),
    white: material(0xf0ecf1, { roughness: 0.42, metalness: 0.03, side: THREE.DoubleSide }),
    whiteShade: material(0xdcd9ec, { roughness: 0.55, side: THREE.DoubleSide }),
    purple: material(0x54349a, { roughness: 0.4, metalness: 0.06, side: THREE.DoubleSide }),
    purpleLight: material(0x8060bd, { roughness: 0.45, side: THREE.DoubleSide }),
    purpleDark: material(0x30205f, { roughness: 0.48, side: THREE.DoubleSide }),
    gold: material(0xc7a35f, { roughness: 0.28, metalness: 0.72 }),
    goldLight: material(0xf1d797, { roughness: 0.25, metalness: 0.58 }),
    pearl: material(0xfff8e8, { roughness: 0.2, metalness: 0.08 }),
    wing: material(0xf2edf7, { roughness: 0.42, side: THREE.DoubleSide }),
    wingShade: material(0xcfc8ec, { roughness: 0.5, side: THREE.DoubleSide }),
    gem: material(0x7654d9, { roughness: 0.16, metalness: 0.25, emissive: 0x2a145f, emissiveIntensity: 0.35 }),
    eyeWhite: new THREE.MeshBasicMaterial({ color: 0xfffbf7, side: THREE.DoubleSide }),
    eyeDark: new THREE.MeshBasicMaterial({ color: 0x263454, side: THREE.DoubleSide }),
    eyeBlue: new THREE.MeshBasicMaterial({ color: 0x39b9ce, side: THREE.DoubleSide }),
    eyeTeal: new THREE.MeshBasicMaterial({ color: 0x75e4d3, side: THREE.DoubleSide }),
    eyeBlack: new THREE.MeshBasicMaterial({ color: 0x14243d, side: THREE.DoubleSide }),
    eyeLight: new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
    blush: new THREE.MeshBasicMaterial({ color: 0xeaa5ae, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }),
    mouth: new THREE.MeshBasicMaterial({ color: 0xb96f7c })
  };

  function add(geometry, mat, parent = root, name = "") {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function sphere(radius, mat, parent = root, scale = [1, 1, 1], position = [0, 0, 0]) {
    const mesh = add(new THREE.SphereGeometry(radius, 28, 20), mat, parent);
    mesh.scale.set(...scale);
    mesh.position.set(...position);
    return mesh;
  }

  function cylinder(radiusTop, radiusBottom, height, mat, parent = root, segments = 24) {
    return add(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), mat, parent);
  }

  function limb(startArray, endArray, radius, mat, parent = root) {
    const start = new THREE.Vector3(...startArray);
    const end = new THREE.Vector3(...endArray);
    const direction = end.clone().sub(start);
    const length = direction.length();
    const geometry = new THREE.CapsuleGeometry(radius, Math.max(0.01, length - radius * 2), 6, 14);
    const mesh = add(geometry, mat, parent);
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return mesh;
  }

  function tube(points, radius, mat, parent = root, segments = 24, radial = 7) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return add(new THREE.TubeGeometry(curve, segments, radius, radial, false), mat, parent);
  }

  function taperedStrand(points, radii, mat, parent = root, segments = 22, radial = 7) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const positions = [];
    const indices = [];
    const frames = curve.computeFrenetFrames(segments, false);
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const point = curve.getPointAt(t);
      const radius = typeof radii === "function" ? radii(t) : THREE.MathUtils.lerp(radii[0], radii[1], t);
      for (let j = 0; j < radial; j += 1) {
        const angle = (j / radial) * TAU;
        const normal = frames.normals[i];
        const binormal = frames.binormals[i];
        positions.push(
          point.x + radius * (Math.cos(angle) * normal.x + Math.sin(angle) * binormal.x),
          point.y + radius * (Math.cos(angle) * normal.y + Math.sin(angle) * binormal.y),
          point.z + radius * (Math.cos(angle) * normal.z + Math.sin(angle) * binormal.z)
        );
      }
    }
    for (let i = 0; i < segments; i += 1) {
      for (let j = 0; j < radial; j += 1) {
        const a = i * radial + j;
        const b = i * radial + ((j + 1) % radial);
        const c = (i + 1) * radial + j;
        const d = (i + 1) * radial + ((j + 1) % radial);
        indices.push(a, c, b, b, c, d);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return add(geometry, mat, parent);
  }

  function starGeometry(outer = 0.12, inner = 0.052, depth = 0.025) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = Math.PI / 2 + (i / 10) * TAU;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 1 });
  }

  function addStar(parent, position, scale = 1, mat = mats.goldLight) {
    const star = add(starGeometry(), mat, parent, "gold_star");
    star.position.set(...position);
    star.scale.setScalar(scale);
    return star;
  }

  function pearl(parent, position, radius = 0.045) {
    return sphere(radius, mats.pearl, parent, [1, 1, 1], position);
  }

  function feather(length = 0.55, width = 0.15, mat = mats.wing) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(width, length * 0.25, width * 0.85, length * 0.74, 0, length);
    shape.bezierCurveTo(-width * 0.85, length * 0.74, -width, length * 0.25, 0, 0);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.008,
      bevelSegments: 2,
      curveSegments: 10
    });
    geometry.translate(0, 0, -0.009);
    const group = new THREE.Group();
    add(geometry, mat, group, "feather");
    tube([[0, 0.06, 0.018], [0, length * 0.78, 0.018]], 0.009, mats.wingShade, group, 8, 5);
    return group;
  }

  // Legs and heeled shoes.
  [-1, 1].forEach((side) => {
    const x = side * 0.31;
    limb([x, 1.85, 0], [x, 0.91, 0.02], 0.145, mats.skin);
    limb([x, 0.94, 0.02], [x, 0.43, 0.08], 0.105, mats.skin);
    sphere(0.12, mats.skin, root, [0.9, 1, 0.9], [x, 0.91, 0.025]);

    const shoe = new THREE.Group();
    shoe.position.set(x, 0.25, 0.12);
    root.add(shoe);
    const upper = add(new RoundedBoxGeometry(0.29, 0.2, 0.55, 3, 0.075), mats.white, shoe);
    upper.position.set(0, 0.1, 0.08);
    const toe = sphere(0.16, mats.white, shoe, [0.92, 0.55, 1.45], [0, 0.075, 0.31]);
    toe.castShadow = true;
    const sole = add(new RoundedBoxGeometry(0.3, 0.045, 0.57, 2, 0.018), mats.gold, shoe);
    sole.position.set(0, -0.015, 0.08);
    const heel = cylinder(0.028, 0.045, 0.28, mats.gold, shoe, 10);
    heel.position.set(0, -0.17, -0.13);
    const ankle = add(new THREE.TorusGeometry(0.116, 0.018, 6, 20), mats.purpleLight, shoe);
    ankle.rotation.x = Math.PI / 2;
    ankle.position.set(0, 0.28, -0.015);
    const bow = new THREE.Group();
    bow.position.set(0, 0.25, -0.15);
    shoe.add(bow);
    [-1, 1].forEach((wingSide) => {
      const loop = sphere(0.1, mats.purple, bow, [1.25, 0.6, 0.35], [wingSide * 0.09, 0, 0]);
      loop.rotation.z = wingSide * 0.35;
    });
    sphere(0.04, mats.goldLight, bow, [1, 1, 1], [0, 0, -0.025]);
    addStar(shoe, [0, 0.1, 0.375], 0.42);
  });

  // Bell-shaped pleated skirt.
  function createSkirt() {
    const radial = 72;
    const rows = 22;
    const positions = [];
    const indices = [];
    for (let row = 0; row <= rows; row += 1) {
      const t = row / rows;
      const yBase = THREE.MathUtils.lerp(3.5, 1.58, t);
      const baseRadius = 0.35 + 0.72 * Math.pow(t, 0.72);
      for (let j = 0; j <= radial; j += 1) {
        const angle = (j / radial) * TAU;
        const pleat = 1 + Math.cos(angle * 12) * 0.035 * t;
        const hem = row === rows ? Math.cos(angle * 12) * 0.065 : 0;
        const r = baseRadius * pleat;
        positions.push(Math.cos(angle) * r, yBase + hem, Math.sin(angle) * r * 0.72);
      }
    }
    for (let row = 0; row < rows; row += 1) {
      for (let j = 0; j < radial; j += 1) {
        const a = row * (radial + 1) + j;
        const b = a + radial + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return add(geometry, mats.white, root, "pleated_skirt");
  }
  createSkirt();

  const hem = add(new THREE.TorusGeometry(1.035, 0.022, 7, 72), mats.gold, root);
  hem.rotation.x = Math.PI / 2;
  hem.scale.y = 0.72;
  hem.position.y = 1.59;

  const waist = cylinder(0.37, 0.37, 0.16, mats.purpleDark, root, 32);
  waist.position.y = 3.48;
  waist.scale.z = 0.72;
  const waistGold = add(new THREE.TorusGeometry(0.37, 0.025, 7, 36), mats.gold, root);
  waistGold.rotation.x = Math.PI / 2;
  waistGold.scale.y = 0.72;
  waistGold.position.y = 3.55;

  function fabricPanel(angle, width, topY, bottomY, mat, radius = 0.73, surface = "skirt") {
    const columns = 10;
    const rows = 18;
    const positions = [];
    const indices = [];
    const torso = [
      { y: 3.48, r: 0.34 }, { y: 3.76, r: 0.39 }, { y: 4.08, r: 0.49 },
      { y: 4.34, r: 0.53 }, { y: 4.48, r: 0.43 }
    ];
    const radiusAt = (y, t) => {
      if (surface === "bodice") {
        for (let i = 0; i < torso.length - 1; i += 1) {
          if (y >= torso[i].y && y <= torso[i + 1].y) {
            const mix = (y - torso[i].y) / (torso[i + 1].y - torso[i].y);
            return THREE.MathUtils.lerp(torso[i].r, torso[i + 1].r, mix);
          }
        }
        return y < torso[0].y ? torso[0].r : torso[torso.length - 1].r;
      }
      return 0.35 + 0.72 * Math.pow(t, 0.72);
    };
    for (let row = 0; row <= rows; row += 1) {
      const t = row / rows;
      for (let column = 0; column <= columns; column += 1) {
        const u = column / columns * 2 - 1;
        const y = THREE.MathUtils.lerp(topY, bottomY, t) + (row === rows ? Math.abs(u) * 0.11 : 0);
        const r = radiusAt(y, t) + 0.026;
        const panelWidth = width * (0.72 + t * 0.28);
        const theta = angle + u * panelWidth / Math.max(0.25, r) * 0.5;
        const depthScale = surface === "bodice" ? 0.66 : 0.72;
        positions.push(Math.sin(theta) * r, y, Math.cos(theta) * r * depthScale);
      }
    }
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const a = row * (columns + 1) + column;
        const b = a + columns + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return add(geometry, mat, root, surface === "bodice" ? "bodice_panel" : "overskirt_panel");
  }
  fabricPanel(0.42, 0.53, 3.47, 1.64, mats.purple, 0.72);
  fabricPanel(-0.92, 0.43, 3.45, 1.83, mats.purpleLight, 0.75);
  fabricPanel(2.75, 0.5, 3.45, 1.73, mats.purple, 0.74);
  fabricPanel(Math.PI, 0.58, 3.45, 1.82, mats.whiteShade, 0.75);

  // Embroidery on the skirt.
  [[-0.48, 2.35, 0.61, 0.65], [0.54, 2.12, 0.58, 0.6], [0.15, 2.82, 0.49, 0.45]].forEach(([x, y, z, scale], index) => {
    addStar(root, [x, y, z], scale * 0.65, index === 1 ? mats.gold : mats.goldLight);
  });
  tube([[-0.63, 3.15, 0.43], [-0.73, 2.55, 0.57], [-0.79, 1.96, 0.7]], 0.012, mats.purpleLight);
  tube([[0.68, 3.1, 0.38], [0.78, 2.48, 0.51], [0.83, 1.9, 0.64]], 0.012, mats.purpleLight);

  // Torso and bodice.
  const torsoProfiles = [
    { y: 3.48, r: 0.34 },
    { y: 3.76, r: 0.39 },
    { y: 4.08, r: 0.49 },
    { y: 4.34, r: 0.53 },
    { y: 4.48, r: 0.43 }
  ];
  const torsoPositions = [];
  const torsoIndices = [];
  const torsoSegments = 40;
  torsoProfiles.forEach((profile) => {
    for (let j = 0; j <= torsoSegments; j += 1) {
      const angle = (j / torsoSegments) * TAU;
      torsoPositions.push(Math.cos(angle) * profile.r, profile.y, Math.sin(angle) * profile.r * 0.66);
    }
  });
  for (let i = 0; i < torsoProfiles.length - 1; i += 1) {
    for (let j = 0; j < torsoSegments; j += 1) {
      const a = i * (torsoSegments + 1) + j;
      const b = a + torsoSegments + 1;
      torsoIndices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const torsoGeometry = new THREE.BufferGeometry();
  torsoGeometry.setAttribute("position", new THREE.Float32BufferAttribute(torsoPositions, 3));
  torsoGeometry.setIndex(torsoIndices);
  torsoGeometry.computeVertexNormals();
  add(torsoGeometry, mats.white, root, "bodice");

  fabricPanel(0, 0.42, 4.39, 3.48, mats.purple, 0.34, "bodice");

  const neck = cylinder(0.14, 0.16, 0.35, mats.skin, root);
  neck.position.y = 4.61;
  const collar = add(new THREE.TorusGeometry(0.18, 0.055, 8, 28), mats.purpleDark, root);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 4.67;
  const collarBow = new THREE.Group();
  collarBow.position.set(0, 4.55, 0.25);
  root.add(collarBow);
  [-1, 1].forEach((side) => {
    const ribbon = add(new THREE.ConeGeometry(0.12, 0.34, 4), mats.purple, collarBow);
    ribbon.position.set(side * 0.1, -0.12, 0);
    ribbon.rotation.z = side * -0.35;
  });
  addStar(collarBow, [0, 0.02, 0.05], 0.55);

  // Ornamental waist clasp.
  const clasp = new THREE.Group();
  clasp.position.set(0, 3.61, 0.29);
  root.add(clasp);
  const claspRing = add(new THREE.TorusGeometry(0.17, 0.027, 8, 32), mats.gold, clasp);
  const claspGem = sphere(0.11, mats.gem, clasp, [1, 1.15, 0.45], [0, 0, 0.025]);
  addStar(clasp, [0, 0, 0.09], 0.55, mats.pearl);
  [-1, 1].forEach((side) => {
    pearl(root, [side * 0.24, 4.13, 0.31], 0.038);
    pearl(root, [side * 0.31, 3.93, 0.28], 0.032);
  });

  // Arms, detached ruffled sleeves and cuffs.
  [-1, 1].forEach((side) => {
    const shoulder = [side * 0.48, 4.28, 0];
    const elbow = [side * 0.71, 3.86, 0.08];
    const wrist = side === -1 ? [-1.04, 3.54, 0.18] : [0.78, 3.35, 0.13];
    limb(shoulder, elbow, 0.12, mats.skin);
    limb(elbow, wrist, 0.095, mats.skin);
    sphere(0.105, mats.skin, root, [0.85, 1.25, 0.72], wrist);

    const sleeve = cylinder(0.22, 0.18, 0.25, mats.purple, root, 20);
    sleeve.position.set(side * 0.54, 4.2, 0.01);
    sleeve.rotation.z = side * -0.42;
    const ruffle = add(new THREE.TorusGeometry(0.19, 0.06, 7, 24), mats.purpleLight, root);
    ruffle.rotation.x = Math.PI / 2;
    ruffle.rotation.z = side * 0.3;
    ruffle.position.set(side * 0.61, 4.08, 0.03);
    const cuff = cylinder(0.115, 0.12, 0.16, mats.purpleDark, root, 18);
    cuff.position.copy(new THREE.Vector3(...elbow).lerp(new THREE.Vector3(...wrist), 0.82));
    cuff.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(...wrist).sub(new THREE.Vector3(...elbow)).normalize()
    ));
    pearl(root, [side * 0.61, 4.12, 0.19], 0.035);
    if (side === 1) {
      const bracelet = add(new THREE.TorusGeometry(0.105, 0.016, 6, 20), mats.pearl, root);
      bracelet.position.set(0.75, 3.43, 0.12);
      bracelet.rotation.x = 1.1;
    }
  });

  // Face and anime-style eyes. Character front is +Z.
  const head = new THREE.Group();
  head.position.set(0, 5.22, 0.035);
  root.add(head);
  sphere(0.56, mats.skin, head, [0.93, 1.08, 0.86], [0, 0, 0]);
  sphere(0.11, mats.skin, head, [0.55, 1, 0.65], [-0.51, -0.01, 0]);
  sphere(0.11, mats.skin, head, [0.55, 1, 0.65], [0.51, -0.01, 0]);

  function eye(side) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.215, 0.015, 0.474);
    eyeGroup.rotation.y = side * 0.06;
    head.add(eyeGroup);
    const shape = new THREE.Shape();
    shape.moveTo(-0.145, 0.015);
    shape.bezierCurveTo(-0.09, 0.13, 0.09, 0.14, 0.148, 0.025);
    shape.bezierCurveTo(0.075, -0.09, -0.075, -0.085, -0.145, 0.015);
    const white = add(new THREE.ShapeGeometry(shape, 18), mats.eyeWhite, eyeGroup);
    white.castShadow = false;
    const iris = add(new THREE.CircleGeometry(0.071, 24), mats.eyeDark, eyeGroup);
    iris.position.set(0, 0.008, 0.008);
    iris.scale.y = 1.22;
    const colored = add(new THREE.CircleGeometry(0.057, 24), mats.eyeBlue, eyeGroup);
    colored.position.set(0, -0.002, 0.011);
    colored.scale.y = 1.18;
    const lower = add(new THREE.CircleGeometry(0.038, 20), mats.eyeTeal, eyeGroup);
    lower.position.set(0, -0.032, 0.014);
    lower.scale.y = 0.72;
    const pupil = add(new THREE.CircleGeometry(0.026, 18), mats.eyeBlack, eyeGroup);
    pupil.position.set(0, 0.012, 0.017);
    pupil.scale.y = 1.35;
    const highlight = add(new THREE.CircleGeometry(0.022, 16), mats.eyeLight, eyeGroup);
    highlight.position.set(-0.023, 0.041, 0.02);
    const smallHighlight = add(new THREE.CircleGeometry(0.009, 12), mats.eyeLight, eyeGroup);
    smallHighlight.position.set(0.025, -0.025, 0.02);
    tube([[-0.148, 0.026, 0.02], [-0.07, 0.112, 0.025], [0.04, 0.115, 0.025], [0.15, 0.034, 0.02]], 0.014, mats.eyeDark, eyeGroup, 16, 5);
    tube([[-0.11, -0.045, 0.016], [-0.01, -0.071, 0.018], [0.105, -0.033, 0.016]], 0.005, mats.mouth, eyeGroup, 10, 4);
    const brow = tube([[-0.12, 0.195, 0.015], [0, 0.215, 0.025], [0.12, 0.19, 0.015]], 0.009, mats.hairShade, eyeGroup, 10, 5);
    brow.castShadow = false;
  }
  eye(-1);
  eye(1);

  [-1, 1].forEach((side) => {
    const blush = add(new THREE.CircleGeometry(0.085, 20), mats.blush, head);
    blush.position.set(side * 0.34, -0.16, 0.45);
    blush.scale.set(1.45, 0.55, 1);
    blush.rotation.y = side * 0.18;
  });
  sphere(0.025, mats.skinShade, head, [0.7, 0.85, 0.6], [0, -0.095, 0.487]);
  tube([[-0.055, -0.225, 0.456], [0, -0.242, 0.468], [0.058, -0.22, 0.456]], 0.007, mats.mouth, head, 10, 5);
  pearl(head, [0.35, -0.21, 0.474], 0.018);

  // Hair cap and sculpted bangs.
  const hairCap = add(new THREE.SphereGeometry(0.595, 36, 24, 0, TAU, 0, Math.PI * 0.52), mats.hair, head, "hair_cap");
  hairCap.position.z = -0.105;
  hairCap.scale.set(0.98, 1.06, 0.94);

  const bangs = [
    [[-0.05, 0.56, 0.18], [-0.18, 0.38, 0.43], [-0.25, 0.13, 0.48], [-0.23, -0.08, 0.45]],
    [[0.04, 0.57, 0.18], [0.05, 0.35, 0.46], [-0.02, 0.12, 0.5], [-0.07, -0.03, 0.47]],
    [[0.13, 0.54, 0.16], [0.24, 0.35, 0.42], [0.28, 0.15, 0.46], [0.25, 0.02, 0.43]],
    [[-0.25, 0.48, 0.12], [-0.39, 0.27, 0.36], [-0.43, 0.02, 0.38], [-0.39, -0.23, 0.32]],
    [[0.29, 0.47, 0.1], [0.43, 0.25, 0.34], [0.45, -0.04, 0.35], [0.4, -0.28, 0.28]]
  ];
  bangs.forEach((points, index) => taperedStrand(points, [0.125, 0.012], index % 2 ? mats.hairLight : mats.hair, head, 24, 8));

  // Long layered hair, including the back view.
  for (let i = 0; i < 19; i += 1) {
    const t = i / 18;
    const x = THREE.MathUtils.lerp(-0.55, 0.55, t);
    const side = Math.sign(x) || 1;
    const wave = Math.sin(i * 1.7) * 0.09;
    const endY = 2.55 + (i % 5) * 0.16;
    const points = [
      [x * 0.55, 5.56 - Math.abs(x) * 0.3, -0.22],
      [x * 1.05, 4.9, -0.4],
      [x * 1.2 + wave, 4.15, -0.43],
      [x * 1.05 - wave, 3.35, -0.36],
      [x * 0.82 + side * 0.08, endY, -0.25 + Math.abs(x) * 0.12]
    ];
    taperedStrand(points, [0.14 + (i % 3) * 0.018, 0.012], i % 4 === 0 ? mats.hairLight : i % 3 === 0 ? mats.hairShade : mats.hair, root, 28, 7);
  }
  [-1, 1].forEach((side) => {
    taperedStrand([[side * 0.43, 5.42, 0], [side * 0.63, 4.75, 0.08], [side * 0.66, 4.05, 0.14], [side * 0.55, 3.35, 0.12], [side * 0.65, 2.95, 0.08]], [0.15, 0.015], mats.hairLight, root, 28, 8);
  });
  const bun = add(new THREE.TorusKnotGeometry(0.22, 0.075, 72, 9, 2, 3), mats.hair, root, "braided_bun");
  bun.position.set(0, 5.03, -0.49);
  bun.rotation.z = 0.3;
  const bunPin = add(new THREE.TorusGeometry(0.27, 0.018, 6, 32), mats.gold, root);
  bunPin.position.copy(bun.position);
  bunPin.rotation.x = 0.35;

  // Small wings beside the face.
  [-1, 1].forEach((side) => {
    const wing = new THREE.Group();
    wing.position.set(side * 0.51, 4.83, -0.015);
    wing.rotation.z = side * -0.13;
    root.add(wing);
    for (let i = 0; i < 3; i += 1) {
      const f = feather(0.48 + i * 0.09, 0.13 - i * 0.012, i === 1 ? mats.wingShade : mats.wing);
      f.position.set(side * i * 0.055, i * 0.055, -i * 0.015);
      f.rotation.z = side * (Math.PI / 2 + (i - 1) * 0.22);
      f.rotation.y = side * -0.22;
      wing.add(f);
    }
    const earring = tube([[side * 0.5, 4.68, 0.08], [side * 0.55, 4.48, 0.1]], 0.012, mats.gold, root, 8, 5);
    const drop = sphere(0.065, mats.goldLight, root, [0.65, 1.35, 0.65], [side * 0.55, 4.4, 0.1]);
    drop.rotation.z = side * 0.25;
  });

  // Floating halo and celestial ornaments.
  const halo = new THREE.Group();
  halo.position.set(0, 6.25, -0.03);
  halo.rotation.set(1.12, 0.08, -0.12);
  root.add(halo);
  const haloRing = add(new THREE.TorusGeometry(0.61, 0.026, 10, 72), mats.gold, halo, "halo");
  const haloInner = add(new THREE.TorusGeometry(0.56, 0.009, 6, 72), mats.goldLight, halo);
  haloInner.position.z = 0.005;
  addStar(halo, [-0.48, 0.3, 0.02], 0.55);
  const haloOrbit = add(new THREE.TorusGeometry(0.36, 0.018, 7, 48, Math.PI * 1.45), mats.goldLight, halo);
  haloOrbit.rotation.z = 0.65;
  const haloCrystal = add(new THREE.OctahedronGeometry(0.1), mats.gem, halo);
  haloCrystal.position.set(0.28, 0.47, 0.03);
  haloCrystal.scale.y = 1.5;

  // Winged staff.
  const staff = new THREE.Group();
  staff.position.set(-1.12, 0, 0.2);
  root.add(staff);
  const shaft = cylinder(0.033, 0.045, 4.72, mats.purple, staff, 16);
  shaft.position.y = 2.68;
  [0.55, 1.15, 3.55, 4.63].forEach((y) => {
    const ring = cylinder(0.065, 0.065, 0.12, mats.gold, staff, 16);
    ring.position.y = y;
  });
  const lowerPoint = add(new THREE.ConeGeometry(0.09, 0.42, 6), mats.gold, staff);
  lowerPoint.rotation.x = Math.PI;
  lowerPoint.position.y = 0.18;
  const lowerGem = add(new THREE.OctahedronGeometry(0.075), mats.gem, staff);
  lowerGem.position.y = 0.43;
  lowerGem.scale.y = 1.7;

  const staffHead = new THREE.Group();
  staffHead.position.y = 5.23;
  staff.add(staffHead);
  const staffRing = add(new THREE.TorusGeometry(0.36, 0.045, 10, 48), mats.gold, staffHead);
  staffRing.scale.y = 1.25;
  const innerRing = add(new THREE.TorusGeometry(0.27, 0.018, 7, 40), mats.goldLight, staffHead);
  innerRing.scale.y = 1.25;
  const gem = add(new THREE.OctahedronGeometry(0.23, 0), mats.gem, staffHead, "staff_gem");
  gem.scale.set(0.8, 1.35, 0.55);
  gem.position.z = 0.035;
  const gemHighlight = add(new THREE.OctahedronGeometry(0.11, 0), mats.purpleLight, staffHead);
  gemHighlight.position.set(-0.045, 0.06, 0.13);
  gemHighlight.scale.set(0.55, 1.1, 0.3);
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 3; i += 1) {
      const f = feather(0.43 + i * 0.08, 0.12, i === 1 ? mats.wingShade : mats.wing);
      f.position.set(side * 0.25, -0.05 + i * 0.08, -0.035);
      f.rotation.z = side * (1.18 + i * 0.16);
      f.rotation.y = side * 0.25;
      staffHead.add(f);
    }
    const curl = tube([[side * 0.18, -0.35, 0], [side * 0.43, -0.1, 0], [side * 0.38, 0.28, 0], [side * 0.23, 0.36, 0]], 0.032, mats.gold, staffHead, 20, 7);
    curl.castShadow = true;
  });
  addStar(staffHead, [0, 0.55, 0.04], 0.75);
  const staffTop = add(new THREE.ConeGeometry(0.07, 0.28, 5), mats.goldLight, staffHead);
  staffTop.position.y = 0.64;

  // A few small floating stars make the silhouette readable in the viewer.
  [[0.91, 4.55, 0.1, 0.5], [-0.88, 4.95, -0.12, 0.35], [0.92, 2.85, 0.1, 0.32]].forEach(([x, y, z, scale]) => {
    addStar(root, [x, y, z], scale);
  });

  root.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = !(object.material instanceof THREE.MeshBasicMaterial);
      object.receiveShadow = true;
    }
  });

  return root;
}
