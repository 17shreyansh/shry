import * as THREE from "three";
import { clamp, smooth, world } from "./world";

const cityVert = /* glsl */ `
attribute vec4 iA; attribute float iR; uniform float uRise,uZ,uBase,uLane,uRip,uRad,uSpan,uScale; uniform vec2 uC;
varying vec3 vN,vW; varying vec2 vF; varying float vH,vR,vTop;
void main(){
  vec3 p=position; float z=mod(iA.y+uZ,uSpan)-uSpan*.78; vec2 at=vec2(iA.x,z)*uScale;
  float lane=smoothstep(uLane,uLane+7.,abs(at.x)), h=iA.z*(.10+.9*lane)*uRise;
  float r=distance(at,uC); h+=uRip*exp(-pow((r-uRad)*.55,2.))*3.4*(.5+iR);
  h=max(h,.02); float s=iA.w*uScale;
  vec3 w=vec3(at.x+p.x*s,uBase+p.y*h,at.y+p.z*s);
  vN=normal; vW=w; vH=h; vR=iR; vTop=step(.5,normal.y);
  vF=abs(normal.x)>.5?vec2(p.z*s,p.y*h):abs(normal.z)>.5?vec2(p.x*s,p.y*h):vec2(p.x*s,p.z*s);
  vN.x=normal.x; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  vF.x+=s*.5; if(vTop>.5) vF.y+=s*.5;
}`;
const cityFrag = /* glsl */ `
precision highp float; varying vec3 vN,vW; varying vec2 vF; varying float vH,vR,vTop; uniform float uT,uLit,uFog,uRip,uRad; uniform vec2 uC;
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
void main(){
  float d=distance(vW,cameraPosition); vec3 lime=vec3(.749,.918,.353), bone=vec3(.93,.93,.88), base=vec3(.040,.044,.046);
  float side=abs(vN.x)*.55+abs(vN.z)*.32+vTop*.95; vec3 c=base*(.6+1.5*side);
  if(vTop<.5){
    vec2 g=vF*vec2(5.2,3.1), id=floor(g), f=fract(g); float k=hash(id+floor(vR*917.)), on=step(.80,k)*step(vF.y,vH-.12);
    float box=step(.26,f.x)*step(f.x,.74)*step(.3,f.y)*step(f.y,.68);
    float flick=.75+.25*sin(uT*(1.+k*3.)+k*40.);
    c+=box*on*mix(bone*.34,lime*1.05,step(.93,k))*flick*uLit;
    c+=lime*.42*smoothstep(.10,.0,vH-vF.y)*(.35+uLit*.65)*step(.35,vH);   // lit parapet
  } else { c+=lime*.05*uLit; }
  float r=distance(vW.xz,uC); c+=lime*uRip*exp(-pow((r-uRad)*.8,2.))*(.25+1.1*vTop);
  c=mix(c,vec3(.0314,.0353,.0431),1.-exp(-pow(d*uFog,2.)));
  gl_FragColor=vec4(c,1.);
}`;
const dustVert = /* glsl */ `
attribute vec3 iS; uniform vec3 uCam; uniform float uT,uPx,uOn; varying float vA;
void main(){ vec3 b=vec3(34.,22.,34.); vec3 p=iS*b+vec3(sin(uT*.11+iS.x*40.)*.8,uT*.12+sin(uT*.2+iS.z*30.)*.5,0.); p=mod(p-uCam+b*.5,b)-b*.5+uCam;
  vec4 v=viewMatrix*vec4(p,1.); float d=-v.z; gl_Position=projectionMatrix*v; gl_PointSize=clamp(uPx*(.7+iS.x*1.6)/max(d,.3),1.,46.);
  vA=uOn*smoothstep(.3,2.5,d)*smoothstep(19.,6.,d)*(.25+.75*pow(.5+.5*sin(uT*(.6+iS.y*2.)+iS.z*60.),3.))*min(1.,9./gl_PointSize); }`;
const dustFrag = `precision highp float; varying float vA; void main(){ float r=length(gl_PointCoord-.5); float a=smoothstep(.5,.1,r)*vA; gl_FragColor=vec4(vec3(.86,.97,.62)*a,a); }`;

type Kit = { part: (n: string, set?: Record<string, THREE.MeshPhysicalMaterial>) => THREE.Group; baked: (n: string) => { geometry: THREE.BufferGeometry; name: string }[]; flat: Record<string, THREE.MeshPhysicalMaterial>; small: boolean };

/** Everything around the props: a city, dust in the air, the hall's arches, robot arms, gears and the white arena. */
export class Sets {
  root = new THREE.Group();
  private city: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private dust: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private arches = new THREE.Group(); private gears = new THREE.Group(); private arena = new THREE.Group();
  private arms: { mount: THREE.Group; yaw: THREE.Group; lower: THREE.Group; upper: THREE.Group; hand: THREE.Group; at: THREE.Vector3; rest: THREE.Vector3 }[] = [];
  private armRoot = new THREE.Group(); private v = new THREE.Vector3();
  /** Where the arms should reach: filled by the window as its parts land. */
  targets: THREE.Vector3[] = [new THREE.Vector3(-2, 0, 1), new THREE.Vector3(2, 0, 1), new THREE.Vector3(0, 1.5, 1)];

  constructor({ part, baked, flat, small }: Kit) {
    /* city */
    const n = small ? 620 : 1700, g = new THREE.InstancedBufferGeometry(), box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0); g.index = box.index; g.setAttribute("position", box.attributes.position); g.setAttribute("normal", box.attributes.normal);
    const a = new Float32Array(n * 4), r = new Float32Array(n), rnd = (i: number, k: number) => { const s = Math.sin(i * k + k) * 43758.5; return s - Math.floor(s); };
    const side = Math.ceil(Math.sqrt(n)), gap = 60 / side;
    for (let i = 0; i < n; i++) { const x = (i % side) - side / 2, z = Math.floor(i / side), h = rnd(i, 12.9); a.set([(x + (rnd(i, 3.3) - 0.5) * 0.35) * gap, (z + (rnd(i, 7.7) - 0.5) * 0.35) * gap, 0.6 + h * h * 3.2 + (rnd(i, 21.1) > 0.94 ? 3.2 : 0), gap * (0.5 + 0.34 * rnd(i, 5.1))], i * 4); r[i] = rnd(i, 17.3); }
    g.setAttribute("iA", new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute("iR", new THREE.InstancedBufferAttribute(r, 1)); g.instanceCount = n;
    const U = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, value]) => [k, { value }]));
    this.city = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: cityVert, fragmentShader: cityFrag, toneMapped: false, uniforms: U({ uRise: 0, uZ: 0, uBase: -5, uLane: 2, uRip: 0, uRad: 0, uSpan: 60, uScale: 1, uC: new THREE.Vector2(), uT: 0, uLit: 1, uFog: 0.03 }) }));
    this.city.frustumCulled = false;
    /* dust */
    const m = small ? 260 : 900, dg = new THREE.BufferGeometry(), s = new Float32Array(m * 3); for (let i = 0; i < m * 3; i++) s[i] = rnd(i, 9.17);
    dg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(m * 3), 3)); dg.setAttribute("iS", new THREE.BufferAttribute(s, 3));
    this.dust = new THREE.Points(dg, new THREE.ShaderMaterial({ vertexShader: dustVert, fragmentShader: dustFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: U({ uCam: new THREE.Vector3(), uT: 0, uPx: 40, uOn: 0 }) }));
    this.dust.frustumCulled = false; this.dust.renderOrder = 5;
    /* hall arches */
    const M = new THREE.Matrix4(), N = 25;
    for (const { geometry, name } of baked("arch")) { const im = new THREE.InstancedMesh(geometry, flat[name] ?? flat.dark, N); for (let i = 0; i < N; i++) im.setMatrixAt(i, M.makeScale(1.32, 1, 1).setPosition(0, 1.05, 15 - i * 3.9)); im.frustumCulled = false; this.arches.add(im); }
    /* gears */
    const tone = new THREE.MeshPhysicalMaterial({ color: "#8FB836", roughness: 0.55, metalness: 0.05, clearcoat: 0.3 }), set = { ...flat, dark: tone, shell: tone };
    for (const [x, y, z, k, d] of [[-8.6, -4.7, -4.5, 1.7, 1], [-0.4, 5.3, -5.5, 2.1, -1], [8.4, -5.4, -5, 2.3, 1], [11.8, 4.2, -7, 1.6, -1], [-13.5, 4.6, -7.5, 2.2, 1], [2.2, -7.6, -8, 1.8, -1]]) { const q = part("gear", set); q.position.set(x, y, z); q.scale.setScalar(k); q.userData = { w: d / k, p: x }; this.gears.add(q); }
    /* white arena: stepped terraces and a ring of columns */
    const white = new THREE.MeshPhysicalMaterial({ color: "#F1F1EA", roughness: 0.82, metalness: 0, side: THREE.DoubleSide }), prof: THREE.Vector2[] = [new THREE.Vector2(0.01, 0), new THREE.Vector2(7.2, 0)];
    for (let i = 0; i < 9; i++) prof.push(new THREE.Vector2(7.2 + i * 1.35, (i + 1) * 0.62), new THREE.Vector2(8.55 + i * 1.35, (i + 1) * 0.62));
    const terr = new THREE.Mesh(new THREE.LatheGeometry(prof.slice(1), 90, Math.PI * 0.44, Math.PI * 1.12).toNonIndexed(), white); terr.geometry.computeVertexNormals();
    const cols = 34, col = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.5, 11, 24).translate(0, 5.5, 0), white, cols), ringTop = new THREE.Mesh(new THREE.TorusGeometry(18.6, 0.55, 12, 140).rotateX(Math.PI / 2), white); ringTop.position.y = 16.6;
    const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 80).rotateX(-Math.PI / 2), white); floor.position.y = -0.01;
    for (let i = 0; i < cols; i++) { const t = Math.PI * (0.98 + (i / (cols - 1)) * 1.04); col.setMatrixAt(i, M.makeTranslation(Math.cos(t) * 18.6, 5.58, Math.sin(t) * 18.6)); }
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3, 0.5, 80), white); plinth.position.y = 0.25;
    this.arena.add(floor, terr, col, ringTop, plinth); this.arena.position.y = -5.6;
    /* robot arms */
    for (const [x, y, z, flip, rx, ry] of [[-6.1, -3.9, -0.6, 0, -4.3, 0.1], [6.1, -3.9, -0.6, 0, 4.4, -0.6], [8.6, -3.9, -4.6, 0, 5.4, 2.6]]) {
      const mount = new THREE.Group(), yaw = new THREE.Group(), lower = part("arm_lower"), upper = part("arm_upper"), hand = part("arm_hand");
      mount.position.set(x, y, z); mount.scale.setScalar(1.18); if (flip) mount.rotation.x = Math.PI;
      mount.add(part("arm_base"), yaw); yaw.add(lower); upper.position.y = 3; lower.add(upper); hand.position.y = 2.7; upper.add(hand); this.armRoot.add(mount);
      this.arms.push({ mount, yaw, lower, upper, hand, at: new THREE.Vector3(rx, ry, 2), rest: new THREE.Vector3(rx, ry, 2) });
    }
    [this.arches, this.gears, this.arena, this.armRoot].forEach((q) => q.traverse((o) => { o.castShadow = q !== this.arches; o.receiveShadow = q !== this.arches; }));
    this.root.add(this.city, this.dust, this.arches, this.gears, this.arena, this.armRoot);
  }

  /** Two-link inverse kinematics: turn the base toward the target, then solve the elbow. */
  private reach(a: Sets["arms"][number], goal: THREE.Vector3, k: number) {
    a.at.lerp(goal, k); const p = a.mount.worldToLocal(this.v.copy(a.at)), L1 = 3, L2 = 3.35, h = Math.hypot(p.x, p.z), c = clamp(Math.hypot(h, p.y), 0.8, L1 + L2 - 0.03);
    a.yaw.rotation.y = -Math.atan2(p.z, p.x);
    const base = Math.atan2(p.y, h) + Math.acos(clamp((L1 * L1 + c * c - L2 * L2) / (2 * L1 * c), -1, 1)), elbow = Math.acos(clamp((L1 * L1 + L2 * L2 - c * c) / (2 * L1 * L2), -1, 1));
    a.lower.rotation.z = base - Math.PI / 2; a.upper.rotation.z = elbow - Math.PI;
  }

  update(t: number, dt: number, eye: THREE.Vector3, h: number) {
    const c = world.city, s = world.set, u = this.city.material.uniforms;
    this.city.visible = c.on > 0.002;
    if (this.city.visible) { u.uRise.value = c.rise; u.uZ.value = c.z; u.uBase.value = c.base; u.uLane.value = c.lane; u.uRip.value = c.rip; u.uRad.value = c.rad; u.uScale.value = c.scale; u.uC.value.set(c.cx, c.cz); u.uT.value = t; u.uLit.value = c.lit; u.uFog.value = c.fog; }
    const d = this.dust.material.uniforms; this.dust.visible = s.dust > 0.01; d.uOn.value = s.dust; d.uT.value = t; d.uCam.value.copy(eye); d.uPx.value = h * 0.055;
    this.arches.visible = s.arch > 0; this.gears.visible = s.gears > 0; this.arena.visible = s.arena > 0; this.armRoot.visible = s.arms > 0;
    if (this.gears.visible) this.gears.children.forEach((g) => { g.rotation.z = (t * 0.22 + s.turn) * g.userData.w + g.userData.p; });
    if (this.arena.visible) { this.arena.rotation.y = s.turn * 0.035 - 0.1; this.arena.position.x = s.ax; }
    if (this.armRoot.visible) {
      this.armRoot.position.y = (1 - smooth(s.arms)) * -9; this.armRoot.updateWorldMatrix(true, true);
      this.arms.forEach((a, i) => this.reach(a, s.work > 0.02 ? this.targets[i] : a.rest, 1 - Math.exp(-9 * dt)));
    }
  }
}
