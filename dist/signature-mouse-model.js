import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
export const mouseFinishes = {
  'black-cherry': { shell: '#202326', line: '#8d1934' },
  'navy-silver': { shell: '#202f40', line: '#c6cbcd' },
  'forest-gold': { shell: '#163c2a', line: '#d8b68c' },
};
// Dimensions are visual approximations from the supplied views, in centimetres.
function width(z) {
  return (
    3.2 *
    Math.sqrt(Math.max(0.002, 1 - Math.pow(Math.abs(z / 6.1), 4))) *
    (1 + (0.035 * z) / 6)
  );
}
function height(x, z) {
  const w = width(z);
  return (
    0.48 +
    3.32 *
      Math.max(0.03, 1 - Math.pow((z - 0.25) / 7.4, 2)) *
      Math.pow(Math.max(0, 1 - (x / w) ** 2), 0.48)
  );
}
function patch(z0, z1, u0, u1, lift = 0) {
  const pos = [],
    idx = [],
    nx = 36,
    nz = 64;
  for (let j = 0; j <= nz; j++) {
    const z = z0 + ((z1 - z0) * j) / nz;
    for (let i = 0; i <= nx; i++) {
      const x = width(z) * (u0 + ((u1 - u0) * i) / nx);
      pos.push(x, height(x, z) + lift, z);
    }
  }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      let a = j * (nx + 1) + i;
      idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export function createMouse(slug = 'black-cherry') {
  const root = new THREE.Group();
  root.name = 'montset Signature Mouse / ' + slug;
  root.scale.setScalar(1);
  const finish = mouseFinishes[slug] || mouseFinishes['black-cherry'];
  const shell = new THREE.MeshStandardMaterial({
    color: finish.shell,
    roughness: 0.34,
    metalness: 0.08,
  });
  const ink = new THREE.MeshStandardMaterial({
    color: finish.line,
    roughness: 0.38,
    metalness: 0.34,
  });
  const rubber = new THREE.MeshStandardMaterial({
    color: '#17191c',
    roughness: 0.75,
  });
  const seam = new THREE.MeshStandardMaterial({
    color: '#14171c',
    roughness: 0.6,
  });
  const metal = new THREE.MeshStandardMaterial({
    color: finish.line,
    roughness: 0.32,
    metalness: 0.8,
  });
  function mesh(g, m, name) {
    const o = new THREE.Mesh(g, m);
    o.name = name;
    o.castShadow = true;
    o.receiveShadow = true;
    root.add(o);
    return o;
  }
  function line(points, r = 0.016, material = ink, name = 'Painted outline') {
    return mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
        Math.max(16, points.length * 3),
        r,
        6,
        false,
      ),
      material,
      name,
    );
  }
  function on(x, z, lift = 0.04) {
    return [x, height(x, z) + lift, z];
  }
  mesh(patch(-6.09, 6.09, -1, 1), shell, 'Sculpted upper shell');

  // Close the front and rear arches down to the chassis using the shell's edge samples.
  for (const end of [-1, 1]) {
    const z = end * 6.09,
      face = new THREE.Shape();
    face.moveTo(-width(z), 0.48);
    for (let i = 0; i <= 36; i++) {
      const x = width(z) * (i / 18 - 1);
      face.lineTo(x, height(x, z));
    }
    face.lineTo(width(z), 0.48);
    face.closePath();
    const wall = mesh(new THREE.ShapeGeometry(face), shell, 'End panel');
    wall.position.z = z;
    wall.rotation.y = end === 1 ? 0 : Math.PI;
  }
  // Continuous lower wall and underside.
  const ring = [];
  for (let j = 0; j <= 64; j++) {
    let z = -6.09 + (12.18 * j) / 64;
    ring.push([-width(z), z]);
  }
  for (let j = 64; j >= 0; j--) {
    let z = -6.09 + (12.18 * j) / 64;
    ring.push([width(z), z]);
  }
  const shape = new THREE.Shape();
  ring.forEach(([x, z], i) => (i ? shape.lineTo(x, z) : shape.moveTo(x, z)));
  shape.closePath();
  const baseG = new THREE.ExtrudeGeometry(shape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 3,
    steps: 1,
  });
  baseG.rotateX(Math.PI / 2);
  baseG.translate(0, 0.48, 0);
  mesh(baseG, seam, 'Lower chassis');
  for (const [u0, u1, name] of [
    [-0.96, -0.043, 'Left main button'],
    [0.043, 0.96, 'Right main button'],
  ]) {
    mesh(patch(-5.92, -1.35, u0, u1, 0.035), shell, name);
    const pts = [];
    for (let j = 0; j <= 28; j++) {
      let z = -5.75 + (4.2 * j) / 28;
      pts.push(on(width(z) * (u0 + 0.045), z, 0.075));
    }
    for (let j = 0; j <= 12; j++) {
      let u = u0 + 0.045 + ((u1 - u0 - 0.09) * j) / 12;
      pts.push(on(width(-1.55) * u, -1.55, 0.075));
    }
    for (let j = 28; j >= 0; j--) {
      let z = -5.75 + (4.2 * j) / 28;
      pts.push(on(width(z) * (u1 - 0.045), z, 0.075));
    }
    for (let j = 12; j >= 0; j--) {
      let u = u0 + 0.045 + ((u1 - u0 - 0.09) * j) / 12;
      pts.push(on(width(-5.75) * u, -5.75, 0.075));
    }
    line(pts);
  }
  line(
    Array.from({ length: 45 }, (_, i) => {
      const x = -width(-1.22) + (2 * width(-1.22) * i) / 44;
      return on(x, -1.22, 0.025);
    }),
    0.022,
    seam,
    'Palm and button seam',
  );
  line(
    Array.from({ length: 30 }, (_, i) => on(0, -6 + (4.7 * i) / 29, 0.05)),
    0.025,
    seam,
    'Split button seam',
  );
  // Pinstripe follows both sides and the curved rear of the shell.
  const contour = [];
  for (let j = 0; j <= 70; j++) {
    let z = -1.05 + (7.03 * j) / 70;
    contour.push(on(-width(z) * 0.94, z, 0.045));
  }
  for (let j = 70; j >= 0; j--) {
    let z = -1.05 + (7.03 * j) / 70;
    contour.push(on(width(z) * 0.94, z, 0.045));
  }
  line(contour, 0.018);
  // Corner chevrons and the palm signature use raised, curved paint strokes.
  for (const [cx, cz, sign] of [
    [-1.8, -4.75, 1],
    [1.85, -2.1, -1],
  ])
    for (let k = 0; k < 2; k++) {
      const s = cz > 0 ? 0.4 : 0.3,
        z = cz + k * 0.18;
      line(
        [
          on(cx - s, z + 0.24 * sign, 0.09),
          on(cx, z - 0.15 * sign, 0.09),
          on(cx + s, z + 0.24 * sign, 0.09),
        ],
        0.026,
      );
    }
  for (const sign of [-1, 1]) {
    const arch = [on(sign * 0.65, 1.3)];
    for (let i = 0; i <= 16; i++) {
      const a = (i * Math.PI) / 16;
      arch.push(
        on(sign * 0.325 * (1 + Math.cos(a)), 0.92 - 0.325 * Math.sin(a)),
      );
    }
    if (sign === 1) arch.push(on(0, 1.3));
    line(arch, 0.078, ink, 'montset palm mark');
  }

  const port = mesh(
    new RoundedBoxGeometry(0.9, 0.35, 0.08, 4, 0.14),
    metal,
    'USB-C surround',
  );
  port.position.set(0, 0.9, -6.1);
  const portHole = mesh(
    new RoundedBoxGeometry(0.72, 0.2, 0.09, 4, 0.08),
    seam,
    'USB-C opening',
  );
  portHole.position.set(0, 0.9, -6.15);
  const tongue = mesh(
    new RoundedBoxGeometry(0.5, 0.055, 0.05, 3, 0.018),
    rubber,
    'USB-C tongue',
  );
  tongue.position.set(0, 0.9, -6.2);
  const wheelZ = -3.75,
    wheelY = height(0, wheelZ) + 0.18;
  const slot = mesh(
    new RoundedBoxGeometry(0.63, 0.12, 1.42, 4, 0.12),
    seam,
    'Scroll wheel recess',
  );
  slot.position.set(0, wheelY - 0.14, wheelZ);
  const wheel = mesh(
    new THREE.CylinderGeometry(0.64, 0.64, 0.43, 48),
    rubber,
    'Rubber scroll wheel',
  );
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, wheelY, wheelZ);
  for (const x of [-0.225, 0.225]) {
    const rim = mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 0.045, 48),
      metal,
      'Wheel silver rim',
    );
    rim.rotation.z = Math.PI / 2;
    rim.position.set(x, wheelY, wheelZ);
  }
  for (let a = 0; a < 40; a++) {
    const t = (a / 40) * Math.PI * 2,
      rib = mesh(
        new THREE.BoxGeometry(0.4, 0.025, 0.035),
        rubber,
        'Wheel tread',
      );
    rib.position.set(
      0,
      wheelY + 0.645 * Math.cos(t),
      wheelZ + 0.645 * Math.sin(t),
    );
    rib.rotation.x = t;
  }
  for (const z of [-1.7, 0.05]) {
    const mount = mesh(
      new RoundedBoxGeometry(0.33, 0.51, 1.57, 5, 0.16),
      seam,
      'Button recess',
    );
    mount.position.set(-width(z) + 0.21, 1.45, z);
    mount.rotation.z = -0.29;
    const b = mesh(
      new RoundedBoxGeometry(0.26, 0.39, 1.42, 5, 0.127),
      ink,
      'Side thumb button',
    );
    b.position.set(-width(z) + 0.065, 1.48, z);
    b.rotation.z = -0.29;
  }
  for (const z of [-4.5, 4.2]) {
    const foot = mesh(
      new RoundedBoxGeometry(3.3, 0.06, 0.9, 4, 0.2),
      rubber,
      'Underside glide',
    );
    foot.position.set(0, 0.1, z);
  }
  const sensor = mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.06, 32),
    rubber,
    'Optical sensor housing',
  );
  sensor.position.set(0, 0.1, 0.3);
  root.userData = {
    design:
      'Reference-based visual model; dimensions and internals are approximate.',
    color: slug,
  };
  return root;
}
