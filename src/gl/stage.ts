import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { gsap } from "@/lib/gsap";
import { PROJECTS } from "@/content/site";
import { OBJECTS, clamp, curve, drivers, input, mix, resetWorld, smooth, world, type ObjectName } from "./world";
import { waveVert, waveFrag, planVert, planFrag, panelVert, panelFrag } from "./shaders";
import { CARDS, UH, UW, drawUI } from "./ui";

const FOV = 30, DIST = 5 / Math.tan((FOV / 2) * (Math.PI / 180));
const LIME = new THREE.Color("#BFEA5A"), WHITE = new THREE.Color("#E9EEFA"), BLUE = new THREE.Color("#3D6BFF"), INDIGO = new THREE.Color("#1D2A8C");
const damp = (a: number, b: number, k: number, dt: number) => mix(a, b, 1 - Math.exp(-k * dt));

/** Rounded rectangle with 0-1 UVs, or UVs cropped from the phone's UI canvas. */
function plate(w: number, h: number, r: number, crop?: { x: number; y: number; w: number; h: number }) {
  const s = new THREE.Shape(), a = w / 2, b = h / 2;
  s.moveTo(-a + r, -b).lineTo(a - r, -b).absarc(a - r, -b + r, r, -Math.PI / 2, 0, false).lineTo(a, b - r).absarc(a - r, b - r, r, 0, Math.PI / 2, false)
    .lineTo(-a + r, b).absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false).lineTo(-a, -b + r).absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ShapeGeometry(s, 12), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5, v = p.getY(i) / h + 0.5;
    if (crop) uv.setXY(i, (crop.x + u * crop.w) / UW, 1 - (crop.y + (1 - v) * crop.h) / UH); else uv.setXY(i, u, v);
  }
  return g;
}
const loop = (w: number, h: number, r: number, z: number, cx = 0, cy = 0) => {
  const out: number[] = [], pts: [number, number][] = [];
  for (const [x, y, a] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]])
    for (let i = 0; i <= 10; i++) { const t = ((a + i / 10) * Math.PI) / 2; pts.push([cx + x + Math.cos(t) * r, cy + y + Math.sin(t) * r]); }
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; out.push(p[0], p[1], z, q[0], q[1], z); });
  return out;
};

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  private u = { uT: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uWave: { value: new THREE.Vector4() }, uGlow: { value: 0 }, uPlan: { value: 0 }, uPtr: { value: new THREE.Vector2(0.5, 0.5) }, uScan: { value: 2 }, uOp: { value: 1 }, uDraw: { value: 1 } };
  private waveMesh: THREE.Mesh;
  private limeLight = new THREE.PointLight("#BFEA5A", 0, 30, 1.4);
  private phone = new THREE.Group();
  private layers: THREE.Group[] = [];
  private cards: THREE.Mesh[] = [];
  private plan = new THREE.Group();
  private gallery = new THREE.Group();
  private panels: { g: THREE.Group; main: THREE.ShaderMaterial; small: THREE.ShaderMaterial; sm: THREE.Mesh }[] = [];
  private objs = {} as Record<ObjectName, THREE.Group>;
  private anim: ((t: number, dt: number) => void)[] = [];
  private word = new THREE.Group();
  private spin = { x: 0, y: 0, vx: 0, vy: 0 };
  private focus = [0, 0, 0, 0];
  private ptr = { x: 0, y: 0 };
  private wide = 10;
  private vw = 1; private vh = 1;
  private cap: number; private dpr: number; private ms = 16; private settle = 0;
  private shown = true; private last = 0; private t = 0; private ready = false;
  private dead = false;

  constructor(private canvas: HTMLCanvasElement, private onReady: () => void) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", stencil: false });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.cap = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.75 : 1.6);
    this.dpr = this.cap;
    this.cam.position.z = DIST;

    const wm = new THREE.ShaderMaterial({ vertexShader: waveVert, fragmentShader: waveFrag, uniforms: this.u, depthTest: false, depthWrite: false, toneMapped: false });
    this.waveMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), wm);
    this.waveMesh.frustumCulled = false; this.waveMesh.renderOrder = -10;
    this.scene.add(this.waveMesh, this.phone, this.gallery, this.word, this.limeLight);
    const key = new THREE.DirectionalLight("#dfe8ff", 1.6); key.position.set(3, 7, 9);
    const rim = new THREE.DirectionalLight("#7f9bff", 0.9); rim.position.set(-8, 3, -4);
    this.scene.add(key, rim);
    this.scene.environment = this.studio();
    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("pointermove", this.move, { passive: true });
    gsap.ticker.add(this.tick);
    this.load();
  }

  /** Softbox studio, rendered once into the environment map every material reflects. */
  private studio() {
    const s = new THREE.Scene(); s.background = new THREE.Color("#05070d");
    const box = (c: string, i: number, w: number, h: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    box("#e6eeff", 9, 9, 3, 0, 9, 3); box("#ffffff", 7, 1.2, 9, 8, 2, 5); box("#c6f26a", 6, 8, 1.6, -3, -8, 4);
    box("#4f74ff", 4.5, 3, 9, -9, 1, 1); box("#6fd9ff", 4, 5, 2, 5, -3, -8); box("#8aa4ff", 2.5, 6, 3, 0, 3, 11);
    const p = new THREE.PMREMGenerator(this.renderer), t = p.fromScene(s, 0.03).texture;
    p.dispose(); return t;
  }

  /** Adds the scan: pixels above the line are not there yet, and the line itself burns lime. */
  private scanned<T extends THREE.Material>(m: T) {
    m.onBeforeCompile = (s) => {
      s.uniforms.uScan = this.u.uScan; s.uniforms.uRes = this.u.uRes;
      s.fragmentShader = s.fragmentShader
        .replace("void main() {", "uniform float uScan; uniform vec2 uRes;\nvoid main() {\n float cutL = uScan - gl_FragCoord.y/uRes.y; if(cutL<0.) discard;")
        .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n gl_FragColor.rgb += vec3(.78,1.,.45)*(smoothstep(.012,0.,cutL)*1.2+smoothstep(.14,0.,cutL)*.28);");
    };
    return m;
  }

  private materials() {
    const P = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
    return {
      metal: P({ color: "#8d97ab", metalness: 1, roughness: 0.24 }), dark: P({ color: "#0a0d16", metalness: 0.2, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
      glass: P({ color: "#020308", metalness: 0, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 }), pcb: P({ color: "#0b1738", metalness: 0.3, roughness: 0.5, clearcoat: 0.4 }),
      chip: P({ color: "#12172a", metalness: 0.7, roughness: 0.28 }), gold: P({ color: "#d6f07c", metalness: 1, roughness: 0.22 }),
      glow: P({ color: "#1c2609", emissive: "#BFEA5A", emissiveIntensity: 1.35, roughness: 0.4 }),
      shell: P({ color: "#dfe6f7", metalness: 0.12, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, iridescence: 0.7, iridescenceIOR: 1.5, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520 }),
    } as Record<string, THREE.MeshPhysicalMaterial>;
  }

  private async load() {
    const css = getComputedStyle(document.documentElement);
    const text = css.getPropertyValue("--font-geist").trim() || "sans-serif", display = css.getPropertyValue("--font-funnel").trim() || text;
    const [glb] = await Promise.all([
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/3d/shry.glb"),
      Promise.all([document.fonts.load(`500 40px ${display}`), document.fonts.load(`500 40px ${text}`), document.fonts.load(`600 40px ${text}`)]).catch(() => {}),
    ]);
    if (this.dead) return;
    const flat = this.materials(), scan = this.materials(); Object.values(scan).forEach((m) => this.scanned(m));
    /** Copy of a named model with our materials on it. */
    const part = (name: string, set = flat) => {
      const src = glb.scene.getObjectByName(name)!, g = new THREE.Group();
      src.traverse((o) => { if ((o as THREE.Mesh).isMesh) { const m = o as THREE.Mesh, c = new THREE.Mesh(m.geometry, set[(m.material as THREE.Material).name] ?? set.shell); c.position.copy(m.position); c.quaternion.copy(m.quaternion); c.scale.copy(m.scale); if (m !== src) { c.position.applyMatrix4(src.matrix); c.scale.multiply(src.scale); } g.add(c); } });
      return g;
    };
    const geo = (name: string) => {
      const src = glb.scene.getObjectByName(name)!; src.updateWorldMatrix(true, true); let m: THREE.Mesh | null = null;
      src.traverse((o) => { if (!m && (o as THREE.Mesh).isMesh) m = o as THREE.Mesh; });
      // undo mesh quantisation so instances can use plain matrices
      const g = (m! as THREE.Mesh).geometry.clone(), pos = g.attributes.position, f = new Float32Array(pos.count * 3), v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) v.fromBufferAttribute(pos, i).applyMatrix4((m! as THREE.Mesh).matrixWorld).toArray(f, i * 3);
      g.setAttribute("position", new THREE.BufferAttribute(f, 3)); g.computeBoundingSphere(); return g;
    };
    const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.renderer.capabilities.getMaxAnisotropy(); return t; };

    /* ---- phone ---- */
    const chassis = part("chassis", scan), data = part("data", scan), board = part("board", scan), front = part("glass", scan);
    const SW = 2.2, SH = (SW * UH) / UW, base = this.scanned(new THREE.MeshBasicMaterial({ map: tex(drawUI("base", display, text)), toneMapped: false }));
    const screen = new THREE.Mesh(plate(SW, SH, 0.31), base); screen.position.z = 0.024; front.add(screen);
    const cardMat = this.scanned(new THREE.MeshBasicMaterial({ map: tex(drawUI("cards", display, text)), toneMapped: false })), k = SW / UW;
    this.cards = CARDS.map((c) => {
      const m = new THREE.Mesh(plate(c.w * k, c.h * k, c.r * k, c), cardMat);
      m.position.set((c.x + c.w / 2 - UW / 2) * k, (UH / 2 - c.y - c.h / 2) * k, 0.026); front.add(m); return m;
    });
    this.layers = [front, board, data, chassis];
    this.phone.add(...this.layers);
    const blue = (map: THREE.Texture | null) => new THREE.ShaderMaterial({ vertexShader: planVert, fragmentShader: planFrag(!!map), uniforms: { ...this.u, uMap: { value: map } }, transparent: true, depthWrite: false, toneMapped: false });
    const seg = [...loop(2.42, 5, 0.42, 0.14), ...loop(2.42, 5, 0.42, -0.14), ...loop(2.29, 4.87, 0.36, 0.14)];
    for (const [x, y] of [[1.21, 1.6], [-1.21, 1.6], [1.21, -1.6], [-1.21, -1.6], [0.6, 2.5], [-0.6, 2.5], [0.6, -2.5], [-0.6, -2.5]]) seg.push(x, y, 0.14, x, y, -0.14);
    // survey lines reaching out of the drawing
    for (const y of [2.5, -2.5]) seg.push(-3.1, y, 0, -1.45, y, 0, 1.45, y, 0, 3.1, y, 0);
    for (const x of [1.21, -1.21]) seg.push(x, 2.72, 0, x, 3.5, 0, x, -2.72, 0, x, -3.5, 0);
    seg.push(-2.9, 2.5, 0, -2.9, -2.5, 0, 2.9, 2.5, 0, 2.9, -2.5, 0);
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
    const paper = new THREE.Mesh(plate(SW, SH, 0.31), blue(tex(drawUI("plan", display, text)))); paper.position.z = 0.15;
    this.plan.add(new THREE.LineSegments(lg, blue(null)), paper); this.phone.add(this.plan);

    /* ---- objects ---- */
    for (const n of OBJECTS) { this.objs[n] = new THREE.Group(); this.scene.add(this.objs[n]); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Z = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    {
      const n = 27, im = new THREE.InstancedMesh(geo("block"), flat.shell.clone(), n), seeds = Array.from({ length: n }, (_, i) => { const r = (a: number) => { const s = Math.sin(i * a + a) * 43758.5; return s - Math.floor(s); }; return [r(12.9) - 0.5, r(78.2) - 0.5, r(37.7) - 0.5, r(9.1)]; });
      for (let i = 0; i < n; i++) im.setColorAt(i, i % 7 === 3 ? LIME : i % 5 === 1 ? BLUE : i % 4 === 2 ? INDIGO : WHITE);
      this.objs.blocks.add(im);
      this.anim.push((t) => {
        const p = world.obj.blocks.p, live = smooth(world.obj.blocks.on);
        if (!live) return;
        for (let i = 0; i < n; i++) {
          const s = seeds[i], a = smooth(p * 1.7 - s[3] * 0.7), far = 1 - a, gap = 0.99 + 0.07 * (0.5 + 0.5 * Math.sin(t * 0.8 + s[3] * 6)) + 0.18 * Math.abs(this.spin.vy + this.spin.vx);
          V.set(((i % 3) - 1) * gap + s[0] * 9 * far, ((Math.floor(i / 3) % 3) - 1) * gap + s[1] * 7 * far, (Math.floor(i / 9) - 1) * gap + s[2] * 6 * far);
          Q.setFromEuler(E.set(s[0] * 7 * far, s[1] * 7 * far, s[2] * 5 * far)); im.setMatrixAt(i, M.compose(V, Q, Z.setScalar(1)));
        }
        im.instanceMatrix.needsUpdate = true;
      });
    }
    {
      const n = 5, im = new THREE.InstancedMesh(geo("link"), flat.shell.clone(), n), c = new THREE.Color();
      this.objs.links.add(im);
      this.anim.push((t) => {
        if (!world.obj.links.on) return;
        const p = smooth(world.obj.links.p), loose = 1 - p;
        for (let i = 0; i < n; i++) {
          const o = i - 2, sway = Math.sin(t * 0.9 + i * 0.8) * 0.1;
          V.set(sway * 0.8 + (i % 2 ? 1 : -1) * loose * 2.6, o * (1.72 + loose * 0.5), (i % 2 ? 1 : -1) * loose * 1.6);
          Q.setFromEuler(E.set(sway, (i % 2 ? Math.PI / 2 : 0) + sway + loose * 2, sway * 0.7)); im.setMatrixAt(i, M.compose(V, Q, Z.setScalar(0.83)));
          const pulse = Math.exp(-1.6 * Math.pow(((t * 0.45 + 0.1) % 1.5) * 5 - 1 - (n - 1 - i), 2)) * p;
          im.setColorAt(i, c.copy(i % 2 ? BLUE : WHITE).lerp(LIME, pulse));
        }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      });
    }
    {
      const rings = ["ringA", "ringB", "ringC"].map((n) => part(n)), core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 12), new THREE.MeshPhysicalMaterial({ color: "#BFEA5A", emissive: "#6fae12", emissiveIntensity: 0.55, roughness: 0.18, clearcoat: 1 }));
      this.objs.gyro.add(...rings, core);
      this.anim.push((t) => {
        if (!world.obj.gyro.on) return;
        const p = smooth(world.obj.gyro.p);
        rings.forEach((r, i) => { r.rotation.set(t * [0.22, -0.34, 0.5][i] + i, t * [0.3, 0.26, -0.42][i] + p * (3 + i), i * 0.8); r.scale.setScalar(mix(0.2, 1, smooth(p * 2 - i * 0.35))); });
        core.scale.setScalar(1 + Math.sin(t * 2.1) * 0.035);
      });
    }
    {
      const n = 520, im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.052, 1, 4, 10).translate(0, 0.5, 0), new THREE.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, metalness: 0.1 }), n);
      const dir = Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); }), rot = dir.map((d) => new THREE.Quaternion().setFromUnitVectors(up, d)), c = new THREE.Color(), poke = new THREE.Vector3(), inv = new THREE.Quaternion();
      this.objs.rods.add(im);
      this.anim.push((t) => {
        if (!world.obj.rods.on) return;
        const p = smooth(world.obj.rods.p), g = this.objs.rods;
        poke.set(this.ptr.x * 1.1 - (g.position.x / this.wide) * 2, this.ptr.y - g.position.y / 5, 0.9).normalize().applyQuaternion(inv.copy(g.quaternion).invert());
        for (let i = 0; i < n; i++) {
          const d = dir[i], w = Math.sin(d.x * 3.1 + t * 1.1) * Math.sin(d.y * 3.7 - t * 0.8) * Math.sin(d.z * 2.9 + t * 0.6), hit = Math.pow(Math.max(0, d.dot(poke)), 14), l = 0.5 + 0.42 * w + hit * 0.75;
          im.setMatrixAt(i, M.compose(V.copy(d).multiplyScalar(1.05), rot[i], Z.set(1, Math.max(0.05, l * p), 1)));
          im.setColorAt(i, c.copy(INDIGO).lerp(BLUE, smooth(l * 1.3)).lerp(LIME, smooth((w + 0.05) * 1.8 + hit)));
        }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      });
      this.objs.rods.add(new THREE.Mesh(new THREE.SphereGeometry(1.08, 48, 32), flat.dark));
    }

    /* ---- closing wordmark ---- */
    const chrome = new THREE.MeshPhysicalMaterial({ color: "#c3cde6", metalness: 1, roughness: 0.17, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.5 }), w = part("wordmark", { ...flat, shell: chrome }), dot = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 32), new THREE.MeshPhysicalMaterial({ color: "#BFEA5A", emissive: "#7fbf1c", emissiveIntensity: 0.6, roughness: 0.2, clearcoat: 1 }));
    const bb = new THREE.Box3().setFromObject(w); w.position.x -= 0.4; dot.position.set(bb.max.x - 0.4 + 0.42, bb.min.y + 0.34, 0);
    this.word.add(w, dot); this.word.userData = { dot, y: dot.position.y, width: bb.max.x - bb.min.x + 1.1 };

    /* ---- work gallery ---- */
    const loader = new THREE.TextureLoader();
    PROJECTS.forEach((p) => {
      const mk = (src: string, w: number, h: number, r: number, bend: number) => {
        const m = new THREE.ShaderMaterial({ vertexShader: panelVert, fragmentShader: panelFrag, transparent: true, toneMapped: false,
          uniforms: { uMap: { value: null }, uSize: { value: new THREE.Vector2(w, h) }, uR: { value: r }, uOn: { value: 0 }, uLit: { value: 1 }, uSheen: { value: 0 }, uBend: { value: bend }, uV: { value: 0 }, uTint: { value: new THREE.Color(p.tint).convertLinearToSRGB() } } });
        loader.load(src, (t) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; m.uniforms.uMap.value = t; this.renderer.initTexture(t); });
        return { m, mesh: new THREE.Mesh(new THREE.PlaneGeometry(w, h, 40, 8), m) };
      };
      const a = mk(p.image!, 8.6, 5.375, 0.22, 0.085), b = mk(p.mobile!.replace(".webp", "-sm.webp"), 1.75, 3.787, 0.24, 0.0001), g = new THREE.Group();
      b.mesh.position.set(3.7, -1.25, 1.5); b.mesh.renderOrder = 2; g.add(a.mesh, b.mesh); this.gallery.add(g); this.panels.push({ g, main: a.m, small: b.m, sm: b.mesh });
    });

    // compile everything now, so nothing hitches mid-scroll
    this.scene.traverse((o) => { o.visible = true; });
    await this.renderer.compileAsync(this.scene, this.cam).catch(() => {});
    if (this.dead) return;
    this.ready = true; this.onReady();
  }

  private resize = () => {
    this.vw = window.innerWidth; this.vh = this.canvas.clientHeight || window.innerHeight;
    this.cam.aspect = this.vw / this.vh; this.cam.updateProjectionMatrix(); this.wide = 10 * this.cam.aspect;
    this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(this.vw, this.vh, false);
    this.renderer.getDrawingBufferSize(this.u.uRes.value);
  };
  private move = (e: PointerEvent) => { if (e.pointerType === "touch") return; input.x = (e.clientX / this.vw) * 2 - 1; input.y = 1 - (e.clientY / this.vh) * 2; };

  /** Lowers the resolution when frames run long, and raises it again when there is room. */
  private govern(dt: number) {
    if (dt > 0.2) return;
    this.ms = mix(this.ms, dt * 1000, 0.06);
    if (++this.settle < 50) return;
    const next = this.ms > 21 ? Math.max(0.6, this.dpr * 0.82) : this.ms < 12 ? Math.min(this.cap, this.dpr * 1.12) : this.dpr;
    if (next !== this.dpr) { this.dpr = next; this.settle = 0; this.resize(); }
  }

  private tick = () => {
    const now = performance.now() / 1000, dt = Math.min(0.05, now - (this.last || now)), raw = now - (this.last || now); this.last = now;
    resetWorld();
    const info = { r: null as unknown as DOMRect, vh: this.vh, vw: this.vw, wide: this.wide, narrow: this.vw < 768 || this.vw < this.vh, t: this.t };
    for (const d of drivers) { const r = d.el.getBoundingClientRect(); if (r.bottom > -this.vh * 0.2 && r.top < this.vh * 1.2) { info.r = r; world.frame.visible = true; d.fn(info); } }
    if (world.frame.visible !== this.shown) { this.shown = world.frame.visible; this.canvas.style.visibility = this.shown ? "visible" : "hidden"; }
    if (!this.shown || document.hidden) return;
    this.govern(raw);
    this.t += dt;
    const t = this.t, w = world, P = this.ptr;
    P.x = damp(P.x, input.x, 4, dt); P.y = damp(P.y, input.y, 4, dt);

    // canvas as a card
    const f = w.frame, ix = f.inset * this.vw * 0.09, iy = f.inset * this.vh * 0.11;
    this.canvas.style.clipPath = f.inset > 0.001 ? `inset(${iy}px ${ix}px round ${f.inset * 28}px)` : "none";
    this.canvas.style.transform = f.top ? `translate3d(0,${f.top}px,0)` : "none";

    // light: the crest leans toward the pointer
    w.wave.c += P.x * 0.13; w.wave.a *= 1 + P.y * 0.12;
    if (info.narrow) { w.wave.w *= 1.45; w.wave.a *= 0.8; }
    this.u.uT.value = t; this.u.uWave.value.set(w.wave.y, w.wave.a, w.wave.c, w.wave.w); this.u.uGlow.value = w.wave.glow; this.u.uPlan.value = w.wave.plan; this.u.uPtr.value.set(P.x / 2 + 0.5, P.y / 2 + 0.5);
    this.limeLight.position.set((w.wave.c - 0.5) * this.wide, (curve(w.wave.c, t) - 0.5) * 10 - 0.5, 4); this.limeLight.intensity = w.wave.glow * 60;
    if (!this.ready) { this.phone.visible = this.gallery.visible = this.word.visible = false; this.renderer.render(this.scene, this.cam); return; }

    // drag to spin
    const sp = this.spin; sp.vx = damp(sp.vx + input.spinX, 0, 2.2, dt); sp.vy = damp(sp.vy + input.spinY, 0, 2.2, dt); input.spinX = input.spinY = 0;
    sp.y += sp.vy * dt * 6; sp.x = damp(sp.x + sp.vx * dt * 6, 0, 0.5, dt);

    /* phone */
    const ph = w.phone; this.phone.visible = ph.on > 0.001;
    if (this.phone.visible) {
      const open = ph.open;
      this.phone.position.set(ph.x, ph.y + Math.sin(t * 0.8) * 0.05, 0); this.phone.scale.setScalar(ph.s);
      this.phone.rotation.set(ph.rx - P.y * 0.1 + sp.x, ph.ry + P.x * 0.16 + sp.y * open, ph.rz);
      const gaps = [1.35, 0.35, -0.65, -1.6];
      this.layers.forEach((l, i) => {
        this.focus[i] = damp(this.focus[i], w.phone.focus === i ? 1 : 0, 6, dt);
        l.position.set(this.focus[i] * 0.5 * open, this.focus[i] * 0.12 * open, gaps[i] * open + (i === 0 ? 0.125 * (1 - open) : 0));
        l.visible = i === 0 || i === 3 || open > 0.01;
      });
      this.cards.forEach((c, i) => { c.position.z = 0.026 + open * (0.42 + i * 0.16 + this.focus[0] * 0.3) + Math.sin(t * 1.1 + i) * 0.04 * open; });
      this.u.uScan.value = ph.scan; this.u.uDraw.value = ph.draw; this.u.uOp.value = 1; this.plan.visible = ph.scan < 1.05 && ph.draw > 0;
    }

    /* gallery: a curved wall around the viewer */
    const ga = w.gallery; this.gallery.visible = ga.on > 0.001;
    if (this.gallery.visible) {
      const narrow = info.narrow, fit = Math.min(narrow ? 1 : 0.92, this.wide / (narrow ? 8.9 : 13.5)); this.gallery.scale.setScalar(fit); this.gallery.position.set(0, narrow ? 1.2 : 0.3, 0);
      this.panels.forEach((q, i) => {
        const o = i - ga.f, a = o * 0.62, R = 16; q.g.visible = Math.abs(o) < 1.7;
        q.g.position.set(Math.sin(a) * R, 0, R * (1 - Math.cos(a))); q.g.rotation.set(-P.y * 0.035, -a + P.x * 0.05, 0);
        const near = clamp(1 - Math.abs(o)); q.main.uniforms.uOn.value = q.small.uniforms.uOn.value = ga.on; q.main.uniforms.uLit.value = q.small.uniforms.uLit.value = near;
        q.main.uniforms.uSheen.value = 0.5 + P.x * 0.45 - o * 1.2; q.small.uniforms.uSheen.value = 0.3 + P.x * 0.6; q.main.uniforms.uV.value = q.small.uniforms.uV.value = clamp(input.scrollV * 0.012, -1, 1);
        q.sm.position.x = 3.7 + o * 3.4; q.sm.position.y = -1.05 + Math.sin(t * 0.9 + i) * 0.07 + P.y * 0.12; q.sm.rotation.y = -0.14 + P.x * 0.12;
      });
    }

    /* objects */
    for (const n of OBJECTS) {
      const o = w.obj[n], g = this.objs[n]; g.visible = o.on > 0.004; if (!g.visible) continue;
      g.position.set(o.x, o.y + Math.sin(t * 0.7) * 0.08, 0); g.scale.setScalar(o.s * smooth(o.on));
      g.rotation.set(0.42 - P.y * 0.25 + sp.x, t * (n === "links" ? 0.25 : 0.16) + P.x * 0.35 + sp.y + (1 - o.on) * 2.2, n === "links" ? 0.42 : 0);
    }
    for (const a of this.anim) a(t, dt);

    /* wordmark */
    const wd = w.word; this.word.visible = wd.on > 0.001;
    if (this.word.visible) {
      const s = Math.min(1.5, (this.wide * 0.9) / this.word.userData.width) * wd.s, d = this.word.userData.dot as THREE.Mesh, k2 = wd.on;
      this.word.scale.setScalar(s); this.word.position.set(0, wd.y, 0); this.word.rotation.set(mix(-1.25, -0.06, smooth(k2)) - P.y * 0.2, P.x * 0.38, 0);
      const b = clamp(k2 * 1.8 - 0.8), bounce = Math.abs(Math.cos(b * Math.PI * 2.5)) * (1 - b) ** 1.6; d.position.y = this.word.userData.y + bounce * 5; d.visible = b > 0;
    }
    this.renderer.render(this.scene, this.cam);
  };

  dispose() {
    this.dead = true; gsap.ticker.remove(this.tick); window.removeEventListener("resize", this.resize); window.removeEventListener("pointermove", this.move);
    this.renderer.dispose();
  }
}
