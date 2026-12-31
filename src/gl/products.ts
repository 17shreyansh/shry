import * as THREE from "three";
import { PROJECTS } from "@/content/site";
import { clamp, mix, smooth, world } from "./world";

export type Kit = {
  part: (n: string, set?: Record<string, THREE.MeshPhysicalMaterial>) => THREE.Group;
  baked: (n: string) => { geometry: THREE.BufferGeometry; name: string }[];
  flat: Record<string, THREE.MeshPhysicalMaterial>;
  plate: (w: number, h: number, r: number) => THREE.BufferGeometry;
  photo: (src: string) => THREE.MeshBasicMaterial;
  small: boolean;
};
/** Distance down the hall of each product's stage. */
export const STAGES = [-9, -36, -63];
const LIME = new THREE.Color("#BFEA5A"), BONE = new THREE.Color("#F1F1EA");

/** Three stages in the hall. On each, the real product on a laptop and phone, in front of the world it works in. */
export class Products {
  root = new THREE.Group();
  private stages: { g: THREE.Group; lid: THREE.Group; phone: THREE.Group; cards: THREE.Mesh[]; tick: (t: number, k: number) => void }[] = [];
  private flow: THREE.ShaderMaterial[] = [];

  constructor(k: Kit) {
    const worlds = [this.house(k), this.site(k), this.script(k)];
    PROJECTS.slice(0, 3).forEach((p, i) => {
      const g = new THREE.Group(); g.position.set(0, -2.95, STAGES[i]); this.root.add(g); g.add(k.part("platform"), worlds[i].g);
      // laptop with the live site on it
      const lap = new THREE.Group(), lid = new THREE.Group(), face = new THREE.Mesh(k.plate(4.92, 3.075, 0.1), k.photo(p.image!)); face.position.set(0, 1.74, 0.068); lid.add(k.part("lap_lid"), face); lid.position.set(0, 0.1, -1.72); lap.add(k.part("lap_base"), lid);
      const side = i === 1 ? -1 : 1; lap.position.set(-1.25 * side, 0.09, 2.35); lap.rotation.y = 0.16 * side; lap.scale.setScalar(0.8); g.add(lap);
      // phone with the mobile version
      const phone = new THREE.Group(), body = k.part("chassis"), glass = k.part("glass"), scr = new THREE.Mesh(k.plate(2.2, 4.76, 0.31), k.photo(p.mobile!)); glass.position.z = 0.125; scr.position.z = 0.152; phone.add(body, glass, scr); phone.scale.setScalar(0.56); phone.position.set(2.35 * side, 1.62, 3.1); phone.rotation.set(-0.06, -0.3 * side, 0.03 * side); g.add(phone);
      // more real screens, hung in the air
      // kept on the side away from the caption
      const shots = (p.gallery ?? []).filter((s) => s.src !== p.image).slice(0, 2);
      const cards = shots.map((s, j) => { const m = new THREE.Mesh(k.plate(2.7, 1.6875, 0.09), k.photo(s.src)); m.userData = i === 1 ? { a: [5.1, 4.4][j], y: [4.4, 6.5][j], z: [-0.2, -1.6][j], r: -0.5 } : { a: [-5.1, 0][j], y: [4.1, 6.9][j], z: [0.4, -2.6][j], r: [0.5, 0][j] }; m.material.side = THREE.DoubleSide; g.add(m); return m; });
      this.stages.push({ g, lid, phone, cards, tick: worlds[i].tick });
    });
    this.root.traverse((o) => { o.receiveShadow = true; if (!(o as THREE.InstancedMesh).isInstancedMesh) o.castShadow = true; });
  }

  /** MyCloudPG: a cutaway house whose beds fill up. */
  private house(k: Kit) {
    const g = new THREE.Group(), cols = 4, rows = 4, n = cols * rows, M = new THREE.Matrix4(), c = new THREE.Color(), at = (i: number) => M.makeTranslation((i % cols - 1.5) * 1.72, Math.floor(i / cols) * 1.26 + 0.7, 0), beds: THREE.InstancedMesh[] = [], shells: THREE.InstancedMesh[] = [];
    for (const n2 of ["room", "bed"]) for (const { geometry, name } of k.baked(n2)) { const im = new THREE.InstancedMesh(geometry, name === "shell" ? k.flat.shell.clone() : k.flat[name], n); for (let i = 0; i < n; i++) im.setMatrixAt(i, at(i)); if (name === "shell") (n2 === "bed" ? beds : shells).push(im); im.castShadow = true; g.add(im); }
    const roof = k.part("roof"); roof.position.y = rows * 1.26 + 0.12; const wall = new THREE.Mesh(new THREE.BoxGeometry(0.09, rows * 1.26 + 0.1, 1.55), k.flat.shell); wall.position.set(3.45, (rows * 1.26) / 2 + 0.08, 0); g.add(roof, wall); g.position.set(0.3, 0, -1.9); g.scale.setScalar(0.98);
    const order = Array.from({ length: n }, (_, i) => ((i * 7 + 3) % n) / n);
    return { g, tick: (t: number, o: number) => { for (let i = 0; i < n; i++) { const full = smooth((o * 1.5 - order[i]) * 5) * (i === 9 ? 0.5 + 0.5 * Math.sin(t * 1.6) : 1); shells.forEach((s) => s.setColorAt(i, c.setScalar(mix(0.16, 0.95, full)))); beds.forEach((s) => s.setColorAt(i, c.copy(BONE).multiplyScalar(0.22).lerp(LIME, full))); } [...beds, ...shells].forEach((s) => { if (s.instanceColor) s.instanceColor.needsUpdate = true; }); } };
  }

  /** Nirmanveda: a site with a crane bringing in the order. */
  private site(k: Kit) {
    const g = new THREE.Group(), mast = k.part("crane_mast"), jib = k.part("crane_jib"), hook = new THREE.Group(), load = k.part("bags"), rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6).translate(0, -0.5, 0), k.flat.metal);
    mast.position.set(-2.9, 0, -1.6); jib.position.set(-2.9, 6.3, -1.6); hook.add(rope, load); jib.add(hook); g.add(mast, jib);
    const put = (n: string, x: number, y: number, z: number, r = 0, s = 1) => { const q = k.part(n); q.position.set(x, y, z); q.rotation.y = r; q.scale.setScalar(s); g.add(q); };
    put("frame", 1.7, 0, -1.7, 0, 1.1); put("bricks", 4.1, 0, 0.6, -0.5, 0.95); put("bags", -4.3, 0, 0.7, 0.5, 0.85); put("rods", 1.7, 3.62, -1.7, 0.1, 0.8); put("bricks", 0.9, 1.4, -1.6, 0.2, 0.55);
    return { g, tick: (t: number, o: number) => { const s = 0.5 - 0.5 * Math.cos(t * 0.35), drop = mix(2.2, 4.6, smooth(Math.abs(s - 0.5) * 2)); jib.rotation.y = mix(-0.35, 0.65, smooth(s)) + (1 - o) * 1.5; hook.position.set(mix(4.6, 3.4, s), -0.2, 0); rope.scale.y = drop; load.position.y = -drop - 0.95; load.rotation.y = Math.sin(t * 0.5) * 0.5 - jib.rotation.y; load.scale.setScalar(0.72); } };
  }

  /** Leadora: one script tag, four modules, light running down the cables. */
  private script(k: Kit) {
    const g = new THREE.Group(), code = k.part("code"); code.position.set(0, 3.5, -1.3); g.add(code);
    const mods = ([["m_chat", -3.5, 5.3], ["m_chart", 3.5, 5.3], ["m_form", -4.1, 2.5], ["m_pulse", 4.1, 2.5]] as const).map(([n, x, y], i) => {
      const m = k.part(n); m.position.set(x, y, -1.4); m.rotation.y = x < 0 ? 0.35 : -0.35; g.add(m);
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.sign(x) * 0.9, 3.5, -1.5), new THREE.Vector3(x * 0.45, y * 0.5 + 1.75 + (i < 2 ? 0.5 : -0.5), -2.1), new THREE.Vector3(x * 0.8, y, -1.6)]);
      const mat = new THREE.ShaderMaterial({ toneMapped: false, uniforms: { uT: { value: 0 }, uO: { value: i * 0.23 }, uK: { value: 0 } }, vertexShader: "varying float u; void main(){ u=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying float u; uniform float uT,uO,uK; void main(){ if(u>uK) discard; float p=fract(u*1.2-uT*.55+uO); float h=smoothstep(.75,1.,p)*smoothstep(1.,.97,p); gl_FragColor=vec4(mix(vec3(.20,.24,.13),vec3(.80,.97,.42),h),1.); }" });
      this.flow.push(mat); g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.05, 8), mat)); return m;
    });
    return { g, tick: (t: number, o: number) => { code.rotation.y = Math.sin(t * 0.5) * 0.22; code.scale.setScalar(0.92 + 0.02 * Math.sin(t * 2.4)); this.flow.forEach((m) => { m.uniforms.uT.value = t; m.uniforms.uK.value = smooth(o * 1.4 - 0.2) * 1.01; }); mods.forEach((m, i) => { m.position.y = (m.userData.y ??= m.position.y) + Math.sin(t * 0.8 + i * 1.7) * 0.09; m.scale.setScalar(0.05 + 0.95 * smooth(o * 2 - 0.4 - i * 0.18)); }); } };
  }

  update(t: number, px: number) {
    const w = world.gallery; this.root.visible = w.hall && w.on > 0; if (!this.root.visible) return;
    this.stages.forEach((s, i) => {
      const o = clamp(w.open[i]); s.g.visible = Math.abs(w.f - i) < 1.6; if (!s.g.visible) return;
      s.g.rotation.y = px * 0.09 + Math.sin(t * 0.25) * 0.03; s.lid.rotation.x = mix(1.52, -0.24, smooth(o * 1.6)); s.tick(t, o);
      s.phone.position.y = mix(-3, 1.62, smooth(o * 1.8 - 0.3)) + Math.sin(t * 0.9 + i) * 0.05;
      s.cards.forEach((c, j) => { const e = smooth(o * 2 - 0.7 - j * 0.15), d = c.userData as Record<string, number>; c.position.set(d.a * mix(0.3, 1, e), d.y + Math.sin(t * 0.7 + j * 2) * 0.07, d.z); c.rotation.y = d.r; c.scale.setScalar(Math.max(0.001, e)); });
    });
  }
}
