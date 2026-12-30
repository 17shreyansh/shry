import * as THREE from "three";

const vert = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
/** Only the brand's lime glows. White screens, paper and text stay crisp. */
const brightFrag = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.); vec3 c=texture2D(t,vUv+o*px).rgb; float k=smoothstep(.10,.42,c.g-c.b)*smoothstep(.25,.85,c.g); s+=min(c,vec3(1.4))*k; } gl_FragColor=vec4(s*.25,1.); }`;
const blurFrag = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 d;
void main(){ vec3 s=texture2D(t,vUv).rgb*.227; s+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316; s+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.0703; gl_FragColor=vec4(s,1.); }`;
const finalFrag = `precision highp float; varying vec2 vUv;
uniform sampler2D t,z,b1,b2,b3; uniform vec2 px; uniform float uBloom,uDash,uDof,uFocus,uCa,uGrain,uVig,uT,uHaze,uNear,uFar,uAsp; uniform vec3 uHazeC;
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float dist(vec2 u){ float d=texture2D(z,u).x; return d>.99999?1e4:(uNear*uFar)/(uFar-d*(uFar-uNear)); }
float coc(float d){ return d>9e3?uDof*.6:clamp(abs(d-uFocus)/max(d,.2)-.10,0.,1.)*uDof; }
vec3 pick(vec2 u){ if(uCa<.0001) return texture2D(t,u).rgb; vec2 o=(u-.5)*dot(u-.5,u-.5)*uCa; return vec3(texture2D(t,u+o).r,texture2D(t,u).g,texture2D(t,u-o).b); }
void main(){
  vec2 u=vUv; float n=hash(gl_FragCoord.xy+fract(uT)*61.), d=dist(u); vec3 c=pick(u);
  if(uDof>.01){                                   // lens blur, golden-angle disc
    float me=coc(d), w=1.; float r=.5;
    for(int i=0;i<22;i++){ r+=1./r; float a=float(i)*2.39996+n*.9; vec2 o=vec2(cos(a),sin(a))*r*1.9; vec2 v=u+o*px; float q=coc(dist(v)), e=length(o)/15.; float k=smoothstep(e-.12,e+.12,min(q,1.)*(dist(v)>d+.4?max(me,.0)/max(q,.001):1.)); c+=texture2D(t,v).rgb*k; w+=k; }
    c/=w;
  }
  if(uDash>.004){                                 // speed: everything streaks away from the centre
    vec2 v=(u-.5)*uDash; vec3 s=c; for(int i=1;i<9;i++) s+=texture2D(t,u-v*(float(i)+n-.5)/8.).rgb; c=mix(c,s/9.,smoothstep(.02,.2,length((u-.5)*vec2(uAsp,1.))));
  }
  if(uHaze>.001&&d<9e3) c=mix(c,uHazeC,uHaze*(1.-exp(-max(d-uFocus,0.)*.045)));
  vec3 g=texture2D(b1,u).rgb*.55+texture2D(b2,u).rgb*.75+texture2D(b3,u).rgb*.95; g*=uBloom;
  c=1.-(1.-min(c,1.))*(1.-min(g,1.));
  vec2 q=(u-.5)*vec2(min(uAsp,1.5),1.); c*=1.-uVig*smoothstep(.35,1.05,length(q));
  c+=(n-.5)*uGrain;
  gl_FragColor=vec4(c,1.);
}`;

export type Look = { bloom: number; dash: number; dof: number; focus: number; ca: number; grain: number; vig: number; haze: number; hazeC: THREE.Vector3; t: number };

/** The film lab: bloom, lens blur, speed blur, haze, fringing, grain and vignette in three small passes and one large one. */
export class Post {
  private rt: THREE.WebGLRenderTarget;
  private b: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget][];
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private scene = new THREE.Scene();
  private bright: THREE.ShaderMaterial; private blur: THREE.ShaderMaterial; private final: THREE.ShaderMaterial;

  constructor(private r: THREE.WebGLRenderer, samples: number) {
    this.rt = new THREE.WebGLRenderTarget(4, 4, { samples, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    // tone-map and encode here exactly as on screen, so every pass works on the finished picture
    (this.rt as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true; this.rt.texture.colorSpace = THREE.SRGBColorSpace;
    const mk = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.b = [[mk(), mk()], [mk(), mk()], [mk(), mk()]];
    const m = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
    this.bright = m(brightFrag, { t: { value: this.rt.texture }, px: { value: new THREE.Vector2() } });
    this.blur = m(blurFrag, { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.final = m(finalFrag, { t: { value: this.rt.texture }, z: { value: this.rt.depthTexture }, b1: { value: this.b[0][0].texture }, b2: { value: this.b[1][0].texture }, b3: { value: this.b[2][0].texture }, px: { value: new THREE.Vector2() }, uBloom: { value: 0 }, uDash: { value: 0 }, uDof: { value: 0 }, uFocus: { value: 10 }, uCa: { value: 0 }, uGrain: { value: 0 }, uVig: { value: 0 }, uT: { value: 0 }, uHaze: { value: 0 }, uHazeC: { value: new THREE.Vector3() }, uNear: { value: 0.1 }, uFar: { value: 100 }, uAsp: { value: 1 } });
    this.quad.frustumCulled = false; this.scene.add(this.quad);
  }
  setSize(w: number, h: number) {
    this.rt.setSize(w, h); this.bright.uniforms.px.value.set(1 / w, 1 / h); this.final.uniforms.px.value.set(1 / w, 1 / h); this.final.uniforms.uAsp.value = w / h;
    this.b.forEach((p, i) => p.forEach((t) => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2)))));
  }
  private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, k: Look) {
    const r = this.r, u = this.final.uniforms;
    r.setRenderTarget(this.rt); r.render(scene, cam);
    const shadows = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    if (k.bloom > 0.01) {
      this.pass(this.bright, this.b[0][0]);
      this.b.forEach(([a, c], i) => {
        if (i) { this.blur.uniforms.t.value = this.b[i - 1][0].texture; this.blur.uniforms.d.value.set(0.5 / a.width, 0.5 / a.height); this.pass(this.blur, a); }
        this.blur.uniforms.t.value = a.texture; this.blur.uniforms.d.value.set(1.4 / a.width, 0); this.pass(this.blur, c);
        this.blur.uniforms.t.value = c.texture; this.blur.uniforms.d.value.set(0, 1.4 / a.height); this.pass(this.blur, a);
      });
    }
    u.uBloom.value = k.bloom; u.uDash.value = k.dash; u.uDof.value = k.dof; u.uFocus.value = k.focus; u.uCa.value = k.ca; u.uGrain.value = k.grain; u.uVig.value = k.vig; u.uHaze.value = k.haze; u.uHazeC.value.copy(k.hazeC); u.uT.value = k.t; u.uNear.value = cam.near; u.uFar.value = cam.far;
    this.pass(this.final, null); r.shadowMap.autoUpdate = shadows;
  }
  dispose() { this.rt.dispose(); this.b.flat().forEach((t) => t.dispose()); }
}
