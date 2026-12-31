import * as THREE from "three";
import type { Kit } from "./products";
import { FOUNDER, TEAM_MEMBERS } from "@/content/team";
import { mix, smooth, world } from "./world";

const PEOPLE = [{ name: FOUNDER.name, image: FOUNDER.image as string | undefined }, ...TEAM_MEMBERS.map((m) => ({ name: m.name, image: m.image }))];
/** Where person i stands: a loose line that steps in and out. */
export const spot = (i: number) => ({ x: i * 4.7, z: i % 2 ? -2.3 : 0, r: i % 2 ? -0.16 : 0.16 });

/** The team as standing portraits. Whoever the camera is with is in colour. */
export class People {
  root = new THREE.Group(); private mats: THREE.ShaderMaterial[] = []; private items: THREE.Group[] = [];
  constructor(k: Kit, display: string, later: (() => void)[]) {
    const frame = new THREE.BoxGeometry(2.76, 3.72, 0.26), foot = new THREE.CylinderGeometry(1.75, 1.9, 0.34, 64), plate = k.plate(2.6, 3.56, 0.08), load = new THREE.TextureLoader();
    PEOPLE.forEach((p, i) => {
      const m = new THREE.ShaderMaterial({ toneMapped: false, uniforms: { uMap: { value: null }, uFit: { value: new THREE.Vector4(1, 1, 0, 0) }, uOn: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 vUv; uniform sampler2D uMap; uniform vec4 uFit; uniform float uOn; void main(){ vec3 c=texture2D(uMap,vUv*uFit.xy+uFit.zw).rgb; float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g)*.86+.05,c,uOn); gl_FragColor=vec4(c,1.); }" });
      const fit = (t: THREE.Texture, w: number, h: number, top: number) => { t.colorSpace = THREE.NoColorSpace; const a = w / h, b = 2.6 / 3.56; m.uniforms.uMap.value = t; const sx = a > b ? b / a : 1, sy = a > b ? 1 : a / b; m.uniforms.uFit.value.set(sx, sy, (1 - sx) / 2, (1 - sy) * (1 - top)); };
      if (p.image) later.push(() => load.load(p.image!.replace(/\.jpe?g$/, ".webp"), (t) => fit(t, t.image.width, t.image.height, 0.08)));
      else { const c = document.createElement("canvas"); c.width = 520; c.height = 712; const g = c.getContext("2d")!; g.fillStyle = "#BFEA5A"; g.fillRect(0, 0, 520, 712); g.fillStyle = "#08090B"; g.font = `800 300px ${display}`; g.textAlign = "center"; g.fillText(p.name.split(" ").map((w) => w[0]).join(""), 260, 470); const t = new THREE.CanvasTexture(c); fit(t, 520, 712, 0); }
      const g = new THREE.Group(), f = new THREE.Mesh(frame, k.flat.dark), q = new THREE.Mesh(plate, m), b = new THREE.Mesh(foot, k.flat.shell), ring = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.035, 8, 80).rotateX(Math.PI / 2), k.flat.glow); f.castShadow = b.castShadow = b.receiveShadow = true;
      q.position.z = 0.135; b.position.y = -2.06; ring.position.y = -2.1; const s = spot(i); g.position.set(s.x, 0, s.z); g.rotation.y = s.r; g.add(f, q, b, ring); g.userData = { ring }; this.items.push(g); this.mats.push(m); this.root.add(g);
    });
  }
  update(t: number, px: number) {
    const w = world.people; this.root.visible = w.on > 0.004; if (!this.root.visible) return; this.root.position.y = w.y;
    this.items.forEach((g, i) => { const on = smooth(1.35 - Math.abs(w.f - i) * 1.7), rise = smooth(w.on * 2 - i * 0.08); this.mats[i].uniforms.uOn.value = on; const s = spot(i); g.position.set(s.x, (1 - rise) * -7 + on * 0.16 - smooth((w.f - i - 0.25) * 1.8) * 7, s.z + on * 1.1); g.rotation.y = s.r * (1 - on) + px * 0.14 * on; (g.userData.ring as THREE.Object3D).scale.setScalar(mix(0.9, 1.06, on)); void t; });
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
