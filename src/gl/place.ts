import * as THREE from "three";
import type { Kit } from "./products";
import { FOUNDER, TEAM_MEMBERS } from "@/content/team";
import { mix, smooth, world } from "./world";

const PEOPLE = [{ name: FOUNDER.name, image: FOUNDER.image as string | undefined }, ...TEAM_MEMBERS.map((m) => ({ name: m.name, image: m.image }))];
const W = 2.2, H = 3.1, BALL = 0.36;
/** Desktop: one shallow arc of uneven pillars. Phone: rows of two, three and two. */
const LIFT = [0.1, -0.35, 0.3, -0.1, 0.35, -0.3, 0.05], ROWS = [[0, -1], [0, 1], [1, -2], [1, 0], [1, 2], [2, -1], [2, 1]];

/** The whole team at once. The lime ball hops from one portrait to the next and brings each to colour. */
export class People {
  root = new THREE.Group(); private mats: THREE.ShaderMaterial[] = []; private items: { g: THREE.Group; body: THREE.Group; pillar: THREE.Mesh; dip: number; v: number; met: number; on: number }[] = [];
  private ball: THREE.Mesh; private from = -1; private to = 0; private u = 0; private rest = 0; private next = 0; private a = new THREE.Vector3(); private b = new THREE.Vector3();
  constructor(k: Kit, display: string, later: (() => void)[]) {
    const frame = new THREE.BoxGeometry(W + 0.14, H + 0.14, 0.22), plate = k.plate(W, H, 0.06), pillar = new THREE.BoxGeometry(W + 0.14, 1, 1.1).translate(0, -0.5, 0), load = new THREE.TextureLoader();
    PEOPLE.forEach((p) => {
      const m = new THREE.ShaderMaterial({ toneMapped: false, uniforms: { uMap: { value: null }, uFit: { value: new THREE.Vector4(1, 1, 0, 0) }, uOn: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 vUv; uniform sampler2D uMap; uniform vec4 uFit; uniform float uOn; void main(){ vec3 c=texture2D(uMap,vUv*uFit.xy+uFit.zw).rgb; float g=dot(c,vec3(.3,.59,.11)), e=smoothstep(0.,.12,uOn*1.3-(1.-vUv.y)); c=mix(vec3(g)*.8+.1,c,e); c+=vec3(.749,.918,.353)*.5*e*(1.-e)*4.*step(uOn,.999); gl_FragColor=vec4(c,1.); }" });
      const fit = (t: THREE.Texture, w: number, h: number, top: number) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; const a = w / h, b = W / H; m.uniforms.uMap.value = t; const sx = a > b ? b / a : 1, sy = a > b ? 1 : a / b; m.uniforms.uFit.value.set(sx, sy, (1 - sx) / 2, (1 - sy) * (1 - top)); };
      if (p.image) later.push(() => load.load(p.image!.replace(/\.jpe?g$/, ".webp"), (t) => fit(t, t.image.width, t.image.height, 0.08)));
      else { const c = document.createElement("canvas"); c.width = 520; c.height = 733; const g = c.getContext("2d")!; g.fillStyle = "#BFEA5A"; g.fillRect(0, 0, 520, 733); g.fillStyle = "#08090B"; g.font = `800 260px ${display}`; g.textAlign = "center"; g.fillText(p.name.split(" ").map((w) => w[0]).join(""), 260, 455); fit(new THREE.CanvasTexture(c), 520, 733, 0); }
      const g = new THREE.Group(), body = new THREE.Group(), f = new THREE.Mesh(frame, k.flat.dark), q = new THREE.Mesh(plate, m), b = new THREE.Mesh(pillar, k.flat.shell);
      f.position.y = H / 2 + 0.07; q.position.set(0, H / 2 + 0.07, 0.115); body.add(f, q); g.add(body, b); g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
      this.items.push({ g, body, pillar: b, dip: 0, v: 0, met: 0, on: 0 }); this.mats.push(m); this.root.add(g);
    });
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(BALL, 48, 32), k.flat.glow); this.ball.castShadow = true; this.root.add(this.ball);
  }
  /** Top of portrait i, where the ball sits. */
  private top(i: number, out: THREE.Vector3) { const q = this.items[i]; return out.set(q.g.position.x, q.g.position.y + q.body.position.y + (H + 0.14) * q.body.scale.y + BALL, q.g.position.z + 0.02); }

  update(t: number, dt: number, px: number, cam: THREE.PerspectiveCamera, vw: number, vh: number) {
    const w = world.people; this.root.visible = w.on > 0.004;
    if (!this.root.visible) { this.from = -1; this.to = 0; this.u = 0; this.items.forEach((q) => { q.met = 0; q.dip = q.v = 0; }); return; }
    const n = this.items.length; this.root.scale.setScalar(w.s); this.root.position.set(0, w.y, 0); this.root.rotation.y = px * 0.035;
    this.items.forEach((q, i) => {
      const rise = smooth(w.on * 2.1 - 0.12 * Math.abs(i - 3)), d = i - (n - 1) / 2;
      if (w.narrow) q.g.position.set(ROWS[i][1] * 1.36, (1 - ROWS[i][0]) * 4.75 - 0.9, ROWS[i][0] * 0.9 - 0.9); else q.g.position.set(d * 2.52, LIFT[i] - 1, Math.abs(d) * Math.abs(d) * 0.13 - 1.2);
      q.g.position.y -= (1 - rise) * 11; q.g.rotation.y = w.narrow ? 0 : -d * 0.075;
      // a spring under every pillar, pushed down when the ball lands
      q.v += (-q.dip * 190 - q.v * 13) * dt; q.dip += q.v * dt; q.on = mix(q.on, w.want === i ? 1 : 0, 1 - Math.exp(-dt * 7));
      q.body.position.y = q.dip; q.pillar.position.y = q.dip; q.pillar.scale.y = w.narrow ? 1.36 : 6; q.body.scale.setScalar(1 + q.on * 0.07); q.g.position.z += q.on * 0.5;
      this.mats[i].uniforms.uOn.value = q.met = Math.min(1, q.met + (q.met > 0 ? dt * 1.7 : 0));
    });
    // the ball
    const ready = w.on > 0.95; if (ready) this.u += dt / (this.from < 0 ? 0.75 : Math.min(0.75, 0.42 + 0.05 * Math.abs(this.to - this.from)));
    const u = Math.min(1, this.u), B = this.top(this.to, this.b), from = this.from < 0 ? this.a.set(B.x, B.y + 6, B.z) : this.top(this.from, this.a);
    const arc = this.from < 0 ? 0 : 1.15 + 0.12 * Math.abs(this.to - this.from), y = this.from < 0 ? mix(from.y, B.y, u * u) : mix(from.y, B.y, u) + arc * 4 * u * (1 - u);
    this.ball.visible = ready; let sq = 0;
    if (this.u >= 1) {
      if (!this.rest) { const q = this.items[this.to]; q.v -= 2.6; q.met = Math.max(q.met, 0.01); w.at = this.to; }
      this.rest += dt; sq = Math.sin(Math.min(1, this.rest / 0.22) * Math.PI) * 0.2;
      // meet everyone once, then follow the visitor, then wander
      const all = this.items.every((q) => q.met > 0), pick = w.want >= 0 ? w.want : !all ? this.items.findIndex((q) => !q.met) : this.rest > 2.4 ? (this.next = (this.to + 3) % n) : this.to;
      if (pick !== this.to && this.rest > (w.want >= 0 || !all ? 0.13 : 0)) { this.from = this.to; this.to = pick; this.u = 0; this.rest = 0; }
      else if (this.rest > 0.4) this.rest = Math.max(this.rest, 0.4);
    }
    this.ball.position.set(mix(from.x, B.x, u), this.u >= 1 && !this.rest ? this.top(this.to, this.b).y : y - sq * BALL * 0.9, mix(from.z, B.z, u) + (this.from < 0 ? 0 : 0.5 * 4 * u * (1 - u))); this.ball.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6); void t;
    // where each portrait is on screen, for the labels
    this.root.updateMatrixWorld(); this.items.forEach((q, i) => {
      const p = this.a.set(-W / 2 - 0.07, 0, 0.55).applyMatrix4(q.g.matrixWorld).project(cam), r = this.b.set(W / 2 + 0.07, 0, 0.55).applyMatrix4(q.g.matrixWorld).project(cam), x0 = (p.x + 1) / 2 * vw, x1 = (r.x + 1) / 2 * vw, y0 = (1 - (p.y + r.y) / 2) / 2 * vh; Object.assign(w.screen[i] ??= { x: 0, y: 0, w: 0, h: 0 }, { x: x0, y: y0, w: x1 - x0, h: (x1 - x0) * (H / W) * 1.02 });
    });
  }
}

/** The visitor's own plan as a model: one building per module, rebuilt every time the idea changes. */
export class Plot {
  root = new THREE.Group(); private set = new THREE.Group(); private version = -1; private at = 0; private crane: THREE.Group; private jib: THREE.Group;
  constructor(private k: Kit, private text: string) {
    const f = k.flat, base = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.34, 7), f.dark), lawn = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.06, 6.6), f.chip); lawn.position.y = 0.19; base.receiveShadow = lawn.receiveShadow = true;
    for (const [x, z, w, d] of [[0, 0, 8.2, 0.5], [-1.35, 0, 0.36, 6.6], [1.35, 0, 0.36, 6.6]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), f.metal); r.position.set(x, 0.23, z); r.receiveShadow = true; this.root.add(r); }
    this.crane = new THREE.Group(); this.jib = k.part("crane_jib"); this.jib.position.y = 6.3; this.crane.add(k.part("crane_mast"), this.jib); this.crane.position.set(0, 0.2, -2.6); this.crane.scale.setScalar(0.72); this.crane.traverse((o) => { o.castShadow = true; });
    this.root.add(base, lawn, this.crane, this.set);
  }
  private label(s: string) {
    const c = document.createElement("canvas"), g = c.getContext("2d")!; g.font = `600 44px ${this.text}`; const w = Math.ceil(g.measureText(s).width) + 56; c.width = w; c.height = 84; g.font = `600 44px ${this.text}`; g.fillStyle = "#08090B"; g.beginPath(); g.roundRect(0, 0, w, 84, 42); g.fill(); g.fillStyle = "#F5F5F0"; g.fillText(s, 28, 57);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false, depthTest: false, transparent: true })); m.scale.set((w / 84) * 0.46, 0.46, 1); m.renderOrder = 20; return m;
  }
  private build(items: string[]) {
    this.set.children.forEach((c) => c.traverse((o) => { const s = o as THREE.Sprite; if (s.isSprite) { s.material.map?.dispose(); s.material.dispose(); } else (o as THREE.Mesh).geometry?.dispose(); })); this.set.clear(); const f = this.k.flat;
    items.slice(0, 6).forEach((name, i) => {
      const g = new THREE.Group(), h = [2.5, 3.5, 1.9, 2.9, 2.2, 3.1][i], w = 1.7, d = 1.75, x = ((i % 3) - 1) * 2.72, z = i < 3 ? 1.75 : -1.6, mat = i % 3 === 1 ? f.glow : f.shell;
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), mat), roof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 0.22, d * 0.5).translate(0, h + 0.11, 0), f.dark); g.add(body, roof);
      for (let y = 0; y < Math.floor(h / 0.5) - 1; y++) for (let q = 0; q < 4; q++) { const win = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.03), (y * 3 + q + i) % 5 === 0 && mat !== f.glow ? f.glow : f.dark); win.position.set((q - 1.5) * 0.38, 0.5 + y * 0.5, d / 2 + 0.01); g.add(win); }
      const tag = this.label(name.length > 20 ? `${name.slice(0, 19)}…` : name); tag.position.y = h + 0.72; g.add(tag); g.position.set(x, 0.22, z); g.traverse((o) => { if (!(o as THREE.Sprite).isSprite) { o.castShadow = o.receiveShadow = true; } }); this.set.add(g);
    });
  }
  update(t: number, dt: number, spin: number, px: number) {
    const w = world.plot; this.root.visible = w.on > 0.004; if (!this.root.visible) return;
    if (w.version !== this.version) { this.version = w.version; this.at = 0; this.build(w.items); }
    this.at += dt; this.root.position.set(w.x, w.y, 0); this.root.scale.setScalar(w.s * smooth(w.on)); this.root.rotation.set(0.46, -0.62 + px * 0.25 + spin + (1 - w.on) * 1.2, 0);
    this.jib.rotation.y = Math.sin(t * 0.45) * 1.3 - 1.2;
    this.set.children.forEach((g, i) => { const e = smooth((this.at - 0.25 - i * 0.22) * 1.5), b = 1 + Math.sin(Math.min(1, e) * Math.PI) * 0.05; g.scale.set(b, Math.max(0.001, e), b); const tag = g.children.find((c) => (c as THREE.Sprite).isSprite) as THREE.Sprite; tag.material.opacity = smooth((this.at - 0.8 - i * 0.22) * 3); });
  }
}
