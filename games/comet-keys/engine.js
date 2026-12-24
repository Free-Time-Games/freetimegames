/* Comet Keys engine: the picture (glow, warp blur, colour), the bending track, and tools for making smooth 3D shapes in code. */
"use strict";
const $ = (id) => document.getElementById(id);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lin = (h, k = 1) => new THREE.Color(h).convertSRGBToLinear().multiplyScalar(k);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hashOf = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;

const cv = $("cv");
let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: "high-performance" }); } catch (e) { document.body.classList.add("no3d"); throw e; }
R.outputEncoding = THREE.LinearEncoding; R.toneMapping = THREE.NoToneMapping; R.autoClear = true;
const GL2 = R.capabilities.isWebGL2, HDR = GL2 && !!R.getContext().getExtension("EXT_color_buffer_float");
const ANISO = Math.min(4, R.capabilities.getMaxAnisotropy());

const NOISE = `
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*vn(p); p=p*2.03+17.3; a*=.5; } return s; }`;

/* ---------- post: scene -> glow -> warp blur -> film colour ---------- */
const POST = (() => {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene();
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const q = new THREE.Mesh(g); q.frustumCulled = false; sc.add(q);
  const vs = "varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }";
  const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: "varying vec2 v; uniform sampler2D t; uniform vec2 px;\n" + fs, uniforms: Object.assign({ t: { value: null }, px: { value: new THREE.Vector2() } }, u), depthTest: false, depthWrite: false });
  const down = mk(`uniform float first; void main(){ vec4 c=texture2D(t,v)*.5; c+=texture2D(t,v+px*vec2(-1,-1))*.125+texture2D(t,v+px*vec2(1,-1))*.125+texture2D(t,v+px*vec2(-1,1))*.125+texture2D(t,v+px)*.125;
    vec3 k=clamp(c.rgb,0.,24.); if(first>.5){ float b=max(k.r,max(k.g,k.b)); k*=smoothstep(1.05,2.6,b); } gl_FragColor=vec4(k,1.); }`, { first: { value: 0 } });
  const up = mk(`uniform sampler2D t2; uniform float w; void main(){ vec3 c=vec3(0.); for(int i=0;i<8;i++){ float a=float(i)*.7854; c+=texture2D(t,v+px*vec2(cos(a),sin(a))*1.4).rgb; } gl_FragColor=vec4(texture2D(t2,v).rgb+c/8.*w,1.); }`, { t2: { value: null }, w: { value: 1 } });
  const comp = mk(`uniform sampler2D tb; uniform float glow,warp,time,vig,fade; uniform vec2 ctr;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec2 d=v-ctr; vec3 c;
      if(warp>.004){ c=vec3(0.); float k=warp*.16; for(int i=0;i<7;i++){ float s=1.-k*(float(i)/6.)*dot(d,d)*1.6; vec2 p=ctr+d*s; c.r+=texture2D(t,ctr+d*(s-k*.05)).r; c.g+=texture2D(t,p).g; c.b+=texture2D(t,ctr+d*(s+k*.05)).b; } c/=7.; } else c=texture2D(t,v).rgb;
      c=clamp(c,0.,40.)+texture2D(tb,v).rgb*glow; c*=1.-vig*smoothstep(.25,1.05,length(d)*1.15);
      c=aces(c*.92); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.14);
      c=pow(max(c,0.),vec3(1./2.2)); c+=(fract(sin(dot(v*777.+time,vec2(12.9898,78.233)))*43758.5)-.5)/180.;
      gl_FragColor=vec4(c*fade,1.); }`, { tb: { value: null }, glow: { value: 0.85 }, warp: { value: 0 }, time: { value: 0 }, vig: { value: 0.42 }, fade: { value: 1 }, ctr: { value: new THREE.Vector2(0.5, 0.6) } });
  let main, chain = [], W = 0, H = 0, bloom = true, aa = true;
  const type = HDR ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const opt = { format: THREE.RGBAFormat, type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: false };
  function size() {
    const s = R.getDrawingBufferSize(new THREE.Vector2()); if (s.x === W && s.y === H && main) return; W = s.x; H = s.y;
    if (main) main.dispose(); chain.forEach((c) => c.dispose()); chain = [];
    main = GL2 && aa ? new THREE.WebGLMultisampleRenderTarget(W, H, opt) : new THREE.WebGLRenderTarget(W, H, opt);
    let w = W, h = H; for (let i = 0; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); chain.push(new THREE.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false }, opt))); }
  }
  const pass = (m, to) => { q.material = m; R.setRenderTarget(to); R.render(sc, cam); };
  function render(scene, camera) {
    size(); R.setRenderTarget(main); R.render(scene, camera);
    comp.uniforms.t.value = main.texture; comp.uniforms.tb.value = chain[0].texture;
    if (bloom) {
      let src = main.texture, w = W, h = H;
      chain.forEach((c, i) => { down.uniforms.t.value = src; down.uniforms.first.value = i ? 0 : 1; down.uniforms.px.value.set(1 / w, 1 / h); pass(down, c); src = c.texture; w = c.width; h = c.height; });
      // walk back up; each level adds a wider, softer glow
      const tmp = render.tmp || (render.tmp = []);
      for (let i = chain.length - 2; i >= 0; i--) {
        const c = chain[i]; let o = tmp[i]; if (!o || o.width !== c.width || o.height !== c.height) { if (o) o.dispose(); o = tmp[i] = new THREE.WebGLRenderTarget(c.width, c.height, Object.assign({ depthBuffer: false }, opt)); }
        up.uniforms.t.value = src; up.uniforms.t2.value = c.texture; up.uniforms.w.value = 0.82; up.uniforms.px.value.set(1.6 / c.width, 1.6 / c.height); pass(up, o); src = o.texture;
      }
      comp.uniforms.tb.value = src;
    }
    comp.uniforms.glow.value = bloom ? 0.3 : 0; pass(comp, null);
  }
  return { render, u: comp.uniforms, set bloom(v) { bloom = v; }, get bloom() { return bloom; }, set aa(v) { aa = v; W = 0; }, get aa() { return aa; }, resize() { W = 0; } };
})();

/* ---------- keeps the game smooth: lowers picture quality step by step on slow computers ---------- */
let PR = Math.min(window.devicePixelRatio || 1, 1.6);
R.setPixelRatio(PR);
const QUAL = { low: false, steps: [], t: 0, n: 0, sum: 0, hold: 3, was: [], miss: 0, last: 0 };
QUAL.steps = [() => PR > 1.26 && (PR = 1.25), () => PR > 1.01 && (PR = 1), () => { POST.aa = false; return true; }, () => { POST.bloom = false; QUAL.low = true; return true; }, () => (PR = 0.8), () => (PR = 0.62)];
/* Steps the picture down when frames are slow. If two steps in a row don't help, the screen itself is capped (battery saver, a 30 a second display), so they are undone. */
function watchSpeed(dt) {
  if (document.hidden) { QUAL.hold = 1; return; } if (QUAL.hold > 0) { QUAL.hold -= dt; QUAL.n = QUAL.sum = 0; return; }
  if (dt > 0.4) return; QUAL.n++; QUAL.sum += dt; if (QUAL.sum < 1.6 || QUAL.n < 6) return;
  const ms = (QUAL.sum / QUAL.n) * 1000; QUAL.n = QUAL.sum = 0; if (ms < 25) { QUAL.miss = 0; QUAL.was = []; QUAL.last = 0; return; }
  if (QUAL.last && ms > QUAL.last * 0.94) { if (++QUAL.miss >= 2) { const b = QUAL.was.find((w) => ms > w.ms * 0.86) || QUAL.was[QUAL.was.length - 2]; PR = b.PR; POST.aa = b.aa; POST.bloom = b.bloom; QUAL.low = b.low; QUAL.steps = b.steps; QUAL.was = []; QUAL.miss = QUAL.last = 0; QUAL.hold = 600; fit(); return; } } else QUAL.miss = 0;
  if (!QUAL.steps.length) return; QUAL.last = ms; QUAL.was.push({ ms, PR, aa: POST.aa, bloom: POST.bloom, low: QUAL.low, steps: QUAL.steps.slice() });
  while (QUAL.steps.length && !QUAL.steps.shift()()); fit(); QUAL.hold = 1.2;
}
function fit() { R.setPixelRatio(PR); R.setSize(innerWidth, innerHeight, false); POST.resize(); }

/* ---------- shared numbers every moving material reads ---------- */
const BEND = { value: new THREE.Vector2() }, SCROLL = { value: 0 }, TIME = { value: 0 }, SUN = { value: V3(0.4, 0.6, 0.5).normalize() };
/* loop: the thing repeats every L units and slides past as SCROLL grows. spin: it tumbles. */
const FAR_PAD = 26;
function projGLSL(o) {
  return `vec4 mvPosition = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    ${o.loop ? `float oz = instanceMatrix[3].z, nz = mod(oz + uScroll, ${o.loop.toFixed(1)}) - ${(o.loop - FAR_PAD).toFixed(1)}; mvPosition.xyz *= smoothstep(${(FAR_PAD - o.loop).toFixed(1)}, ${(FAR_PAD - o.loop + 60).toFixed(1)}, nz);` : ""}
    mvPosition = instanceMatrix * mvPosition; ${o.loop ? "mvPosition.z += nz - oz;" : ""}
  #endif
  mvPosition = modelViewMatrix * mvPosition; ${BENDV} gl_Position = projectionMatrix * mvPosition;`;
}
const BENDV = "{ float bd = max(0., -mvPosition.z - 14.); mvPosition.xy += uBend * bd * bd; }";
const VHEAD = "uniform vec2 uBend; uniform float uScroll, uTime;\n";
function bendy(mat, o = {}) {
  const key = JSON.stringify(o, (k, v) => (k === "u" ? undefined : v)); // settings ("u") can differ without building a new shader
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uBend: BEND, uScroll: SCROLL, uTime: TIME }, o.u || {});
    const spin = o.spin ? `#ifdef USE_INSTANCING
      float sa = uTime * ${o.spin.toFixed(2)} * (.4 + fract(instanceMatrix[3].x * 7.13)) + instanceMatrix[3].z; vec3 ax = normalize(fract(instanceMatrix[3].xyz * vec3(.37,.71,.53)) - .5 + vec3(.01)); float sc1 = cos(sa), ss1 = sin(sa);
      #define SPIN(v) (v*sc1 + cross(ax,v)*ss1 + ax*dot(ax,v)*(1.-sc1))
      #else
      #define SPIN(v) (v)
      #endif\n` : "";
    s.vertexShader = VHEAD + "varying vec3 vObj; varying vec3 vObjN;\n" + (o.vh || "") + "\n" + s.vertexShader
      .replace("#include <beginnormal_vertex>", spin + "#include <beginnormal_vertex>\n vObjN = objectNormal;" + (o.spin ? "objectNormal = SPIN(objectNormal);" : ""))
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n vObj = position;" + (o.spin ? "transformed = SPIN(transformed);" : "") + "\n" + (o.vert || ""))
      .replace("#include <project_vertex>", projGLSL(o));
    s.fragmentShader = "uniform float uTime, uScroll; varying vec3 vObj; varying vec3 vObjN;\n" + (o.fh || "") + "\n" + s.fragmentShader
      .replace("#include <color_fragment>", "#include <color_fragment>\n" + (o.frag || ""))
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + (o.rough || ""))
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + (o.norm || ""))
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + (o.emi || ""));
  };
  mat.customProgramCacheKey = () => key; return mat;
}
/* glowing, see-through things: flames, rings, holograms */
function glowMat(o) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: o.normal ? THREE.NormalBlending : THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: Object.assign({ uBend: BEND, uScroll: SCROLL, uTime: TIME }, o.u || {}),
    vertexShader: VHEAD + (o.vh || "varying vec2 vUv;") + " void main(){ vec3 transformed = position; " + (o.vh ? "" : "vUv = uv;") + (o.vert || "") + projGLSL(o) + (o.post || "") + " }",
    fragmentShader: "uniform float uTime, uScroll;" + (o.vh || "varying vec2 vUv;") + (o.fh || "") + " void main(){ " + o.frag + " }" });
}

/* ---------- shape tools ---------- */
/* Panel lines, tiny shade changes per panel and a little wear, worked out from where each point is on the ship. */
const PANELS = {
  fh: `float hp(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5); }
  vec3 panel(vec3 p, vec3 n){ vec3 a=abs(n); vec2 q = a.y>a.x&&a.y>a.z ? p.xz : (a.x>a.z ? p.zy*vec2(1.,1.2)+3.1 : p.xy+7.7); q*=vec2(.62,.62); if(a.y>a.x&&a.y>a.z) q=q.yx+vec2(.4,.0);
    float row=floor(q.y*1.9); q.x+=hp(vec2(row,1.))*3.; vec2 c=vec2(floor(q.x),row), f=vec2(fract(q.x),fract(q.y*1.9)); vec2 fw=max(fwidth(vec2(q.x,q.y*1.9)),.001);
    if(hp(c+9.)>.62){ f.x=fract(f.x*2.); fw.x*=2.; c.x+=.5; } vec2 e=min(f,1.-f); float w=.007;
    vec2 ln=smoothstep(vec2(w)+fw,vec2(w),e); float fade=smoothstep(.45,.12,max(fw.x,fw.y)); return vec3(max(ln.x,ln.y)*fade, hp(c)-.5, fade); }`,
  frag: "vec3 pnl = panel(vObj, normalize(vObjN)); diffuseColor.rgb *= (1. - .34*pnl.x) * (1. + pnl.y*.13*pnl.z);",
  rough: "roughnessFactor = clamp(roughnessFactor + pnl.y*.16 + pnl.x*.35, .04, 1.);",
};
const SM = {
  dark: bendy(new THREE.MeshStandardMaterial({ color: lin("#2a303c"), roughness: 0.5, metalness: 0.7 }), PANELS),
  metal: bendy(new THREE.MeshStandardMaterial({ color: lin("#c3ccd8"), roughness: 0.24, metalness: 1 })),
  rubber: bendy(new THREE.MeshStandardMaterial({ color: lin("#14161c"), roughness: 0.85, metalness: 0 })),
  glass: bendy(new THREE.MeshStandardMaterial({ color: lin("#9fdcff"), roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.26, envMapIntensity: 2.2, depthWrite: false })),
  lampW: bendy(new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.2, 3) })), lampR: bendy(new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 0.35, 0.25) })), lampG: bendy(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 3.2, 0.9) })),
  hot: bendy(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.5, 0.7) })),
  toy: bendy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, envMapIntensity: 0.9 }), { emi: "totalEmissiveRadiance += max(vec3(0.), diffuseColor.rgb - 1.);" }),
};
class Builder {
  constructor() { this.r = {}; this.engines = []; this.parts = []; this.pilot = null; }
  out(k) { return this.r[k] || (this.r[k] = { p: [], n: [], c: [] }); }
  tri(role, P, N, C) { const o = this.out(role); for (let i = 0; i < 3; i++) { o.p.push(P[i].x, P[i].y, P[i].z); o.n.push(N[i].x, N[i].y, N[i].z); if (C) o.c.push(C.r, C.g, C.b); } }
  /* add any three.js shape. t: move, r: turn, s: size, mx: also make the mirror copy, col: colour (for "toy" parts) */
  add(g, role = "a", o = {}) {
    if (g.index) g = g.toNonIndexed(); if (o.flat || !g.attributes.normal) g.computeVertexNormals();
    const s = o.s == null ? 1 : o.s, m = new THREE.Matrix4().compose(V3(...(o.t || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]), o.o || "XYZ")), Array.isArray(s) ? V3(...s) : V3(s, s, s));
    if (o.pre) m.multiply(o.pre);
    const go = (mm) => { const nm = new THREE.Matrix3().getNormalMatrix(mm), fl = mm.determinant() < 0, P = g.attributes.position, N = g.attributes.normal, c = o.col && lin(o.col, o.k || 1);
      for (let i = 0; i < P.count; i += 3) { const a = [], b = []; for (const k of fl ? [0, 2, 1] : [0, 1, 2]) { a.push(V3().fromBufferAttribute(P, i + k).applyMatrix4(mm)); b.push(V3().fromBufferAttribute(N, i + k).applyMatrix3(nm).normalize()); } this.tri(typeof role === "function" ? role(a[0].clone().add(a[1]).add(a[2]).divideScalar(3)) : role, a, b, c); } };
    go(m); if (o.mx) go(new THREE.Matrix4().makeScale(-1, 1, 1).multiply(m)); return this;
  }
  /* a grid of points -> smooth surface. f(i, j) gives a point; role(i, j) picks the colour of each patch */
  grid(nu, nv, f, role, wrap, C) {
    const p = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) p.push(f(i, j));
    const id = (i, j) => i * nv + (wrap ? j % nv : j), nn = p.map(() => V3()), quads = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < (wrap ? nv : nv - 1); j++) { const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1); quads.push([a, b, c, i, j], [a, c, d, i, j]); }
    for (const q of quads) { const n = p[q[1]].clone().sub(p[q[0]]).cross(p[q[2]].clone().sub(p[q[0]])); for (let k = 0; k < 3; k++) nn[q[k]].add(n); }
    nn.forEach((n) => n.normalize());
    for (const q of quads) this.tri(typeof role === "function" ? role(q[3], q[4]) : role, [p[q[0]], p[q[1]], p[q[2]]], [nn[q[0]], nn[q[1]], nn[q[2]]], C);
    return p;
  }
  /* body: rings [z, half width, half height, y, squareness] blended smoothly from nose (-z) to tail (+z) */
  hull(keys, o = {}) {
    const seg = o.seg || 32, st = o.steps || 44, x0 = o.x || 0, role = o.role || "a", n = keys.length;
    const at = (t) => { const f = t * (n - 1), i = Math.min(n - 2, Math.floor(f)), u = f - i, K = (k) => keys[clamp(k, 0, n - 1)]; return [0, 1, 2, 3, 4].map((c) => { const d = c === 4 ? 2 : 0, g = (k) => K(k)[c] == null ? d : K(k)[c], a = g(i - 1), b = g(i), e = g(i + 1), h = g(i + 2); if (o.sharp) return lerp(b, e, u); const m1 = (e - a) / 2, m2 = (h - b) / 2, u2 = u * u, u3 = u2 * u; const v = (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * e + (u3 - u2) * m2; return c === 1 || c === 2 ? clamp(v, Math.min(b, e) * 0.9, Math.max(b, e) * 1.06 + 0.001) : v; }); };
    const rings = Array.from({ length: st + 1 }, (_, i) => at(i / st));
    const pt = (s, i, j) => { const k = rings[i], an = (j / seg) * Math.PI * 2, c = Math.cos(an), q = Math.sin(an), e = 2 / k[4]; const y = Math.sign(q) * Math.pow(Math.abs(q), e) * k[2]; return V3(s * (x0 + Math.sign(c) * Math.pow(Math.abs(c), e) * k[1]), k[3] + (y < 0 && o.belly != null ? y * o.belly : y) + (o.y || 0), k[0]); };
    for (const s of o.mx ? [1, -1] : [1]) {
      const rl = typeof role === "function" ? (i, j) => role((i + 0.5) / st, (((s > 0 ? seg - j - 0.5 : j + 0.5) % seg) / seg) * 360, rings[i][0]) : role;
      this.grid(st, seg, (i, j) => pt(s, i, s > 0 ? seg - j : j), rl, true);
      for (const [i, d] of [[0, -1], [st, 1]]) if (rings[i][1] > 0.03) { const c = V3(s * x0, rings[i][3] + (o.y || 0), rings[i][0]), N = V3(0, 0, d); for (let j = 0; j < seg; j++) { const a = pt(s, i, j), b = pt(s, i, j + 1); this.tri(o.cap || "dark", d * s > 0 ? [c, a, b] : [c, b, a], [N, N, N]); } }
    }
    return this;
  }
  /* wing or fin. at: where it joins, dir: which way it grows, c0/c1: width at root and tip, sweep: how far the tip leans back */
  wing(o) {
    const { at, span, c0, c1 } = o, L = Math.hypot(...(o.dir || [1, 0])), dx = (o.dir || [1, 0])[0] / L, dy = (o.dir || [1, 0])[1] / L, th = o.th || 0.12, st = o.steps || 10, K = 16, role = o.role || "b", curl = o.curl || 0;
    const pt = (s, i, j) => { const u = i / st, uu = o.pow ? Math.pow(u, o.pow) : u, c = lerp(c0, c1, o.round ? 1 - Math.sqrt(1 - u * u * 0.98) : u), a = (j / K) * Math.PI * 2, z = -Math.cos(a) * 0.5 * c, y = Math.sin(a) * 0.5 * th * lerp(c0, c1, u) * (0.75 - 0.35 * -Math.cos(a)) ** 0.9 * (o.flatTip ? 1 : 1 - 0.55 * u), r = u * span, bend = curl * u * u * span;
      return V3(s * (at[0] + dx * r - dy * (y + bend)), at[1] + dy * r + dx * (y + bend), at[2] + z + (o.sweep || 0) * uu); };
    for (const s of o.mx ? [1, -1] : [1]) {
      const rl = typeof role === "function" ? (i, j) => role((i + 0.5) / st, ((s > 0 ? K - j - 0.5 : j + 0.5) % K) / K) : role;
      this.grid(st, K, (i, j) => pt(s, i, s > 0 ? K - j : j), rl, true);
      const c = V3(); for (let j = 0; j < K; j++) c.add(pt(s, st, j)); c.divideScalar(K); const N = V3(s * dx, dy, 0), tr = o.tip || (typeof role === "function" ? role(1, 0.1) : role);
      for (let j = 0; j < K; j++) { const a = pt(s, st, j), b = pt(s, st, j + 1); this.tri(tr, s > 0 ? [c, a, b] : [c, b, a], [N, N, N]); }
    }
    return this;
  }
  /* round thing turned about the z axis from [radius, z] pairs; repeat a pair for a crisp edge */
  turn(pts, role, o = {}) { const g = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(0.0001, p[0]), p[1])), o.seg || 28); return this.add(g, role, Object.assign({}, o, { r: undefined, pre: new THREE.Matrix4().makeRotationX(Math.PI / 2), ...(o.r ? { r: o.r } : {}) })); }
  tube(pts, r, role, o = {}) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), o.n || 20, r, o.k || 8), role, o); }
  engine(x, y, z, r, o = {}) {
    const w = o.metal || "metal", L = o.len || r * 1.5;
    this.turn([[r * 0.72, -L], [r * 0.95, -L * 0.8], [r * 0.95, -L * 0.8], [r * 1.02, -L * 0.45], [r * 0.86, -L * 0.2], [r * 0.86, -L * 0.2], [r * 1.08, 0.02], [r * 1.08, 0.02], [r * 0.96, 0.03], [r * 0.96, 0.03], [r * 0.66, -L * 0.42], [r * 0.6, -L * 0.45]], w, { t: [x, y, z], mx: o.mx });
    this.add(new THREE.TorusGeometry(r * 1.0, r * 0.07, 6, 28), "dark", { t: [x, y, z - L * 0.46], mx: o.mx });
    this.add(new THREE.CircleGeometry(r * 0.66, 24), "burn", { t: [x, y, z - L * 0.38], mx: o.mx });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; this.add(new THREE.BoxGeometry(r * 0.08, r * 0.3, L * 0.34), "dark", { t: [x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.98, z - L * 0.68], r: [0, 0, a + Math.PI / 2], mx: o.mx }); }
    this.engines.push([x, y, z, r]); if (o.mx) this.engines.push([-x, y, z, r]); return this;
  }
  canopy(x, y, z, sx, sy, sz, o = {}) {
    this.add(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), "glass", { t: [x, y, z], s: [sx, sy, sz] });
    this.add(new THREE.TorusGeometry(1, 0.055 / Math.min(sx, 1), 8, 36), o.frame || "metal", { t: [x, y, z], r: [Math.PI / 2, 0, 0], s: [sx * 1.02, sz * 1.02, sy * 0.9] });
    this.add(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), "dark", { t: [x, y, z], s: [sx * 0.98, sy * 0.6, sz * 0.98] });
    if (o.rib !== false) this.add(new THREE.TorusGeometry(1, 0.035 / Math.min(sx, 1), 6, 24, Math.PI), o.frame || "metal", { t: [x, y, z + sz * 0.3], s: [sx * 0.96, sy * 0.96, 1] });
    this.pilot = [x, y + (o.py == null ? sy * 0.28 : o.py), z - sz * 0.12, (o.ps || Math.min(sx, sy)) * 0.62]; return this;
  }
  lamp(role, ...t) { return this.add(new THREE.SphereGeometry(0.06, 10, 8), role, { t, mx: t[0] !== 0 && role === "lampW" }); }
  part(o) { const b = new Builder(); b.meta = o; this.parts.push(b); return b; }
  build(mats) {
    const g = new THREE.Group();
    for (const k in this.r) { const s = this.r[k], b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(s.p, 3)); b.setAttribute("normal", new THREE.Float32BufferAttribute(s.n, 3)); if (s.c.length === s.p.length) b.setAttribute("color", new THREE.Float32BufferAttribute(s.c, 3));
      const m = new THREE.Mesh(b, mats[k] || SM[k] || SM.metal); m.frustumCulled = false; m.castShadow = m.receiveShadow = !/glass|lamp|burn|hot|glow/.test(k); if (k === "glass") { m.renderOrder = 5; } g.add(m); }
    return g;
  }
}
const sph = (r = 1, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 16) => new THREE.ConeGeometry(r, h, n), tor = (r, t, a = 10, b = 32, c = Math.PI * 2) => new THREE.TorusGeometry(r, t, a, b, c);
function rbox(x, y, z, r = 0.1) { // a box with soft edges
  const g = new THREE.BoxGeometry(1, 1, 1, 6, 6, 6), P = g.attributes.position, N = g.attributes.normal, h = [x / 2 - r, y / 2 - r, z / 2 - r], v = V3(), q = V3(), rm = (u, d) => { const a = Math.abs(u) * 2; return Math.sign(u) * (a > 0.6 ? d + ((a - 0.6) / 0.4) * r : (a / 0.6) * d); };
  for (let i = 0; i < P.count; i++) { v.set(rm(P.getX(i), h[0]), rm(P.getY(i), h[1]), rm(P.getZ(i), h[2])); q.set(clamp(v.x, -h[0], h[0]), clamp(v.y, -h[1], h[1]), clamp(v.z, -h[2], h[2])); v.sub(q); if (v.lengthSq() < 1e-9) v.fromBufferAttribute(N, i); v.normalize(); N.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(q); P.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
