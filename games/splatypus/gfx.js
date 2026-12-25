/* Splatypus graphics: the renderer, the living paint (a big picture of the ground that every splat is drawn into,
   which the ground, grass and trees all read), the shaders, the glow, and picture quality that adjusts itself. */
"use strict";
const cv = $("cv");
let R;
try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance", stencil: false }); } catch (e) { document.body.classList.add("no3d"); throw e; }
R.outputEncoding = THREE.LinearEncoding; R.toneMapping = THREE.NoToneMapping; R.autoClear = false; R.sortObjects = true;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const GL2 = R.capabilities.isWebGL2;
const HDR = GL2 && !!(R.getContext().getExtension("EXT_color_buffer_float") || R.getContext().getExtension("EXT_color_buffer_half_float"));
const LC = (h, k = 1) => { const c = new THREE.Color(h).convertSRGBToLinear(); return k === 1 ? c : c.multiplyScalar(k); };
const maxed = (h) => { const c = LC(h); return c.multiplyScalar(1 / Math.max(c.r, c.g, c.b)); }; // paint colours are stored at full strength

/* ---------- the paint box ---------- */
const PAINT = { pink: "#ff2f92", orange: "#ff7a1a", gold: "#ffc814", lime: "#76e11e", aqua: "#12d8d0", blue: "#2f86ff", violet: "#9a4dff", red: "#ff3b45" };
const PC = {}; for (const k in PAINT) PC[k] = maxed(PAINT[k]);
const RAINBOW = ["pink", "orange", "gold", "lime", "aqua", "blue", "violet"];

/* ---------- a tiling noise picture that all the shaders share ---------- */
const NOISE = (() => {
  const n = 256, d = new Uint8Array(n * n * 4), r = seeded(77);
  const oct = (per) => { const g = new Float32Array(per * per); for (let i = 0; i < g.length; i++) g[i] = r(); return (x, y) => { const fx = (x / n) * per, fy = (y / n) * per, x0 = Math.floor(fx), y0 = Math.floor(fy); let tx = fx - x0, ty = fy - y0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); const at = (a, b) => g[(b % per) * per + (a % per)]; return lerp(lerp(at(x0, y0), at(x0 + 1, y0), tx), lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), tx), ty); }; };
  for (let c = 0; c < 4; c++) {
    const L = [oct(8), oct(16), oct(32), oct(64), oct(128)], w = [0.42, 0.27, 0.16, 0.1, 0.05];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; for (let k = 0; k < 5; k++) v += L[k](x, y) * w[k]; d[(y * n + x) * 4 + c] = clamp((v - 0.5) * 1.75 + 0.5) * 255; }
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();

/* ---------- 16 splat shapes: red = where the paint is, green = how thick ---------- */
const SPLATS = (() => {
  const C = 128, n = 512, d = new Uint8Array(n * n * 4), r = seeded(4242);
  for (let k = 0; k < 16; k++) {
    const B = [], streak = k >= 12, main = streak ? 15 : 21 + r() * 5; B.push([64, streak ? 38 : 64, main]);
    const lobes = streak ? 5 : 8 + Math.floor(r() * 6), off = r() * TAU;
    for (let i = 0; i < lobes; i++) {
      const a = streak ? Math.PI / 2 + (r() - 0.5) * 0.55 : off + (i / lobes) * TAU + (r() - 0.5) * 0.5, far = streak ? 24 + r() * 50 : 21 + r() * r() * 33, y0 = streak ? 38 : 64;
      const s = streak ? 5 + r() * 4 : 4 + r() * 6; for (let j = 1; j <= 3; j++) B.push([64 + Math.cos(a) * far * (j / 3), y0 + Math.sin(a) * far * (j / 3), s * (j === 3 ? 0.95 : 0.62)]);
      if (r() < 0.5) { const f = Math.min(57, far + 8 + r() * 9); B.push([64 + Math.cos(a) * f, Math.min(121, y0 + Math.sin(a) * f), 1.6 + r() * 2.4]); }
    }
    const ox = (k % 4) * C, oy = (k >> 2) * C;
    for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) {
      let f = 0; for (const b of B) { const dx = x - b[0], dy = y - b[1]; f += (b[2] * b[2]) / (dx * dx + dy * dy + 1); }
      const e = Math.min(x, y, C - 1 - x, C - 1 - y) / 3, i = ((oy + y) * n + ox + x) * 4;
      d[i] = clamp((f - 0.88) * 3.2) * clamp(e) * 255; d[i + 1] = clamp((f - 0.95) * 0.42) * 255; d[i + 2] = 0; d[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();

/* ---------- values every shader shares ---------- */
const U = {
  uT: { value: 0 }, tN: { value: NOISE }, tPaint: { value: null }, tLife: { value: null }, tSplat: { value: SPLATS },
  uArea: { value: new THREE.Vector4(-60, -60, 1 / 120, 1 / 2048) }, uWrap: { value: 0 },
  uSun: { value: V(0.45, 0.72, 0.35).normalize() }, uSunC: { value: LC("#fff0d0", 2.6) }, uSky: { value: LC("#9ec8ff", 0.9) }, uGnd: { value: LC("#8a5a6a", 0.5) },
  uFogC: { value: LC("#c9b6e8") }, uFogS: { value: LC("#ffe0b8", 1.3) }, uFog: { value: new THREE.Vector2(0.011, 0) },
  uDrabC: { value: LC("#8d86b8") }, uDrabK: { value: 1 }, uPl: { value: V() }, uClouds: { value: 0.35 }, uSkyLife: { value: 0 },
};

/* ---------- shader pieces ---------- */
const GL_COMMON = `
uniform float uT; uniform sampler2D tN,tPaint,tLife; uniform vec4 uArea; uniform float uWrap;
uniform vec3 uSun,uSunC,uSky,uGnd,uFogC,uFogS,uDrabC,uPl; uniform vec2 uFog; uniform float uDrabK,uClouds;
vec2 areaUV(vec2 xz){ vec2 u=(xz-uArea.xy)*uArea.z; return uWrap>.5?fract(u):u; }
float inArea(vec2 u){ vec2 e=step(vec2(0.),u)*step(u,vec2(1.)); return e.x*e.y; }`;
const GL_LIT = `
vec3 lit(vec3 alb,vec3 N,vec3 Vd,float gloss,float sh,float ao){
  float d=dot(N,uSun), df=clamp(d*.92+.08,0.,1.);
  vec3 amb=mix(uGnd,uSky,N.y*.5+.5)*ao;
  vec3 c=alb*(amb+uSunC*df*sh);
  vec3 H=normalize(uSun+Vd); float nh=max(dot(N,H),0.), f=pow(1.-max(dot(N,Vd),0.),4.);
  c+=uSunC*sh*step(0.,d)*gloss*(pow(nh,mix(18.,220.,gloss))*1.1+pow(nh,14.)*.05);
  c+=mix(uGnd,uSky,clamp(reflect(-Vd,N).y*.8+.4,0.,1.))*(f*.75+.05)*gloss*ao;
  return c; }
vec3 fogit(vec3 c,vec3 wp){
  vec3 d=wp-cameraPosition; float L=length(d); d/=L; float f=1.-exp(-pow(L*uFog.x,1.6)); f=max(f,clamp((uFog.y-wp.y)*.12,0.,1.)*smoothstep(4.,40.,L));
  float s=pow(max(dot(d,uSun),0.),6.); return mix(c,mix(uFogC,uFogS,s),clamp(f,0.,1.)); }`;
const GL_PAINT = `
vec4 paintAt(vec3 wp,vec3 N,out vec3 pn,float lift){
  vec2 w=texture2D(tN,wp.xz*.33).xy-.5, w2=texture2D(tN,wp.xz*1.3).zw-.5;
  vec2 uv=areaUV(wp.xz+w*.42+w2*.035+N.xz*.3); pn=N;
  if(inArea(uv)<.5) return vec4(0.);
  float e=uArea.w*1.3, e2=uArea.w*.7; vec4 p=(texture2D(tPaint,uv+vec2(e2,e2))+texture2D(tPaint,uv+vec2(-e2,e2))+texture2D(tPaint,uv+vec2(e2,-e2))+texture2D(tPaint,uv-vec2(e2,e2)))*.25; float cov=max(p.r,max(p.g,p.b)); float a=smoothstep(.4,.52,cov-lift)*smoothstep(.03,.17,p.a+(texture2D(tN,wp.xz*.21).z-.5)*.36);
  if(a<=.003) return vec4(0.); float hx=texture2D(tPaint,uv+vec2(e,0.)).a-texture2D(tPaint,uv-vec2(e,0.)).a, hz=texture2D(tPaint,uv+vec2(0.,e)).a-texture2D(tPaint,uv-vec2(0.,e)).a;
  vec2 lump=(texture2D(tN,wp.xz*.55+uT*.004).xy-.5)*.55+(texture2D(tN,wp.xz*2.1).yz-.5)*.16;
  pn=normalize(N+vec3(-hx*1.5-lump.x,0.,-hz*1.5-lump.y));
  return vec4(p.rgb/max(cov,.001),a); }`;
const GL_SHADOW = `
float sunShadow(){
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  vec3 c=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w; c.z+=directionalLightShadows[0].shadowBias;
  vec2 q=abs(c.xy-.5); if(max(q.x,q.y)>.495||c.z>1.) return 1.;
  vec2 t=1.25/directionalLightShadows[0].shadowMapSize; float s=texture2DCompare(directionalShadowMap[0],c.xy,c.z);
  s+=texture2DCompare(directionalShadowMap[0],c.xy+vec2(t.x,t.y*.4),c.z)+texture2DCompare(directionalShadowMap[0],c.xy+vec2(-t.x*.4,t.y),c.z)+texture2DCompare(directionalShadowMap[0],c.xy+vec2(-t.x,-t.y*.4),c.z)+texture2DCompare(directionalShadowMap[0],c.xy+vec2(t.x*.4,-t.y),c.z);
  return mix(s*.2,1.,smoothstep(.42,.495,max(q.x,q.y)));
#else
  return 1.;
#endif
}`;

const VS = `
#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 mat; varying vec3 vC,vN,vW,vL; varying vec4 vM;
${GL_COMMON}
#ifdef CRIT
attribute vec4 iA,iB; varying vec4 vA,vB;
#endif
#ifdef GRASS
attribute vec4 iP; attribute vec3 iG; varying float vH; varying vec3 vPc;
#endif
void main(){
  vec3 p=position,n=normal; vL=position; vM=mat; vC=color;
  mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
  M=modelMatrix*instanceMatrix;
  #endif
  #ifdef GRASS
  vec2 uv=areaUV(iP.xz); float lf=texture2D(tLife,uv).r; vec4 pt=texture2D(tPaint,uv); float cov=max(pt.r,max(pt.g,pt.b));
  float gw=mix(1.,smoothstep(iG.z,iG.z+.3,lf),uDrabK); float over=1.+.35*sin(gw*3.14159); vH=p.y; vPc=cov>.4?pt.rgb/cov:vec3(0.);
  float s=iP.w*mix(iG.x,over,gw)*smoothstep(uFog.x>0.?74.:200.,50.,distance(iP.xz,cameraPosition.xz)); float cs=cos(iG.y),sn=sin(iG.y);
  p.xz=mat2(cs,sn,-sn,cs)*p.xz; n.xz=mat2(cs,sn,-sn,cs)*n.xz; vec4 wp=vec4(iP.xyz+p*s,1.); vec3 wn=normalize(mix(n,vec3(0.,1.,0.),.85));
  float wv=(texture2D(tN,iP.xz*.018+vec2(uT*.045,uT*.02)).x-.5)*1.5; vec2 aw=wp.xz-uPl.xz; float near=smoothstep(1.5,.2,length(aw))*step(abs(iP.y-uPl.y),1.6);
  wp.xz+=(vec2(wv,wv*.6)+sin(uT*2.3+iP.x*2.+iP.z)*.05+normalize(aw+.001)*near*.75)*vH*vH*s*1.1; wp.y-=near*vH*s*.35; vM.x=gw;
  #else
  vec4 wp=M*vec4(p,1.); vec3 sc=vec3(dot(M[0].xyz,M[0].xyz),dot(M[1].xyz,M[1].xyz),dot(M[2].xyz,M[2].xyz)); vec3 wn=normalize(mat3(M)*(n/sc));
  if(mat.x>0.){ float q=uT*1.5+wp.x*.35+wp.z*.27; wp.x+=(sin(q)+sin(q*2.3+1.)*.35)*mat.x; wp.z+=cos(q*.8)*mat.x*.7; wp.y+=sin(q*1.7)*mat.x*.25; }
  #endif
  #ifdef CRIT
  vA=iA; vB=iB; if(mat.y>.2&&mat.y<.5&&iB.y>.5) wp.xyz=M[3].xyz;
  #endif
  vN=wn; vW=wp.xyz;
  vec4 worldPosition=wp; vec3 transformedNormal=mat3(viewMatrix)*wn;
  #include <shadowmap_vertex>
  gl_Position=projectionMatrix*viewMatrix*wp;
}`;

const FS = `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
varying vec3 vC,vN,vW,vL; varying vec4 vM;
${GL_COMMON}${GL_LIT}${GL_SHADOW}
#ifdef PAINTED
${GL_PAINT}
#endif
#ifdef CRIT
varying vec4 vA,vB;
#endif
#ifdef GRASS
varying float vH; varying vec3 vPc;
#endif
uniform float uAlpha; uniform vec3 uTint;
#ifdef LETTER
uniform vec4 uInk,uS[5]; uniform vec3 uInkC,uSC[5];
float hs(float n){ return fract(sin(n*127.1+uInk.w*31.7)*43758.5453); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
// how far this spot is from the edge of the paint running down the letter
float ink(vec2 p){ float d=uInk.x+sin(p.x*5.+uInk.w*3.)*.05-p.y, K=4.6, c=floor(p.x*K);
  for(float i=-1.;i<2.;i++){ float q=c+i, h=hs(q), l=(.1+h*h*.95)*uInk.y*(1.+.1*sin(uT*.8+q*2.)), r=(.2+hs(q+9.)*.16)/K, x=(q+.5+(hs(q+4.)-.5)*.3)/K; vec2 v=vec2(p.x-x,min(p.y-(uInk.x-l),0.)); d=smin(d,length(v)-r*(p.y<uInk.x-l+r*1.5?1.12:1.),.055); }
  return d; }
float blot(vec2 p,vec4 s){ vec2 v=p-s.xy; float a=atan(v.y,v.x); return length(v)-s.z*(1.+.16*sin(a*5.+s.w)+.1*sin(a*8.+s.w*2.3)); }
#endif
void main(){
  vec3 N=normalize(vN); 
  #ifndef GRASS
  if(!gl_FrontFacing&&vM.x<=0.) N=-N;
  #endif
  vec3 Vd=normalize(cameraPosition-vW), alb=vC*uTint; float gloss=vM.z, sh=sunShadow(), ao=1.; vec3 add=vec3(0.);
  #ifndef VIEW
  float cl=smoothstep(.36,.66,texture2D(tN,vW.xz*.006+vec2(uT*.004,uT*.0022)).x); sh*=1.-uClouds*cl;
  #endif
  #ifdef GRASS
    float g=vM.x; vec3 dry=vec3(dot(alb,vec3(.3,.55,.15)))*uDrabC*1.15; alb=mix(dry,alb,g); if(dot(vPc,vPc)>.1) alb=mix(alb,vPc*.9,.55*smoothstep(.1,.9,vH)*g);
    alb*=.62+.5*vH; ao=.7+.3*vH; add=alb*uSunC*(.12+pow(max(dot(-Vd,uSun),0.),3.)*.4)*sh*vH;
  #endif
  #ifdef LIVING
    vec2 lu=areaUV(vW.xz+N.xz*.6); float lf=inArea(lu)*texture2D(tLife,lu).r, nz=texture2D(tN,vW.xz*.09+vW.y*.05).z;
    vec3 tri=vec3(texture2D(tN,vW.zy*.11).x,texture2D(tN,vW.xz*.11).x,texture2D(tN,vW.xy*.11).x), an=abs(N); an/=an.x+an.y+an.z; float dt=dot(tri,an);
    alb*=.72+.56*dt;
    float al=mix(1.,smoothstep(.16,.5,lf*(.72+nz*.62)),uDrabK); vec3 dr=(vec3(dot(alb,vec3(.3,.55,.15)))*.9+.02)*uDrabC; alb=mix(dr,alb*(1.+.12*al),al);
    float edge=smoothstep(.02,.2,al)*smoothstep(.98,.5,al)*uDrabK; add+=vC*edge*.22;
  #endif
  #ifdef PAINTED
    float up=smoothstep(.5,.72,N.y), wall=(1.-up)*step(.25,N.y+1.), lift=wall*clamp(vM.w*.85+(texture2D(tN,vW.xz*.7+N.zx*2.).x-.5)*1.1,0.,9.); vec3 pn; vec4 pt=vec4(0.);
    if(vM.w<900.&&lift<.6&&N.y>-.4) pt=paintAt(vW,N,pn,lift);
    if(pt.a>0.){ alb=mix(alb,(pt.rgb*.74+.012),pt.a); N=normalize(mix(N,pn,pt.a)); gloss=mix(gloss,.9,pt.a); add*=1.-pt.a; vec3 rf=reflect(-Vd,N); float cg=texture2D(tN,rf.xz*.22+.3).x; add+=(uSky*.9+uSunC*.12)*smoothstep(.5,.72,cg)*(.1+.5*pow(1.-max(dot(N,Vd),0.),2.5))*pt.a*(.5+.5*sh)+pt.rgb*.05*pt.a; }
  #endif
  #ifdef LETTER
    vec2 lp=vL.xy; float fr=smoothstep(-.35,.1,vL.z+N.y); float id=ink(lp), e2=.014; vec3 pc=uInkC; vec2 gr=vec2(ink(lp+vec2(e2,0.))-id,ink(lp+vec2(0.,e2))-id)/e2;
    for(int i=0;i<5;i++){ if(uS[i].z>.001){ float b=blot(lp,uS[i]); if(b<.0||b<id){ gr=vec2(blot(lp+vec2(e2,0.),uS[i])-b,blot(lp+vec2(0.,e2),uS[i])-b)/e2; if(b<0.) pc=uSC[i]; id=b; } } }
    float ia=smoothstep(.008,-.008,id); alb=mix(alb,pc*.86,ia); gloss=mix(gloss,.95,ia); N=normalize(N+vec3(gr*smoothstep(-.085,-.0,id)*ia*1.5,0.)); ao*=1.-.35*smoothstep(.07,.0,id)*(1.-ia); add+=pc*.1*ia+vec3(1.,.95,.86)*.24*(1.-ia)*(.65+.35*N.y);
  #endif
  #ifdef CRIT
    // critters: grey gloop on the outside, real colours underneath, and your paint in between
    float cln=vB.y, hl=clamp(vL.y*.9+.5,0.,1.), nn=texture2D(tN,vL.xy*.7+vB.z).x*.5+texture2D(tN,vL.zy*.7+vB.z*1.7).y*.5;
    float eye=step(.5,vM.y)*(1.-step(1.5,vM.y)); vec3 goo=mix(vec3(.05,.035,.085),vec3(dot(alb,vec3(.33)))*vec3(.42,.36,.6)+.012,smoothstep(.34,.62,nn+.12*(1.-hl)));
    float pa=vA.a>.001?smoothstep(1.02-vA.a,1.1-vA.a,nn*.85+.16):0.; vec3 dirty=mix(goo,vA.rgb*.9,pa);
    vec3 el=vec3(1.,.72,.1)*vB.w; dirty+=el*.12;
    float gl=mix(.75,gloss,cln); alb=mix(eye>.5?vec3(.9,1.,.2):dirty,alb,cln); gloss=gl; if(eye>.5) add+=vec3(.95,1.,.16)*(1.7+sin(uT*7.+vB.z*9.)*.35)*(1.-cln);
    float rim=pow(1.-max(dot(N,Vd),0.),3.); add+=(mix(vec3(.34,.24,.7),uSky,cln)*.55+el*1.6)*rim;
  #endif
  if(vM.y>1.5) add+=vC*(vM.y-1.)*1.5;
  vec3 c=lit(alb,N,Vd,gloss,sh,ao)+add;
  #ifdef CRIT
    c=mix(c,vec3(2.6),vB.x);
  #endif
  #ifndef VIEW
  c=fogit(c,vW);
  #endif
  gl_FragColor=vec4(c,uAlpha);
}`;

function mkMat(defs, o = {}) {
  const u = Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), U, { uAlpha: { value: o.alpha === undefined ? 1 : o.alpha }, uTint: { value: new THREE.Color(1, 1, 1) } });
  const D = {}; defs.forEach((d) => (D[d] = 1));
  return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: u, defines: D, lights: true, vertexColors: true, side: o.side || THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite !== false });
}
const MAT = {
  world: mkMat(["LIVING", "PAINTED"]), prop: mkMat(["LIVING"], { side: THREE.DoubleSide }), leaf: mkMat(["LIVING"], { side: THREE.DoubleSide }),
  crit: mkMat(["CRIT"]), plain: mkMat([]), view: mkMat(["VIEW"]), grass: mkMat(["GRASS"], { side: THREE.DoubleSide }),
};

/* ---------- painting the ground ---------- */
const PNT = (() => {
  const MAXN = 160, size = GL2 && !TOUCH ? 2048 : 1024, o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false, stencilBuffer: false };
  const rt = new THREE.WebGLRenderTarget(size, size, o), life = new THREE.WebGLRenderTarget(256, 256, o);
  U.tPaint.value = rt.texture; U.tLife.value = life.texture; U.uArea.value.w = 1 / size;
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const aP = new THREE.InstancedBufferAttribute(new Float32Array(MAXN * 4), 4), aC = new THREE.InstancedBufferAttribute(new Float32Array(MAXN * 4), 4); g.setAttribute("iP", aP); g.setAttribute("iC", aC);
  const vs = (k) => `attribute vec4 iP,iC; uniform vec4 uArea; varying vec2 v; varying vec4 vI; void main(){ v=position.xy; vI=iC; float c=cos(iP.w),s=sin(iP.w); vec2 q=mat2(c,s,-s,c)*position.xy*iP.z*${k}; vec2 u=(iP.xy+q-uArea.xy)*uArea.z*2.-1.; gl_Position=vec4(u,0.,1.); }`;
  const mk = (k, fs, blend) => new THREE.ShaderMaterial(Object.assign({ vertexShader: vs(k), fragmentShader: "varying vec2 v; varying vec4 vI; uniform sampler2D tSplat;" + fs, uniforms: U, depthTest: false, depthWrite: false }, blend));
  const mP = mk("1.", `void main(){ float k=floor(vI.a+.5); vec2 cell=vec2(mod(k,4.),floor(k/4.)); vec4 s=texture2D(tSplat,(cell+clamp(v*.5+.5,.01,.99))*.25); if(s.r<.5) discard; gl_FragColor=vec4(vI.rgb,dot(vI.rgb,vec3(1.))<.01?0.:.4+.6*s.g); }`, { blending: THREE.NoBlending });
  const mL = mk("2.5", `void main(){ float d=length(v); if(d>1.) discard; float a=(1.-d*d); a*=a; bool wipe=dot(vI.rgb,vec3(1.))<.01; gl_FragColor=wipe?vec4(0.,0.,0.,a*.8):vec4(vec3(a*.85),0.); }`, { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const mesh = new THREE.Mesh(g, mP); mesh.frustumCulled = false; const sc = new THREE.Scene(), cam = new THREE.Camera(); sc.add(mesh);
  let q = [];
  /* paint slowly soaks in and leaves the living ground behind. A thin strip is done each frame, so it costs almost nothing. */
  const dry = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { y: { value: 0 }, k: { value: 1 / 255 } }, vertexShader: "uniform float y; void main(){ gl_Position=vec4(position.x,y+position.y/24.,0.,1.); }", fragmentShader: "uniform float k; void main(){ gl_FragColor=vec4(0.,0.,0.,k); }", depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.ReverseSubtractEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor })), sc2 = new THREE.Scene(); dry.frustumCulled = false; sc2.add(dry); let row = 0;
  const P = {
    n: 0, grid: 0, cells: null, mask: null, total: 1, count: [0, 0, 0], cell: 0.75,
    /* start a fresh arena: x0,z0 = corner, side in metres, walk(x,z) says which spots count */
    reset(x0, z0, side, walk) {
      U.uArea.value.set(x0, z0, 1 / side, 1 / size); q = []; R.setClearColor(0, 0); for (const t of [rt, life]) { R.setRenderTarget(t); R.clear(true, false, false); } R.setRenderTarget(null);
      const n = (this.grid = Math.ceil(side / this.cell)); this.cells = new Uint8Array(n * n); this.mask = new Uint8Array(n * n); this.x0 = x0; this.z0 = z0; this.side = side; this.total = 0; this.count = [0, 0, 0];
      if (walk) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (walk(x0 + (i + 0.5) * this.cell, z0 + (j + 0.5) * this.cell)) { this.mask[j * n + i] = 1; this.total++; }
      this.total = Math.max(1, this.total);
    },
    /* one splat. col = a PC colour, or null to wash colour away. team 1 or 2 counts for the score. Returns fresh cells won. */
    add(x, z, r, col, team = 1, rot = Math.random() * TAU, streak = false) {
      const wr = U.uWrap.value > 0.5, sd = this.side; if (wr) { x = this.x0 + ((((x - this.x0) % sd) + sd) % sd); z = this.z0 + ((((z - this.z0) % sd) + sd) % sd); }
      const cellN = streak ? 12 + Math.floor(Math.random() * 4) : Math.floor(Math.random() * 12), put = (X, Z) => q.push(X, Z, r * 1.55, rot, col ? col.r : 0, col ? col.g : 0, col ? col.b : 0, cellN);
      put(x, z); if (wr) { const m = r * 2.6; if (x - this.x0 < m) put(x + sd, z); else if (x - this.x0 > sd - m) put(x - sd, z); if (z - this.z0 < m) put(x, z + sd); else if (z - this.z0 > sd - m) put(x, z - sd); }
      const c = this.cell, n = this.grid, t = col ? team : 0; let won = 0; const i0 = Math.max(0, Math.floor((x - r - this.x0) / c)), i1 = Math.min(n - 1, Math.floor((x + r - this.x0) / c)), j0 = Math.max(0, Math.floor((z - r - this.z0) / c)), j1 = Math.min(n - 1, Math.floor((z + r - this.z0) / c));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const dx = this.x0 + (i + 0.5) * c - x, dz = this.z0 + (j + 0.5) * c - z; if (dx * dx + dz * dz > r * r) continue;
        const k = j * n + i, was = this.cells[k]; if (was === t) continue; this.cells[k] = t; if (this.mask[k]) { this.count[was]--; this.count[t]++; won++; }
      }
      return won;
    },
    at(x, z) { const c = this.cell; if (U.uWrap.value > 0.5) { const s = this.side; x = this.x0 + ((((x - this.x0) % s) + s) % s); z = this.z0 + ((((z - this.z0) % s) + s) % s); } const i = Math.floor((x - this.x0) / c), j = Math.floor((z - this.z0) / c); return i < 0 || j < 0 || i >= this.grid || j >= this.grid ? 0 : this.cells[j * this.grid + i]; },
    share(t = 1) { return this.count[t] / this.total; },
    soak: true,
    flush() {
      if (this.soak) { row = (row + 1) % 24; dry.material.uniforms.y.value = (row + 0.5) / 12 - 1; const ac = R.autoClear; R.autoClear = false; R.setRenderTarget(rt); R.render(sc2, cam); R.setRenderTarget(null); R.autoClear = ac; }
      if (!q.length) return; const n = Math.min(MAXN, q.length / 8); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { aP.array[i * 4 + k] = q[i * 8 + k]; aC.array[i * 4 + k] = q[i * 8 + 4 + k]; } q.splice(0, n * 8);
      aP.needsUpdate = aC.needsUpdate = true; g.instanceCount = n; mesh.material = mP; R.setRenderTarget(rt); R.render(sc, cam); mesh.material = mL; R.setRenderTarget(life); R.render(sc, cam); R.setRenderTarget(null);
    },
    get waiting() { return q.length / 8; },
  };
  return P;
})();

/* ---------- finishing touches: glow, colour, speed blur, gloop on your goggles ---------- */
const POST = (() => {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quad = new THREE.Mesh(g); quad.frustumCulled = false; sc.add(quad);
  const vs = "varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }";
  const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: "varying vec2 v; uniform sampler2D t; uniform vec2 px;\n" + fs, uniforms: Object.assign({ t: { value: null }, px: { value: new THREE.Vector2() } }, u), depthTest: false, depthWrite: false });
  const down = mk(`uniform float first; void main(){ vec3 c=(texture2D(t,v+px*vec2(-.9,-.9)).rgb+texture2D(t,v+px*vec2(.9,-.9)).rgb+texture2D(t,v+px*vec2(-.9,.9)).rgb+texture2D(t,v+px*vec2(.9,.9)).rgb)*.25; c=clamp(c,0.,20.); if(first>.5){ float b=max(c.r,max(c.g,c.b)); c*=smoothstep(1.15,2.6,b); } gl_FragColor=vec4(c,1.); }`, { first: { value: 0 } });
  const up = mk(`uniform sampler2D t2; uniform float w; void main(){ vec3 c=texture2D(t,v).rgb*2.; c+=texture2D(t,v+px*vec2(1.2,0.)).rgb+texture2D(t,v-px*vec2(1.2,0.)).rgb+texture2D(t,v+px*vec2(0.,1.2)).rgb+texture2D(t,v-px*vec2(0.,1.2)).rgb; gl_FragColor=vec4(texture2D(t2,v).rgb+c/6.*w,1.); }`, { t2: { value: null }, w: { value: 1 } });
  const comp = mk(`uniform sampler2D tb,tN; uniform float glow,warp,time,vig,fade,hurt,slow,asp,exposure,sat; uniform vec3 hurtC;
    vec3 aces(vec3 c){ float m=max(c.r,max(c.g,max(c.b,.0001))), t=1.-exp(-m*1.7); t=mix(t,t*t*(3.-2.*t),.35); c=c/m*t; return mix(c,vec3(t),smoothstep(1.1,5.,m)*.75); }
    void main(){ vec2 d=v-.5; float r2=dot(d,d); vec2 uv=v; vec3 c;
      // gloop creeping in from the edges when you're hurt
      float gm=0.; vec3 gn=vec3(0.); if(hurt>.002){ vec2 p=d*vec2(asp,1.); float an=atan(p.y,p.x); float n=texture2D(tN,vec2(an*.32,.13+time*.004)).x*.5+texture2D(tN,p*.5+vec2(0.,time*.015)).y*.5; float e=length(d*vec2(1.12,1.2))+(n-.5)*.5; float th=.86-hurt*.42; gm=smoothstep(th,th+.05,e); uv+=(texture2D(tN,p*.9).xy-.5)*.05*smoothstep(th-.05,th+.05,e); gn.x=smoothstep(th+.05,th+.2,e); gn.y=smoothstep(.55,.72,texture2D(tN,p*1.1+time*.01).z); }
      if(warp>.004){ c=vec3(0.); for(int i=0;i<6;i++){ float s=1.-warp*.1*(float(i)/5.)*smoothstep(.02,.4,r2); c+=texture2D(t,.5+(uv-.5)*s).rgb; } c/=6.; } else c=texture2D(t,uv).rgb;
      c=clamp(c,0.,30.)+texture2D(tb,uv).rgb*glow; c*=1.-vig*smoothstep(.12,.62,r2);
      c=mix(c,hurtC*(.35+gn.y*1.5)*(1.-gn.x*.5),gm*.94);
      c=aces(c*exposure); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,sat); c=mix(c,vec3(l)*vec3(.72,.8,1.25)+c*.25,slow*.5);
      c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.22); c+=(fract(sin(dot(v*777.+time,vec2(12.9898,78.233)))*43758.5)-.5)/200.;
      gl_FragColor=vec4(c*fade,1.); }`, { tb: { value: null }, tN: { value: NOISE }, glow: { value: 0.75 }, warp: { value: 0 }, time: { value: 0 }, vig: { value: 0.5 }, fade: { value: 1 }, hurt: { value: 0 }, slow: { value: 0 }, asp: { value: 1.7 }, exposure: { value: 0.82 }, sat: { value: 1.14 }, hurtC: { value: new THREE.Color(0.16, 0.07, 0.3) } });
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat); black.needsUpdate = true;
  let main, chain = [], ups = [], W = 0, H = 0, wantAA = true, hadAA = null; const sv = new THREE.Vector2();
  const type = HDR ? THREE.HalfFloatType : THREE.UnsignedByteType, opt = { format: THREE.RGBAFormat, type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: false };
  function size() {
    const s = R.getDrawingBufferSize(sv); if (s.x === W && s.y === H && main && hadAA === wantAA) return; W = s.x; H = s.y; hadAA = wantAA;
    if (main) main.dispose(); [...chain, ...ups].forEach((c) => c.dispose()); chain = []; ups = [];
    main = GL2 && wantAA ? new THREE.WebGLMultisampleRenderTarget(W, H, opt) : new THREE.WebGLRenderTarget(W, H, opt);
    let w = W, h = H; const o = Object.assign({ depthBuffer: false }, opt); for (let i = 0; i < 5; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); chain.push(new THREE.WebGLRenderTarget(w, h, o)); if (i < 4) ups.push(new THREE.WebGLRenderTarget(w, h, o)); }
  }
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(sc, cam); };
  return {
    u: comp.uniforms, bloom: true, set aa(v) { wantAA = v; },
    render(scene, camera, vScene, vCam) {
      size(); R.setRenderTarget(main); R.setClearColor(0, 1); R.clear(); R.render(scene, camera);
      if (vScene) { R.clearDepth(); R.render(vScene, vCam); }
      comp.uniforms.t.value = main.texture; comp.uniforms.asp.value = W / H;
      if (this.bloom) {
        let src = main, w = W, h = H; chain.forEach((c, i) => { down.uniforms.t.value = src.texture; down.uniforms.first.value = i ? 0 : 1; down.uniforms.px.value.set(1 / w, 1 / h); pass(down, c); src = c; w = c.width; h = c.height; });
        let cur = chain[4]; for (let i = 3; i >= 0; i--) { up.uniforms.t.value = cur.texture; up.uniforms.t2.value = chain[i].texture; up.uniforms.px.value.set(1 / cur.width, 1 / cur.height); up.uniforms.w.value = 0.9; pass(up, ups[i]); cur = ups[i]; }
        comp.uniforms.tb.value = cur.texture;
      } else comp.uniforms.tb.value = black;
      R.setRenderTarget(null); pass(comp, null);
    },
  };
})();

/* ---------- the sun and its shadows ---------- */
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(78, 16 / 9, 0.08, 420);
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.11; scene.add(sun, sun.target);
const viewScene = new THREE.Scene(), viewCam = new THREE.PerspectiveCamera(56, 16 / 9, 0.02, 20);
function aimSun(p, span = 34) {
  const c = sun.shadow.camera; if (c.right !== span) { c.left = c.bottom = -span; c.right = c.top = span; c.updateProjectionMatrix(); }
  const st = (span * 2) / sun.shadow.mapSize.x * 8, x = Math.round(p.x / st) * st, z = Math.round(p.z / st) * st, y = Math.round(p.y / 4) * 4; // move in small steps so shadow edges don't shimmer
  sun.target.position.set(x, y, z); sun.position.copy(U.uSun.value).multiplyScalar(80).add(sun.target.position); sun.target.updateMatrixWorld();
}

/* ---------- picture quality: starts with a guess, then steps down until the game runs smoothly ---------- */
const QL = [
  { pr: 0.62, aa: false, bloom: false, sh: 0, grass: 0.22, fx: 0.4 },
  { pr: 0.8, aa: false, bloom: false, sh: 1024, grass: 0.4, fx: 0.6 },
  { pr: 1, aa: false, bloom: true, sh: 1024, grass: 0.6, fx: 0.8 },
  { pr: 1.15, aa: true, bloom: true, sh: 1536, grass: 0.8, fx: 1 },
  { pr: 1.6, aa: true, bloom: true, sh: 2048, grass: 1, fx: 1 },
];
const GFX = {
  q: 3, grass: 1, fx: 1, meshes: [],
  set(q) {
    this.q = q = clamp(q, 0, QL.length - 1); const o = QL[q]; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.pr) * (o.pr < 1 ? 1 : 1)); if (o.pr < 1) R.setPixelRatio(o.pr); this.fit(); POST.aa = o.aa; POST.bloom = o.bloom; this.grass = o.grass; this.fx = o.fx;
    const on = o.sh > 0; if (R.shadowMap.enabled !== on || sun.castShadow !== on) { R.shadowMap.enabled = on; sun.castShadow = on; for (const k in MAT) MAT[k].needsUpdate = true; }
    if (on && sun.shadow.mapSize.x !== o.sh) { sun.shadow.mapSize.set(o.sh, o.sh); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    this.onGrass && this.onGrass();
  },
  fit() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); camera.aspect = viewCam.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); viewCam.updateProjectionMatrix(); },
  start() {
    const s = S.set.quality; if (s !== "auto") return this.set({ low: 1, medium: 2, high: 4 }[s] ?? 3);
    let g = S.set.autoQ; if (g === undefined) { const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8; g = TOUCH ? 2 : cores <= 4 || mem <= 4 ? 2 : 3; } this.set(g);
  },
  times: [], calm: 0,
  watch(ms, now) { // called every frame while playing
    if (S.set.quality !== "auto" || document.hidden || ms > 400) return; if (!this.calm) this.calm = now + 2500; if (now < this.calm) { this.times.length = 0; this.t0 = now; return; }
    this.times.push(ms); if (now - this.t0 < 1600 || this.times.length < 8) return; const a = this.times.sort((x, y) => x - y), m = a[a.length >> 1]; this.times = []; this.t0 = now;
    if (this.from) { const f = this.from; this.from = null; if (m > f.m * 0.93) { f.n++; if (f.n > 1) { this.set(f.q); S.set.autoQ = f.q; save(); this.stuck = true; return; } this.from = f; } } // lowering it twice changed nothing, so the screen itself is the limit: put the quality back
    if (m > 23 && this.q > 0 && !this.stuck) { this.from = this.from || { q: this.q, m, n: 0 }; this.set(this.q - 1); S.set.autoQ = this.q; save(); this.calm = now + 1500; }
  },
};
addEventListener("resize", () => GFX.fit());
