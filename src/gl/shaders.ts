export const CURVE = /* glsl */ `
uniform float uT; uniform vec2 uRes; uniform vec4 uWave; // y, amp, centre, width
float curveAt(float x){ return uWave.x + uWave.y*exp(-pow((x-uWave.z)/uWave.w,2.)) + .006*sin(x*6.+uT*.7) + .004*sin(x*11.-uT*.5); }
`;

/** Full-screen background: void above the horizon, light on it, blueprint paper below it. Writes sRGB directly. */
export const waveVert = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,1.,1.); }`;
export const waveFrag = /* glsl */ `
precision highp float; varying vec2 vUv; uniform float uGlow,uPlan; uniform vec2 uPtr;
${CURVE}
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  float asp=uRes.x/uRes.y, x=vUv.x, c=curveAt(x);
  float s=(curveAt(x+.002)-curveAt(x-.002))/(.004*asp);
  float d=(c-vUv.y)/sqrt(1.+s*s);                 // signed distance, positive below the light
  float crest=exp(-pow((x-uWave.z)/(uWave.w*.75),2.));
  vec3 voidC=vec3(.016,.022,.036), navy=vec3(.018,.028,.09);
  vec3 col=voidC;
  // light spilling upward
  float up=max(-d,0.);
  vec3 spill=vec3(.07,.12,.95)*exp(-up*7.5)*.42 + vec3(.16,.42,1.)*exp(-up*24.)*.62 + vec3(.72,1.,.62)*exp(-up*95.)*.55;
  // the band itself, from crest to depth
  float th=mix(.085,.2,crest), q=max(d,0.)/th;
  vec3 b=mix(vec3(.93,1.,.74),vec3(.74,.95,.42),smoothstep(0.,.12,q));
  b=mix(b,vec3(.30,.80,.86),smoothstep(.08,.34,q));
  b=mix(b,vec3(.20,.42,1.),smoothstep(.26,.62,q));
  b=mix(b,vec3(.08,.09,.52),smoothstep(.5,.95,q));
  b=mix(vec3(.17,.34,1.)*(.75+.25*exp(-q*3.)),b,.35+.65*crest);
  float under=smoothstep(-.0035,.0035,d), fade=1.-smoothstep(.55,1.25,q);
  vec3 below=navy;
  // blueprint paper: dot grid and survey lines, brighter near the pointer
  if(uPlan>.001){
    vec2 g=vec2(x*asp,vUv.y)*26.; vec2 f=abs(fract(g)-.5); float aa=26./uRes.y;
    float dots=smoothstep(.055+aa,.055,length(fract(g)-.5));
    vec2 g2=g/6.; float lines=smoothstep(aa*.22,0.,min(abs(fract(g2.x+.0833)-.5),abs(fract(g2.y+.0833)-.5)));
    float near=exp(-dot((vUv-uPtr)*vec2(asp,1.),(vUv-uPtr)*vec2(asp,1.))*9.);
    float side=smoothstep(.12,.5,abs(x-.5)*min(asp,1.6)*.8);
    below+=uPlan*(vec3(.35,.5,1.)*dots*(.10+.6*near+.22*side)+vec3(.2,.32,.9)*lines*(.07+.22*near));
  }
  below=mix(below,voidC,(1.-uPlan)*.9);
  col+=spill*uGlow*(1.-under);
  col=mix(col,mix(below,b*uGlow+below*(1.-uGlow),fade*uGlow),under);
  col+=(hash(gl_FragCoord.xy+fract(uT))-.5)/170.;  // dither, stops banding
  gl_FragColor=vec4(col,1.);
}`;

/** Blueprint lines and drawings: visible only under the light, and only until the scan turns them real. */
export const planVert = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
export const planFrag = (map: boolean) => /* glsl */ `
precision highp float; varying vec2 vUv; uniform sampler2D uMap; uniform float uScan,uOp,uDraw;
${CURVE}
void main(){
  vec2 s=gl_FragCoord.xy/uRes; float w=curveAt(s.x)-s.y; if(w<0.) discard;
  float real=s.y-uScan; if(real<0.) discard;
  ${map ? "vec4 t=texture2D(uMap,vUv); float a=t.a*smoothstep(0.,.12,uDraw*1.12-(1.-vUv.y)); vec3 c=t.rgb;" : "float a=.8; vec3 c=vec3(.72,.83,1.);"}
  float hot=exp(-w*14.)+exp(-real*22.)*step(.0,uScan);
  gl_FragColor=vec4(mix(c,vec3(.85,1.,.6),clamp(hot,0.,1.)),a*uOp*(.95+hot));
}`;

/** Curved screens in the work gallery. */
export const panelVert = /* glsl */ `
uniform float uBend,uV; varying vec2 vUv; varying float vN;
void main(){ vUv=uv; vec3 p=position; float a=p.x*uBend; p.x=sin(a)/max(uBend,1e-4); p.z+=(1.-cos(a))/max(uBend,1e-4);
  p.z+=sin(uv.y*3.1416)*uV*.35; vN=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
export const panelFrag = /* glsl */ `
precision highp float; uniform sampler2D uMap; uniform vec2 uSize; uniform float uR,uOn,uLit,uSheen; uniform vec3 uTint; varying vec2 vUv; varying float vN;
void main(){
  vec2 p=(vUv-.5)*uSize, q=abs(p)-uSize*.5+uR; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uR, aa=fwidth(d);
  float m=1.-smoothstep(-aa,aa,d); if(m*uOn<.004) discard;
  vec3 c=texture2D(uMap,vUv).rgb; c*=mix(.32,1.,uLit);
  c+=vec3(.6,.75,1.)*smoothstep(.16,0.,abs(vUv.x+vUv.y*.35-uSheen))*.10;
  c=mix(c,mix(vec3(.8,.9,1.),uTint,.35),smoothstep(-.05,-.005,d)*.55);
  gl_FragColor=vec4(c,m*uOn);
}`;
