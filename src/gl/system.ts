import * as THREE from "three";
import { clamp, mix, smooth, world } from "./world";

const N_TYPES = 8, CW = 512, CH = 384;
/** The scraps a business runs on, drawn once onto a sheet: chats, notes, spreadsheets, bills, forms, calls, dates, receipts. */
function scraps(display: string, text: string) {
  const c = document.createElement("canvas"); c.width = CW * 4; c.height = CH * 2; const g = c.getContext("2d")!;
  const ink = "#15170F", soft = "#8C8F82", lime = "#BFEA5A";
  const cell = (i: number, bg: string, fn: () => void) => { g.save(); g.translate((i % 4) * CW, Math.floor(i / 4) * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, CW, CH); fn(); g.restore(); };
  const say = (s: string, x: number, y: number, z = 30, col = ink, w = 500, f = text) => { g.font = `${w} ${z}px ${f}`; g.fillStyle = col; g.textAlign = "left"; g.fillText(s, x, y); };
  const box = (x: number, y: number, w: number, h: number, r: number, col: string, line = false) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (line) { g.strokeStyle = col; g.lineWidth = 3; g.stroke(); } else { g.fillStyle = col; g.fill(); } };
  cell(0, "#DDE0D2", () => { box(24, 30, 330, 74, 20, "#fff"); say("Room 204 rent paid?", 46, 78); box(180, 124, 308, 74, 20, lime); say("Ask Ravi, not sure", 202, 172); box(24, 218, 250, 74, 20, "#fff"); say("Send it again?", 46, 266); say("14 unread", 26, 350, 24, soft); });
  cell(1, "#F3F3EC", () => { for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { box(x * 104 - 4, y * 50 - 2, 104, 50, 0, "#C9CBBE", true); say(y === 0 ? ["Item", "Qty", "Rate", "Paid", "Due"][x] : x === 4 && y % 3 === 1 ? "#REF!" : String((x * 37 + y * 113) % 900 + 12), x * 104 + 12, y * 50 + 34, 24, y === 0 ? ink : x === 4 && y % 3 === 1 ? "#A33B22" : "#4A4D42", y === 0 ? 650 : 450); } });
  cell(2, "#E9F6C4", () => { for (let y = 1; y < 7; y++) { g.fillStyle = "rgba(21,23,15,.12)"; g.fillRect(0, y * 58, CW, 2); } say("Call supplier!", 36, 96, 46, ink, 700, display); say("40 bags by Friday", 36, 166, 34); say("(or was it 60?)", 36, 224, 34); say("ask office", 36, 324, 28, soft); });
  cell(3, "#FFFFFF", () => { say("Invoice 0231", 36, 78, 42, ink, 700, display); say("Second copy", 36, 116, 24, soft); for (let y = 0; y < 3; y++) { box(36, 150 + y * 46, 260, 16, 8, "#D6D8CC"); box(400, 150 + y * 46, 76, 16, 8, "#D6D8CC"); } say("₹18,400", 326, 344, 40, ink, 700, display); });
  cell(4, "#F5F5F0", () => { say("New customer form", 36, 66, 34, ink, 650, display); ["Name", "Phone", "Address"].forEach((l, i) => { say(l, 36, 118 + i * 86, 22, soft); box(36, 128 + i * 86, 440, 44, 8, "#B9BCAE", true); }); });
  cell(5, "#1A1C1B", () => { say("Missed calls", 40, 80, 40, "#F5F5F0", 650, display); box(400, 38, 74, 54, 27, lime); say("9", 427, 76, 34, ink, 700); ["Site office", "Unknown", "Site office"].forEach((l, i) => { say(l, 40, 152 + i * 66, 30, "#C9CBBE"); say(["10:42", "11:05", "11:06"][i], 392, 152 + i * 66, 26, "#82857A"); }); });
  cell(6, "#FFFFFF", () => { box(0, 0, CW, 76, 0, ink); say("Bookings", 34, 52, 36, "#F5F5F0", 650, display); for (let y = 0; y < 4; y++) for (let x = 0; x < 7; x++) { const b = (x * 5 + y * 3) % 6 === 0; if (b) box(22 + x * 68, 96 + y * 68, 58, 58, 10, lime); say(String(y * 7 + x + 1), 34 + x * 68, 136 + y * 68, 24, b ? ink : "#6C6F66"); } });
  cell(7, "#EFEFE6", () => { say("Order from site", 36, 74, 38, ink, 700, display); ["Cement  40", "TMT 12mm  2t", "Bricks  5000"].forEach((l, i) => { box(36, 112 + i * 64, 34, 34, 6, ink, true); if (i < 1) box(43, 119, 20, 20, 3, lime); say(l, 90, 140 + i * 64, 32); }); say("Who is delivering this?", 36, 346, 26, "#A33B22"); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
}

/** Four hundred scraps of paper become a plan, then a tower, then a running system. */
export class System {
  root = new THREE.Group();
  private im: THREE.InstancedMesh; private mat: THREE.ShaderMaterial; private core: THREE.ShaderMaterial; private lines: THREE.ShaderMaterial; private wires = new THREE.Group(); private tower = new THREE.Group(); private rings: THREE.Mesh[] = []; private n: number;
  private a: { p: THREE.Vector3; q: THREE.Quaternion; s: number }[][] = []; private seed: Float32Array; private r0: { r: number; th: number; y: number; ax: THREE.Vector3; w: number }[] = [];
  private M = new THREE.Matrix4(); private P = new THREE.Vector3(); private Q = new THREE.Quaternion(); private S = new THREE.Vector3(); private Q2 = new THREE.Quaternion();

  constructor(flat: Record<string, THREE.MeshPhysicalMaterial>, small: boolean, display: string, text: string) {
    const floors = small ? 11 : 16, per = small ? 18 : 24, n = (this.n = floors * per), rnd = (i: number, k: number) => { const s = Math.sin(i * k + k) * 43758.5; return s - Math.floor(s); };
    const geo = new THREE.BoxGeometry(1, 0.75, 0.035), type = new Float32Array(n); this.seed = new Float32Array(n);
    this.mat = new THREE.ShaderMaterial({ toneMapped: false, uniforms: { uMap: { value: scraps(display, text) }, uRun: { value: 0 }, uT: { value: 0 }, uFog: { value: 0.024 }, uDim: { value: 1 } },
      vertexShader: "attribute float aType,aSeed; varying vec2 vUv; varying vec3 vN,vW; varying float vS,vEdge; void main(){ float f=step(.5,abs(normal.z)); vEdge=1.-f; vUv=(uv+vec2(mod(aType,4.),1.-floor(aType/4.)))*vec2(.25,.5); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); vS=aSeed; gl_Position=projectionMatrix*viewMatrix*w; }",
      fragmentShader: "precision highp float; varying vec2 vUv; varying vec3 vN,vW; varying float vS,vEdge; uniform sampler2D uMap; uniform float uRun,uT,uFog,uDim; void main(){ vec3 c=mix(texture2D(uMap,vUv).rgb,vec3(.62,.64,.56),vEdge); float l=.46+.52*max(dot(vN,normalize(vec3(.35,.7,.6))),0.)+.22*max(dot(vN,normalize(vec3(-.6,-.3,.5))),0.); vec3 lit=c*l; float wave=smoothstep(.75,1.,sin(vW.y*.9-uT*2.2)*.5+.5); vec3 on=mix(c*.62,vec3(.749,.918,.353),.22+.6*wave); lit=mix(lit,on,uRun); float d=distance(vW,cameraPosition); gl_FragColor=vec4(mix(lit*uDim,vec3(.0314,.0353,.0431),1.-exp(-pow(d*uFog,2.))),1.); }" });
    this.im = new THREE.InstancedMesh(geo, this.mat, n); this.im.frustumCulled = false;
    const E = new THREE.Euler(), cols = small ? 18 : 24, up = new THREE.Vector3(0, 1, 0), plan: typeof this.a[0] = [], tower: typeof this.a[0] = [];
    for (let i = 0; i < n; i++) {
      type[i] = Math.floor(rnd(i, 5.3) * N_TYPES); this.seed[i] = rnd(i, 11.7);
      const u = rnd(i, 3.7); this.r0.push({ r: 2.7 + Math.pow(rnd(i, 7.1), 0.8) * 10.5, th: u * Math.PI * 2, y: (rnd(i, 13.3) - 0.5) * 11, ax: new THREE.Vector3(rnd(i, 1.9) - 0.5, rnd(i, 2.3) - 0.5, rnd(i, 4.1) - 0.5).normalize(), w: 0.3 + rnd(i, 6.7) });
    }
    // the plan: sorted by kind into lanes, on one wall
    const order = Array.from({ length: n }, (_, i) => i).sort((x, y) => type[x] - type[y] || this.seed[x] - this.seed[y]), rows = Math.ceil(n / cols);
    order.forEach((i, k) => { const col = Math.floor(k / rows), row = k % rows, lane = Math.floor((col / cols) * N_TYPES); plan[i] = { p: new THREE.Vector3((col - (cols - 1) / 2) * 1.16 + (lane - 3.5) * 0.42, ((rows - 1) / 2 - row) * 0.86, 0), q: new THREE.Quaternion(), s: 1 }; });
    // the tower: one kind of work per group of floors, facing out
    order.forEach((i, k) => { const f = Math.floor(k / per), j = k % per, th = (j / per) * Math.PI * 2 + f * 0.13, R = 3.35; tower[i] = { p: new THREE.Vector3(Math.sin(th) * R, f * 0.86 - 5.4, Math.cos(th) * R), q: new THREE.Quaternion().setFromAxisAngle(up, th), s: (Math.PI * 2 * R) / per / 1.06 }; });
    this.a = [plan, tower]; geo.setAttribute("aType", new THREE.InstancedBufferAttribute(type, 1)); geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(this.seed, 1)); void E;
    // plan wires
    this.lines = new THREE.ShaderMaterial({ toneMapped: false, uniforms: { uK: { value: 0 }, uT: { value: 0 } }, vertexShader: "varying float u; void main(){ u=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying float u; uniform float uK,uT; void main(){ if(u>uK) discard; float p=fract(u*2.-uT*.5); gl_FragColor=vec4(vec3(.749,.918,.353)*(.7+.9*smoothstep(.8,1.,p)),1.); }" });
    const W = (cols - 1) * 1.16 + 3; for (let i = 0; i < 7; i++) { const x0 = (i / 7 - 0.5) * W * 0.98 + 0.6, x1 = ((i + 1) / 7 - 0.5) * W * 0.98 + 0.6, y0 = Math.sin(i * 2.1) * rows * 0.3, y1 = Math.sin((i + 1) * 2.1) * rows * 0.3; this.wires.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y0, 0.25), new THREE.Vector3(mix(x0, x1, 0.35), y0, 0.9), new THREE.Vector3(mix(x0, x1, 0.65), y1, 0.9), new THREE.Vector3(x1, y1, 0.25)]), 40, 0.055, 8), this.lines)); const dot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), flat.glow); dot.position.set(x1, y1, 0.25); this.wires.add(dot); }
    // the tower's core, floors and signal rings
    const H = floors * 0.86; this.core = new THREE.ShaderMaterial({ toneMapped: false, uniforms: { uT: { value: 0 }, uK: { value: 0 }, uRun: { value: 0 } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 vUv; uniform float uT,uK,uRun; void main(){ if(vUv.y>uK) discard; float s=.5+.5*sin(vUv.y*42.-uT*5.); vec3 l=vec3(.749,.918,.353); gl_FragColor=vec4(l*(.35+.35*s+uRun*(.4+.4*s)),1.); }" });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, H + 1.6, 48), this.core); core.position.y = H / 2 - 5.4 - 0.2; this.tower.add(core);
    for (let f = 0; f <= floors; f++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(3.28, 3.28, 0.07, 72), flat.dark); d.position.y = f * 0.86 - 5.83; d.userData = { f: f / floors }; this.tower.add(d); }
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 120).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#BFEA5A", transparent: true, toneMapped: false })); this.rings.push(r); this.tower.add(r); }
    this.root.add(this.im, this.wires, this.tower);
  }

  private pose(k: number, i: number, t: number, p: THREE.Vector3, q: THREE.Quaternion) {
    if (k === 0) { const c = this.r0[i], th = c.th + t * 0.09 * (1.3 - c.r / 20) + c.y * 0.03; p.set(Math.sin(th) * c.r, c.y + Math.sin(t * 0.5 + c.th * 5) * 0.5, Math.cos(th) * c.r); q.setFromAxisAngle(c.ax, t * c.w * 0.55 + c.th * 3); return 1.3; }
    const a = this.a[Math.min(k, 2) - 1][i]; p.copy(a.p); q.copy(a.q); return a.s;
  }
  update(t: number) {
    const w = world.system; this.root.visible = w.on > 0.004; if (!this.root.visible) return;
    const p = clamp(w.p, 0, 3), k = Math.min(2, Math.floor(p)), f = Math.min(1, p - k), run = smooth(p - 2);
    this.root.position.set(w.x, w.y, 0); this.root.scale.setScalar(w.s); this.root.rotation.y = w.spin;
    for (let i = 0; i < this.n; i++) {
      let s = this.pose(k, i, t, this.P, this.Q);
      if (f > 0 && k < 2) {
        const lag = k === 1 ? (this.a[1][i].p.y + 5.4) / 14 : this.seed[i], e = smooth(f * 1.75 - lag * 0.75), s2 = this.pose(k + 1, i, t, this.S, this.Q2);
        // cards arc through the air instead of sliding
        const arc = Math.sin(e * Math.PI) * (k === 1 ? 3.4 : 1.6); this.P.lerp(this.S, e); this.P.z += arc; if (k === 1) { this.P.x += Math.sin(e * 6 + i) * arc * 0.25; }
        this.Q.slerp(this.Q2, e); s = mix(s, s2, e);
      }
      if (k === 2 && run > 0) { const b = 1 + run * 0.03 * Math.sin(this.P.y * 0.9 - t * 2.2); this.P.x *= b; this.P.z *= b; }
      this.im.setMatrixAt(i, this.M.compose(this.P, this.Q, this.S.setScalar(s)));
    }
    this.im.instanceMatrix.needsUpdate = true; const built = clamp(p - 1);
    this.mat.uniforms.uRun.value = run * 0.85; this.mat.uniforms.uT.value = t; this.mat.uniforms.uFog.value = p < 1 ? mix(0.034, 0.018, p) : 0.018;
    this.wires.visible = p > 0.6 && p < 1.5; this.lines.uniforms.uK.value = smooth((p - 0.72) * 4) * (1 - smooth((p - 1.02) * 5)); this.lines.uniforms.uT.value = t; this.wires.children.forEach((c, i) => { if (i % 2) c.scale.setScalar(Math.max(0.001, this.lines.uniforms.uK.value)); });
    this.tower.visible = built > 0.02; this.core.uniforms.uT.value = t; this.core.uniforms.uK.value = smooth(built * 1.2); this.core.uniforms.uRun.value = run;
    this.tower.children.forEach((c) => { if (c.userData.f !== undefined) c.scale.setScalar(Math.max(0.001, smooth(built * 1.9 - c.userData.f * 0.9))); });
    this.rings.forEach((r, i) => { const q = (t * 0.28 + i / 4) % 1; r.visible = run > 0.05; r.position.y = -5.4; r.scale.setScalar(3.5 + q * 26); (r.material as THREE.MeshBasicMaterial).opacity = run * (1 - q) * 0.9; });
  }
}
