import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { layout, paintKey, keyColors } from './catalog.js';
import { topGeometry } from './keycap-geometry.js';
import { createMouse } from './signature-mouse-model.js';
const unit = 0.017;
function roundedPath(w, h, r) {
  const p = new THREE.Shape(),
    x = -w / 2,
    y = -h / 2;
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r);
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h);
  p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y);
  return p;
}
export function keyboard(p, mobile = false) {
  const root = new THREE.Group(),
    h = p.id === 'orbit' ? 300 : 354,
    depth = h * unit,
    caseMaterial = new THREE.MeshStandardMaterial({
      color: p.color.shell,
      roughness: 0.36,
      metalness: 0.27,
    }),
    trim = new THREE.MeshStandardMaterial({
      color: p.color.trim,
      metalness: 0.65,
      roughness: 0.3,
    });
  root.name = p.name + ' / ' + p.color.name;
  root.rotation.x = 0.055;
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(15.3, 0.64, depth, 5, 0.22),
    caseMaterial,
  );
  body.position.y = 0.12;
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);
  const cover = new THREE.Mesh(
    new RoundedBoxGeometry(15.22, 0.14, depth - 0.08, 4, 0.18),
    caseMaterial,
  );
  cover.position.y = -0.23;
  root.add(cover);
  const deck = new THREE.Mesh(
    new RoundedBoxGeometry(14.55, 0.035, depth - 0.55, 3, 0.12),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(p.color.shell).multiplyScalar(0.5),
      roughness: 0.9,
    }),
  );
  deck.position.y = 0.446;
  root.add(deck);
  const points = roundedPath(15.01, depth - 0.27, 0.18)
    .getPoints(128)
    .map((v) => new THREE.Vector3(v.x, 0.451, v.y));
  const pin = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points, true),
      300,
      0.014,
      5,
      true,
    ),
    trim,
  );
  root.add(pin);
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const keys = layout(p.id);
  for (const k of keys) {
    const source = document.createElement('canvas');
    source.width = Math.ceil((256 * k.w) / k.h);
    source.height = 256;
    paintKey(source.getContext('2d'), k, p, source.width, source.height);
    ctx.drawImage(source, k.x * 2, k.y * 2, k.w * 2, k.h * 2);
    source.width = source.height = 1;
  }
  const atlas = new THREE.CanvasTexture(canvas);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 4;
  const top = new THREE.MeshStandardMaterial({
    map: atlas,
    color: '#ffffff',
    roughness: 0.65,
    toneMapped: false,
  });
  const bottoms = new Map();
  root.userData.keyCount = keys.length;
  for (const k of keys) {
    const col = keyColors(p, k).bg;
    if (!bottoms.has(col))
      bottoms.set(
        col,
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: 0.58,
          metalness: 0,
        }),
      );
    const g = topGeometry(
        k.w * unit + 0.018,
        k.h * unit + 0.018,
        k.row,
        mobile ? 16 : 24,
      ),
      uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        ((k.x + uv.getX(i) * k.w) * 2) / 2048,
        1 - ((k.y + (1 - uv.getY(i)) * k.h) * 2) / 1024,
      );
    const cap = new THREE.Mesh(g, [bottoms.get(col), top]);
    cap.position.set(
      (k.x + k.w / 2 - 450) * unit,
      0.64,
      (k.y + k.h / 2 - h / 2) * unit,
    );
    cap.castShadow = true;
    cap.receiveShadow = true;
    root.add(cap);
  }

  // A thin reveal between the lower plate and the upper case.
  const reveal = new THREE.Mesh(
    new RoundedBoxGeometry(15.15, 0.048, depth - 0.14, 4, 0.02),
    trim,
  );
  reveal.position.y = -0.17;
  root.add(reveal);
  if (p.id === 'signature') {
    const dial = new THREE.Group();
    dial.position.set((853 - 450) * unit, 0.44, (50 - h / 2) * unit);
    dial.name = 'Rotary encoder';
    root.add(dial);
    function turned(profile, material, name) {
      const mesh = new THREE.Mesh(
        new THREE.LatheGeometry(
          profile.map(([r, y]) => new THREE.Vector2(r, y)),
          96,
        ),
        material,
      );
      mesh.name = name;
      mesh.castShadow = true;
      dial.add(mesh);
    }
    turned(
      [
        [0.46, 0],
        [0.46, 0.025],
        [0.435, 0.065],
        [0, 0.065],
      ],
      deck.material,
      'Dial recess',
    );
    turned(
      [
        [0.39, 0.06],
        [0.407, 0.09],
        [0.407, 0.355],
        [0.4, 0.375],
        [0.38, 0.39],
        [0.352, 0.39],
        [0.34, 0.38],
        [0, 0.38],
      ],
      trim,
      'Beveled dial',
    );
    const grip = new THREE.BoxGeometry(0.016, 0.235, 0.017);
    for (let i = 0; i < 64; i++) {
      const t = (i * Math.PI) / 32,
        rib = new THREE.Mesh(grip, trim);
      rib.position.set(Math.cos(t) * 0.407, 0.224, Math.sin(t) * 0.407);
      rib.rotation.y = -t;
      dial.add(rib);
    }
    const index = new THREE.Mesh(
      new RoundedBoxGeometry(0.027, 0.01, 0.119, 2, 0.005),
      caseMaterial,
    );
    index.position.set(0, 0.381, -0.243);
    dial.add(index);
  }
  const socket = new THREE.Mesh(
    new RoundedBoxGeometry(0.55, 0.225, 0.1, 4, 0.05),
    trim,
  );
  socket.position.set(-4.7, 0.1, -depth / 2);
  root.add(socket);
  const port = new THREE.Mesh(
    new RoundedBoxGeometry(0.45, 0.14, 0.08, 3, 0.04),
    new THREE.MeshStandardMaterial({ color: '#111516' }),
  );
  port.position.set(-4.7, 0.1, -depth / 2 - 0.035);
  root.add(port);
  for (const x of [-6.4, 6.4])
    for (const z of [-depth * 0.35, depth * 0.35]) {
      const foot = new THREE.Mesh(
        new RoundedBoxGeometry(0.7, 0.12, 0.35, 2, 0.08),
        new THREE.MeshStandardMaterial({ color: '#1e2324' }),
      );
      foot.position.set(x, -0.34, z);
      root.add(foot);
    }
  return root;
}
function release(root) {
  const resources = new Set();
  root?.traverse((o) => {
    if (o.geometry && !resources.has(o.geometry)) {
      resources.add(o.geometry);
      o.geometry.dispose();
    }
    for (const m of Array.isArray(o.material) ? o.material : [o.material])
      if (m && !resources.has(m)) {
        resources.add(m);
        if (m.map) {
          m.map.dispose();
          if (m.map.image?.getContext)
            m.map.image.width = m.map.image.height = 1;
        }
        m.dispose();
      }
  });
}

// A small studio panorama gives the metal edges reflections without a network request.
function studioLights() {
  const data = new Uint8Array(256 * 128 * 4);
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 256; x++) {
      const panel =
        ((x > 15 && x < 50) || (x > 138 && x < 151) || (x > 184 && x < 192)) &&
        y > 48 &&
        y < 111;
      const light = panel ? 255 : y > 115 ? 150 : y < 58 ? 22 : 47;
      data.set([light, light, light, 255], 4 * (256 * y + x));
    }
  const map = new THREE.DataTexture(data, 256, 128);
  map.mapping = THREE.EquirectangularReflectionMapping;
  map.needsUpdate = true;
  return map;
}

// Soft contact at the base, sized to the footprint of each product.
function contactShadow(mouse) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.filter = 'blur(21px)';
  ctx.fillStyle = '#13211c';
  ctx.beginPath();
  ctx.roundRect(52, 52, 408, 408, mouse ? 158 : 29);
  ctx.fill();
  const material = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  shadow.rotation.x = -Math.PI / 2;
  return shadow;
}

export class ProductViewer {
  constructor(host, p) {
    this.host = host;
    this.mobile = innerWidth < 760 || matchMedia('(pointer:coarse)').matches;
    this.stage = document.createElement('div');
    this.stage.className = 'viewer-stage';
    this.stage.tabIndex = 0;
    this.stage.setAttribute('role', 'img');
    host.append(this.stage);
    try {
      this.renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !this.mobile,
        powerPreference: 'default',
      });
      this.renderer.setPixelRatio(1);
      this.renderer.setClearColor(0, 0);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.NeutralToneMapping;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.shadowMap.autoUpdate = false;
      this.stage.append(this.renderer.domElement);
      this.scene = new THREE.Scene();
      this.scene.environment = studioLights();
      this.scene.environmentIntensity = 0.62;
      this.camera = new THREE.PerspectiveCamera(35, 1, 0.05, 180);
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enablePan = false;
      this.controls.enableDamping = false;
      this.controls.enableZoom = false;
      this.controls.maxPolarAngle = 1.48;
      this.controls.minPolarAngle = 0.001;
      this.controls.addEventListener('start', () => this.stopTransition());
      this.controls.addEventListener('change', () => this.draw());
      this.scene.add(new THREE.HemisphereLight('#fffaf3', '#88958c', 0.86));
      const key = new THREE.DirectionalLight('#fffaf5', 1.8);
      key.position.set(-8, 18, 8);
      key.castShadow = true;
      key.shadow.mapSize.set(
        this.mobile ? 1024 : 2048,
        this.mobile ? 1024 : 2048,
      );
      Object.assign(key.shadow.camera, {
        left: -12,
        right: 12,
        top: 12,
        bottom: -12,
        near: 1,
        far: 60,
      });
      key.shadow.bias = -0.001;
      key.shadow.normalBias = 0.025;
      this.shadowLight = key;
      this.scene.add(key);
      const fill = new THREE.DirectionalLight('#e8f1ff', 0.72);
      fill.position.set(10, 6, -10);
      this.scene.add(fill);
      this.lost = (e) => {
        e.preventDefault();
        host.dispatchEvent(new Event('viewer-unavailable'));
      };
      this.renderer.domElement.addEventListener('webglcontextlost', this.lost);
      this.stage.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.stopTransition();
          return;
        }
        if (!e.key.startsWith('Arrow')) return;
        e.preventDefault();
        this.stopTransition();
        const delta = this.camera.position.clone().sub(this.controls.target),
          s = new THREE.Spherical().setFromVector3(delta);
        if (e.key === 'ArrowLeft') s.theta -= 0.12;
        if (e.key === 'ArrowRight') s.theta += 0.12;
        if (e.key === 'ArrowUp') s.phi = Math.max(0.08, s.phi - 0.1);
        if (e.key === 'ArrowDown') s.phi = Math.min(1.48, s.phi + 0.1);
        this.camera.position
          .copy(this.controls.target)
          .add(delta.setFromSpherical(s));
        this.controls.update();
        this.draw();
      });
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(this.stage);
      this.setProduct(p);
    } catch (e) {
      this.dispose();
      throw e;
    }
  }
  setProduct(p) {
    this.stopTransition();
    const keepAngle = this.product?.id === p.id;
    this.product = p;
    this.stage.setAttribute(
      'aria-label',
      'Interactive ' +
        p.name +
        ', ' +
        p.color.name +
        '. Drag or use arrow keys to rotate.',
    );
    if (this.object) {
      this.scene.remove(this.object);
      release(this.object);
    }
    this.object =
      p.kind === 'mouse' ? createMouse(p.color.id) : keyboard(p, this.mobile);
    this.scene.add(this.object);
    this.box = new THREE.Box3().setFromObject(this.object);
    this.sphere = this.box.getBoundingSphere(new THREE.Sphere());
    if (!keepAngle) {
      if (this.floor) {
        this.scene.remove(this.floor);
        release(this.floor);
      }
      this.floor = contactShadow(p.kind === 'mouse');
      this.scene.add(this.floor);
    }
    const size = this.box.getSize(new THREE.Vector3());
    this.floor.scale.set(size.x * 1.3, size.z * 1.33, 1);
    this.floor.position.y = this.box.min.y - 0.015;
    // Keep camera radius fixed when dragging. Fit its field of view to the projected bounds.
    this.corners = [];
    for (const x of [this.box.min.x, this.box.max.x])
      for (const y of [this.box.min.y, this.box.max.y])
        for (const z of [this.box.min.z, this.box.max.z])
          this.corners.push(new THREE.Vector3(x, y, z));
    this.renderer.shadowMap.needsUpdate = true;
    if (keepAngle) {
      this.camera.position.sub(this.controls.target).add(this.sphere.center);
      this.controls.target.copy(this.sphere.center);
      this.resize();
    } else {
      this.controls.target.copy(this.sphere.center);
      this.reset('angle', false);
    }
  }
  stopTransition() {
    cancelAnimationFrame(this.transition);
    this.transition = 0;
  }
  reset(view = 'angle', animate = true) {
    this.stopTransition();
    const mouse = this.product.kind === 'mouse';
    const direction =
      view === 'top'
        ? new THREE.Vector3(0, 1, 0.002)
        : view === 'profile'
          ? new THREE.Vector3(-1, 0.27, 0.12)
          : mouse
            ? new THREE.Vector3(-0.84, 0.82, -0.94)
            : new THREE.Vector3(-0.24, 0.92, 0.62);
    const target = this.controls.target;
    const to = new THREE.Spherical().setFromVector3(
      direction.normalize().multiplyScalar(this.sphere.radius * 4),
    );
    const from = new THREE.Spherical().setFromVector3(
      this.camera.position.clone().sub(target),
    );
    const spin = view === 'spin';
    if (spin) to.phi = from.phi;
    const arc = spin
      ? Math.PI * 2
      : Math.atan2(
          Math.sin(to.theta - from.theta),
          Math.cos(to.theta - from.theta),
        );
    const move = (t) => {
      const pose = new THREE.Spherical(
        to.radius,
        THREE.MathUtils.lerp(from.phi, to.phi, t),
        from.theta + arc * t,
      );
      this.camera.position.setFromSpherical(pose).add(target);
      this.controls.update();
      this.draw();
    };
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      move(1);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / (spin ? 3400 : 650)));
      move(t * t * (3 - 2 * t));
      if (t < 1) this.transition = requestAnimationFrame(tick);
    };
    this.transition = requestAnimationFrame(tick);
  }
  resize() {
    if (!this.renderer || this.disposed) return;
    const w = this.stage.clientWidth,
      h = this.stage.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(2, 2048 / Math.max(w, h));
    const rw = Math.round(w * scale),
      rh = Math.round(h * scale);
    if (
      this.renderer.domElement.width !== rw ||
      this.renderer.domElement.height !== rh
    )
      this.renderer.setSize(rw, rh, false);
    this.camera.aspect = w / h;
    this.controls.update();
    this.draw();
  }
  fit() {
    const camera = this.camera;
    camera.updateMatrixWorld();
    let slope = 0;
    const local = new THREE.Vector3();
    for (const point of this.corners) {
      local.copy(point).applyMatrix4(camera.matrixWorldInverse);
      slope = Math.max(
        slope,
        Math.abs(local.x) / (-local.z * camera.aspect),
        Math.abs(local.y) / -local.z,
      );
    }
    camera.zoom =
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / (slope * 1.12);
    camera.updateProjectionMatrix();
  }
  renderNow() {
    if (this.disposed) return;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.fit();
    this.renderer.render(this.scene, this.camera);
    this.ready = true;
  }
  draw() {
    if (this.disposed || this.frame || document.hidden) return;
    this.frame = requestAnimationFrame(() => this.renderNow());
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stopTransition();
    this.scene?.environment?.dispose();
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    this.controls?.dispose();
    release(this.scene);
    this.shadowLight?.shadow.dispose();
    if (this.renderer) {
      this.renderer.domElement.removeEventListener(
        'webglcontextlost',
        this.lost,
      );
      this.renderer.dispose();
      this.renderer.forceContextLoss();
    }
    this.stage?.remove();
  }
}
