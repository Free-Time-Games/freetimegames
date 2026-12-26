/* Camp Kanga art studio, part 2: lights, camera, fur and lettering.
   render() draws the scene hundreds of times with the light moved a little each time and averages the result,
   which gives real soft shadows, sky light in the creases, smooth edges and depth of field. */
(function () {
  const R = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.setPixelRatio(1); R.toneMapping = THREE.NoToneMapping; R.outputEncoding = THREE.LinearEncoding;
  const lin = (h) => new THREE.Color(h).convertSRGBToLinear();
  const Studio = (window.Studio = { R, lin });

  /* the room everything reflects: big soft boxes around the subject */
  function roomEnv(o) {
    o = Object.assign({ top: "#dfefff", key: "#fff3dd", side: "#bcd6ff", floor: "#6b5a4a", base: "#8fa6c4", power: 1 }, o);
    const s = new THREE.Scene(), box = (c, i, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: lin(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); };
    const wall = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: lin(o.top) }, b: { value: lin(o.base) }, c: { value: lin(o.floor) } }, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 p;uniform vec3 a,b,c;void main(){vec3 k=p.y>0.?mix(b,a,pow(p.y,.6)):mix(b*.7,c*.5,min(1.,-p.y*3.));gl_FragColor=vec4(k*.8,1.);\n#include <encodings_fragment>\n}" }));
    s.add(wall);
    box(o.key, 14 * o.power, -7, 8, 7, 5, 4, 0.3); box("#ffffff", 6 * o.power, 3, 11, 0, 9, 0.3, 5); box(o.side, 5 * o.power, 11, 3, 3, 0.3, 7, 4); box(o.side, 7 * o.power, 3, 5, -12, 10, 3, 0.3);
    const p = new THREE.PMREMGenerator(R), t = p.fromScene(s, 0.02).texture; p.dispose(); return t;
  }

  /* materials: rough 0 mirror to 1 chalk, metal 0-1, clear = shiny varnish */
  Studio.mat = (o) => {
    o = o || {}; const m = new THREE.MeshPhysicalMaterial({ color: o.color ? lin(o.color) : 0xffffff, roughness: o.rough == null ? 0.55 : o.rough, metalness: o.metal || 0, clearcoat: o.clear || 0, clearcoatRoughness: o.clearRough == null ? 0.08 : o.clearRough, vertexColors: !!o.vertexColors, transparent: !!o.opacity, opacity: o.opacity || 1, side: o.side || THREE.FrontSide, flatShading: !!o.flat });
    if (o.map) { m.map = o.map.isTexture ? o.map : new THREE.CanvasTexture(o.map); m.map.encoding = THREE.sRGBEncoding; m.map.anisotropy = 8; }
    if (o.glow) { m.emissive = lin(o.glow); m.emissiveIntensity = o.glowPower || 1; }
    m.envMapIntensity = o.env == null ? 1 : o.env;
    const n = o.noise, w = o.wood, gr = o.grain;
    if (n || w || gr) m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP=position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
        ${w ? `{vec3 q=vOP*${(w.scale || 1).toFixed(3)};q=q.${w.axis === "x" ? "yxz" : w.axis === "z" ? "xzy" : "xyz"};q.y*=.12;float r=length(q.xz+vec2(fbm(q*1.5)*.8,3.7))*7.+fbm(q*vec3(3.,1.,3.))*3.;float ring=.5+.5*sin(r*6.283);float g=fbm(q*vec3(42.,3.,42.));diffuseColor.rgb*=mix(vec3(1.),vec3(${(w.dark || [0.55, 0.42, 0.33]).map((v) => v.toFixed(3))}),clamp(ring*.55+g*.65-.1,0.,1.)*${(w.amt == null ? 0.8 : w.amt).toFixed(2)});}` : ""}
        ${n ? `diffuseColor.rgb*=1.+${n.amt.toFixed(3)}*(fbm(vOP*${n.scale.toFixed(3)})-.5)*2.;` : ""}`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        ${gr ? `{vec3 e=vec3(.004,0.,0.)*${(1 / gr.scale * 25).toFixed(3)};vec3 q=vOP*${gr.scale.toFixed(3)};float e1=.12;float c=fbm(q);vec3 g=vec3(fbm(q+vec3(e1,0.,0.))-c,fbm(q+vec3(0.,e1,0.))-c,fbm(q+vec3(0.,0.,e1))-c)/e1;normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*${gr.amt.toFixed(3)});}` : ""}`);
    };
    m.customProgramCacheKey = () => JSON.stringify([n, w, gr]);
    return m;
  };
  const NOISE = `float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
  Studio.NOISE = NOISE;

  /* fur: many thin see-through layers, each with fewer hairs than the last */
  Studio.fur = (mesh, o) => {
    o = Object.assign({ len: 0.06, density: 64, layers: 24, droop: 0.5, thick: 0.62, tip: 1.25, root: 0.42 }, o);
    if (Studio.maxFur) o.layers = Math.min(o.layers, Studio.maxFur);
    const g = new THREE.Group(); g.add(mesh); if (Studio.live) { mesh.userData.furred = true; return g; }
    for (let i = 1; i <= o.layers; i++) {
      const h = i / o.layers, m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, vertexColors: true, side: THREE.FrontSide }); m.envMapIntensity = 0.7;
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aFur;varying vec3 vOP;varying float vF;").replace("#include <begin_vertex>", `#include <begin_vertex>\nvOP=position;vF=aFur;transformed+=(objectNormal*${(o.len * h).toFixed(5)}+vec3(0.,-1.,${(o.comb || 0).toFixed(3)})*${(o.len * h * h * o.droop).toFixed(5)})*aFur;`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP;varying float vF;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
          vec3 q=vOP*${o.density.toFixed(2)};vec3 id=floor(q);float rn=h31(id+3.);vec3 c=fract(q)-.5-(vec3(h31(id),h31(id+7.),h31(id+13.))-.5)*.45;
          float clump=.65+.7*vn(vOP*${(o.density * 0.14).toFixed(2)});
          if(vF<.06||${h.toFixed(4)}>(.35+.65*rn)*clump||length(c)>${o.thick.toFixed(3)}*(1.-${h.toFixed(4)}*.8))discard;
          diffuseColor.rgb*=mix(${o.root.toFixed(3)},${o.tip.toFixed(3)},${h.toFixed(4)})*(.82+.36*rn);`);
      };
      m.customProgramCacheKey = () => "fur" + JSON.stringify(o) + i;
      const s = new THREE.Mesh(mesh.geometry, m); s.receiveShadow = true; s.castShadow = false; s.position.copy(mesh.position); s.rotation.copy(mesh.rotation); s.scale.copy(mesh.scale); g.add(s);
    }
    mesh.material.color.multiplyScalar(0.55);
    return g;
  };

  /* sky behind the scene: colours from top to bottom, with an optional sun glow and stars */
  Studio.sky = (o) => {
    const t = document.createElement("canvas"); t.width = 1024; t.height = 1024; const c = t.getContext("2d"), g = c.createLinearGradient(0, 0, 0, 1024); o.stops.forEach(([p, k]) => g.addColorStop(p, k)); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
    if (o.stars) for (let i = 0; i < o.stars; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.75})`; const r = Math.random() ** 4 * 2 + 0.5; c.beginPath(); c.arc(Math.random() * 1024, Math.random() * 1024 * (o.starLow || 0.7), r, 0, 7); c.fill(); }
    if (o.sun) { const [x, y, r, k] = o.sun, q = c.createRadialGradient(x * 1024, y * 1024, 0, x * 1024, y * 1024, r * 1024); q.addColorStop(0, k); q.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = q; c.fillRect(0, 0, 1024, 1024); }
    const x = new THREE.CanvasTexture(t); x.encoding = THREE.sRGBEncoding; return x;
  };

  const rnd = (() => { let s = 7; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(); Studio.rnd = rnd;
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

  /* o: scene, camera, w, h, n passes, key {dir,color,power,size}, sky {top,ground,power}, exposure, dof {focus,size}, bloom, grade {sat,contrast}, vignette */
  Studio.render = async (o) => {
    o = Object.assign({ n: 160, exposure: 0.8, bloom: 0, sat: 1.16, vignette: 0, envPower: 0.45 }, o);
    const key = Object.assign({ dir: [-0.6, 1, 0.7], color: "#fff0d6", power: 2.6, size: 0.12 }, o.key), sky = Object.assign({ top: "#bcd8ff", ground: "#8a6a4c", power: 1.5 }, o.sky);
    const { scene, camera: cam, w, h } = o; R.setSize(w, h, false);
    const env = roomEnv(o.env); scene.traverse((m) => { if (m.material && m.material.isMeshStandardMaterial) { m.material.envMap = env; if (!m.material.__e) { m.material.__e = 1; m.material.envMapIntensity *= o.envPower; } } });
    const bb = new THREE.Box3(); scene.traverse((m) => { if (m.isMesh && m.castShadow) bb.expandByObject(m); }); if (o.bounds) bb.set(new THREE.Vector3(...o.bounds[0]), new THREE.Vector3(...o.bounds[1]));
    const sph = bb.getBoundingSphere(new THREE.Sphere()), rad = sph.radius || 2;
    const mk = (sz) => { const l = new THREE.DirectionalLight(0xffffff, 1); l.castShadow = true; l.shadow.mapSize.set(sz, sz); const c = l.shadow.camera; c.left = c.bottom = -rad * 1.05; c.right = c.top = rad * 1.05; c.near = 0.1; c.far = rad * 6; l.shadow.bias = -0.0006; l.shadow.normalBias = rad * 0.0035; scene.add(l, l.target); l.target.position.copy(sph.center); return l; };
    const L1 = mk(2048), L2 = mk(1024);
    const place = (l, d) => { l.position.copy(sph.center).addScaledVector(d, rad * 3); };
    const acc = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const one = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), add = new THREE.ShaderMaterial({ uniforms: { t: { value: one.texture } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 u;uniform sampler2D t;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(min(c.rgb,vec3(12.)),c.a);}", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add); qs.add(quad); R.autoClear = false;
    R.setRenderTarget(acc); R.setClearColor(0, 0); R.clear();
    const kd = new THREE.Vector3(...key.dir).normalize(), kc = lin(key.color), st = lin(sky.top), sg = lin(sky.ground), p0 = cam.position.clone(), q0 = cam.quaternion.clone(), d = new THREE.Vector3(), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(q0), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q0);
    const grounds = []; scene.traverse((m) => { if (m.userData.ground) grounds.push(m); });
    for (let i = 0; i < o.n; i++) {
      const a = halton(i + 1, 2), b = halton(i + 1, 3), c = halton(i + 1, 5), e = halton(i + 1, 7);
      d.set(kd.x + (a - 0.5) * 2 * key.size, kd.y + (b - 0.5) * 2 * key.size, kd.z + (c - 0.5) * 2 * key.size).normalize(); place(L1, d); L1.color.copy(kc); L1.intensity = key.power;
      const y = 1 - 2 * ((c + 0.37) % 1), r = Math.sqrt(1 - y * y), f = e * 6.28318; d.set(Math.cos(f) * r, y, Math.sin(f) * r); place(L2, d); // light from every part of the sky, and a little bounced off the ground
      L2.color.copy(y > 0 ? st : sg); L2.intensity = sky.power * 2 * (y > 0 ? 1 : 0.45); grounds.forEach((g) => (g.castShadow = false));
      cam.position.copy(p0); cam.quaternion.copy(q0);
      if (o.dof) { const rr = Math.sqrt(halton(i + 1, 11)) * o.dof.size, th = halton(i + 1, 13) * 6.28318; cam.position.addScaledVector(rt, Math.cos(th) * rr).addScaledVector(up, Math.sin(th) * rr); cam.lookAt(new THREE.Vector3(0, 0, -o.dof.focus).applyQuaternion(q0).add(p0)); }
      cam.setViewOffset(w, h, a - 0.5, b - 0.5, w, h);
      R.setRenderTarget(one); R.setClearColor(0, 0); R.clear(); R.render(scene, cam);
      R.setRenderTarget(acc); R.render(qs, qc);
      if (i % 12 === 11) { R.getContext().finish(); await new Promise((r) => setTimeout(r)); }
    }
    cam.clearViewOffset(); cam.position.copy(p0); cam.quaternion.copy(q0);
    const fin = new THREE.ShaderMaterial({ uniforms: { t: { value: acc.texture }, n: { value: 1 / o.n } }, vertexShader: add.vertexShader, blending: THREE.NoBlending, depthTest: false, fragmentShader: `varying vec2 u;uniform sampler2D t;uniform float n;
      vec3 film(vec3 x){x*=${(o.exposure * 0.82).toFixed(3)};vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14;return clamp(a/b,0.,1.);}
      void main(){vec4 c=texture2D(t,u)*n;vec3 k=c.a>0.?c.rgb/c.a:vec3(0.);k=film(k);float l=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(l),k,${o.sat.toFixed(3)});k=pow(clamp(k,0.,1.),vec3(1./2.2));
      ${o.vignette ? `vec2 q=u-.5;k*=1.-${o.vignette.toFixed(3)}*smoothstep(.25,.95,length(q)*1.3);` : ""}gl_FragColor=vec4(k*c.a,c.a);}` });
    quad.material = fin; R.setRenderTarget(null); R.setClearColor(0, 0); R.clear(); R.render(qs, qc);
    const out = document.createElement("canvas"); out.width = w; out.height = h; const x = out.getContext("2d"); x.drawImage(R.domElement, 0, 0);
    if (o.bloom) { const s = document.createElement("canvas"); s.width = w; s.height = h; const y = s.getContext("2d"); y.filter = `brightness(.62) contrast(3.2) blur(${(w * 0.014).toFixed(1)}px)`; y.drawImage(out, 0, 0); x.globalCompositeOperation = "screen"; x.globalAlpha = o.bloom; x.drawImage(s, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; }
    acc.dispose(); one.dispose(); scene.remove(L1, L2, L1.target, L2.target); fin.dispose(); return out;
  };

  /* 3D lettering from any font: rounded, puffed letters on a thick dark backing */
  Studio.text = async (lines, o) => {
    o = Object.assign({ font: "Fredoka", size: 300, top: "#fff2b0", mid: null, bottom: "#ff9d1c", back: "#2a1240", back2: null, puff: 0.1, depth: 0.12, edge: 0.13, arc: 0, gap: 0.86, rough: 0.28, metal: 0, clear: 1, res: 0.012, track: 0, tilt: 0 }, o);
    lines = [].concat(lines); await document.fonts.load(`700 100px "${o.font}"`, lines.join("")); const px = o.size, pad = 90, c = document.createElement("canvas"), x = c.getContext("2d"), F = (k) => `700 ${px * k}px "${o.font}"`;
    const L = lines.map((t) => { const k = typeof t === "string" ? 1 : t.k, s = typeof t === "string" ? t : t.t; x.font = F(k); let wd = 0; const g = [...s].map((ch) => { const w = x.measureText(ch).width + o.track * px, r = { ch, x: wd, w }; wd += w; return r; }); return { g, w: wd, k }; });
    const W = Math.ceil(Math.max(...L.map((l) => l.w)) + pad * 2), H0 = L.reduce((a, l) => a + px * l.k * o.gap, 0), H = Math.ceil(H0 + pad * 2 + px * 0.35 + Math.abs(o.arc) * px); c.width = W; c.height = H;
    x.textBaseline = "alphabetic"; x.fillStyle = "#fff"; let y = pad + (o.arc > 0 ? o.arc * px : 0);
    for (const l of L) { y += px * l.k * o.gap; x.font = F(l.k); for (const g of l.g) { const cx = W / 2 - l.w / 2 + g.x + g.w / 2, u = (cx - W / 2) / (W / 2), yy = y - o.arc * px * (1 - u * u); x.save(); x.translate(cx, yy); x.rotate(o.arc * px * 2 * u / (W / 2) + (o.tilt ? o.tilt * (g.x * 13.7 % 2 < 1 ? 1 : -1) : 0)); x.fillText(g.ch, -(g.w - o.track * px) / 2, 0); x.restore(); } }
    const I = x.getImageData(0, 0, W, H).data, sc = 1 / px, a = new Float32Array(W * H), b = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) { const v = I[i * 4 + 3] / 255; a[i] = v >= 1 ? 0 : v <= 0 ? 1e10 : Math.max(0, 0.5 - v) ** 2; b[i] = v <= 0 ? 0 : v >= 1 ? 1e10 : Math.max(0, v - 0.5) ** 2; }
    const edt = (g) => { const n = Math.max(W, H), f = new Float32Array(n), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1); const go = (off, st, n) => { for (let i = 0; i < n; i++) f[i] = g[off + i * st]; let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; const r = v[j]; g[off + q * st] = f[r] + (q - r) * (q - r); } }; for (let i = 0; i < W; i++) go(i, W, H); for (let j = 0; j < H; j++) go(j * W, 1, W); };
    edt(a); edt(b); const dd = new Float32Array(W * H); for (let i = 0; i < W * H; i++) dd[i] = (Math.sqrt(a[i]) - Math.sqrt(b[i])) * sc;
    const d2 = (X, Y) => { let u = X * px + W / 2, v = H / 2 - Y * px; u = Math.max(0, Math.min(W - 1.01, u)); v = Math.max(0, Math.min(H - 1.01, v)); const i = u | 0, j = v | 0, fu = u - i, fv = v - j, q = j * W + i; return (dd[q] * (1 - fu) + dd[q + 1] * fu) * (1 - fv) + (dd[q + W] * (1 - fu) + dd[q + W + 1] * fu) * fv; };
    const ex = (d, z, h, r) => { const p = d + r, q = Math.abs(z) - h + r; return Math.min(Math.max(p, q), 0) + Math.hypot(Math.max(p, 0), Math.max(q, 0)) - r; };
    const hw = W * sc / 2, hh = H * sc / 2, T = o.depth, tl = SDF.lin(o.top), bl = SDF.lin(o.bottom), ml = o.mid ? SDF.lin(o.mid) : null, tops = [], g = new THREE.Group();
    let Y0 = hh - pad * sc - (o.arc > 0 ? o.arc : 0); for (const l of L) { Y0 -= l.k * o.gap; tops.push([Y0, Y0 + l.k * 0.74]); }
    const grad = (X, Y, Z, c) => { const u = X / hw, yy = Y - (o.arc ? o.arc * (1 - u * u) : 0); let r = tops[0]; for (const t of tops) if (Math.abs(yy - (t[0] + t[1]) / 2) < Math.abs(yy - (r[0] + r[1]) / 2)) r = t; let t = Math.max(0, Math.min(1, (yy - r[0]) / (r[1] - r[0]))); for (let i = 0; i < 3; i++) c[i] = ml ? (t < 0.5 ? bl[i] + (ml[i] - bl[i]) * t * 2 : ml[i] + (tl[i] - ml[i]) * (t * 2 - 1)) : bl[i] + (tl[i] - bl[i]) * t; };
    const front = SDF.surface((X, Y, Z) => { const d = d2(X, Y), pf = o.puff * Math.sqrt(Math.min(1, Math.max(0, -d / 0.16))); return ex(d, Z, T + (Z > 0 ? pf : 0), 0.035); }, [-hw, -hh, -T - 0.02], [hw, hh, T + o.puff + 0.03], o.res, grad);
    const mf = new THREE.Mesh(front, Studio.mat({ vertexColors: true, rough: o.rough, metal: o.metal, clear: o.clear, noise: o.noise, grain: o.grain, wood: o.wood })); mf.castShadow = mf.receiveShadow = true; g.add(mf);
    const bc = SDF.lin(o.back), back = (e, z0, h, col, rr) => { const q = SDF.surface((X, Y, Z) => ex(d2(X, Y) - e, Z - z0, h, rr), [-hw, -hh, z0 - h - 0.03], [hw, hh, z0 + h + 0.03], o.res * 1.3, (X, Y, Z, c) => { c[0] = col[0]; c[1] = col[1]; c[2] = col[2]; }); const m = new THREE.Mesh(q, Studio.mat({ vertexColors: true, rough: 0.35, clear: 0.6 })); m.castShadow = m.receiveShadow = true; g.add(m); };
    if (o.edge) back(o.edge, -T * 0.9, T * 0.9, bc, 0.04); if (o.back2) back(o.edge * 1.75, -T * 1.9, T * 0.8, SDF.lin(o.back2), 0.05);
    g.userData.size = [hw * 2, hh * 2]; return g;
  };

  Studio.trim = (cv, pad) => { const x = cv.getContext("2d"), w = cv.width, h = cv.height, d = x.getImageData(0, 0, w, h).data; let a = w, b = h, c = 0, e = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 6) { if (i < a) a = i; if (i > c) c = i; if (j < b) b = j; if (j > e) e = j; } pad = pad || 2; a = Math.max(0, a - pad); b = Math.max(0, b - pad); c = Math.min(w - 1, c + pad); e = Math.min(h - 1, e + pad); const o = document.createElement("canvas"); o.width = c - a + 1; o.height = e - b + 1; o.getContext("2d").drawImage(cv, -a, -b); o.box = [a, b, w, h]; return o; };
  Studio.cam = (pos, look, fov, asp) => { const c = new THREE.PerspectiveCamera(fov || 30, asp || 1, 0.05, 400); c.position.set(...pos); c.lookAt(...look); c.updateMatrixWorld(); return c; };
  Studio.ortho = (pos, look, half, asp) => { const c = new THREE.OrthographicCamera(-half * asp, half * asp, half, -half, 0.05, 200); c.position.set(...pos); c.lookAt(...look); c.updateMatrixWorld(); return c; };
  window.JOBS = {}; window.job = (name, f) => (JOBS[name] = f);
  /* a job returns {canvas} or a list of them; used by render.py */
  window.runJob = async (name) => { await document.fonts.load("700 100px Fredoka", "AZaz09×÷"); const c = await JOBS[name](); if (c instanceof Uint8Array) { let s = ""; for (let i = 0; i < c.length; i += 8192) s += String.fromCharCode(...c.subarray(i, i + 8192)); return "data:mesh," + btoa(s); } return c.toDataURL("image/png"); };
})();
(function () {
  /* a cut-out picture of an object with its soft shadow on the ground (for use inside games).
     o: obj, dir (camera direction), size (height of view), look, w, h, shadow 0-1, plus anything render() takes */
  Studio.sprite = async (o) => {
    const sc = new THREE.Scene(); sc.add(o.obj); const asp = o.w / o.h, look = o.look || [0, 0.5, 0], d = new THREE.Vector3(...(o.dir || [0, 0.45, 1])).normalize().multiplyScalar(o.persp ? o.persp : 30);
    const cam = o.persp ? Studio.cam([look[0] + d.x, look[1] + d.y, look[2] + d.z], look, 2 * Math.atan(o.size / 2 / o.persp) * 180 / Math.PI, asp) : Studio.ortho([look[0] + d.x, look[1] + d.y, look[2] + d.z], look, o.size / 2, asp);
    const base = Object.assign({ n: 128 }, o, { scene: sc, camera: cam }), a = await Studio.render(base);
    if (!o.shadow) return a;
    const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x999999, roughness: 1 })); g.material.envMapIntensity = 0; g.rotation.x = -Math.PI / 2; g.position.y = o.floor || 0; g.receiveShadow = true;
    const was = []; o.obj.traverse((m) => { if (m.isMesh) { was.push([m, m.material]); m.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); } });
    const bb = new THREE.Box3().setFromObject(o.obj); sc.add(g);
    const b = await Studio.render(Object.assign({}, base, { bloom: 0, vignette: 0, sat: 1, bounds: [bb.min.toArray(), bb.max.toArray()], n: Math.max(48, base.n >> 1) }));
    was.forEach(([m, t]) => (m.material = t));
    const c = document.createElement("canvas"); c.width = o.w; c.height = o.h; const x = c.getContext("2d"), bx = b.getContext("2d"), im = bx.getImageData(0, 0, o.w, o.h), p = im.data; let mx = 1;
    for (let i = 0; i < p.length; i += 4) if (p[i + 1] > mx) mx = p[i + 1];
    const tint = o.shadowTint || [16, 14, 34]; for (let i = 0; i < p.length; i += 4) { const v = Math.max(0, 1 - Math.pow(p[i + 1] / mx, 1.5) - 0.13) * 1.15; const ga = p[i + 3] / 255; p[i] = tint[0]; p[i + 1] = tint[1]; p[i + 2] = tint[2]; p[i + 3] = 255 * Math.min(1, v * 1.15) * o.shadow * (ga > 0.99 ? 1 : 0); }
    bx.putImageData(im, 0, 0); x.drawImage(b, 0, 0); x.drawImage(a, 0, 0); return c;
  };
  const D = Math.PI / 180; Studio.group = (...m) => { const g = new THREE.Group(); m.flat().forEach((x) => x && g.add(x)); return g; };
  Studio.put = (m, p, r, s) => { if (p) m.position.set(...p); if (r) m.rotation.set(r[0] * D, r[1] * D, r[2] * D); if (s) typeof s === "number" ? m.scale.setScalar(s) : m.scale.set(...s); return m; };
  Studio.logo = (lines, o) => async () => { const g = await Studio.text(lines, o), sc = new THREE.Scene(); sc.add(g); g.rotation.x = -0.06; const [w, h] = g.userData.size, W = 1500, H = Math.round(W * h / w * 1.06), dist = w * 1.9; const cam = Studio.cam([0, -h * 0.12, dist], [0, 0, 0], 2 * Math.atan(w * 0.515 / dist * (H / W)) * 180 / Math.PI, W / H);
    const c = await Studio.render(Object.assign({ scene: sc, camera: cam, w: W, h: H, n: 96, key: { dir: [-0.45, 1, 0.9], power: 2.5, color: "#fff4e2" }, sky: { top: "#cfe0ff", ground: "#c08a5a", power: 1.35 }, envPower: 0.75, bounds: [[-w / 2, -h / 2, -0.4], [w / 2, h / 2, 0.4]] }, (o && o.shot) || {})); const t = Studio.trim(c, 4), z = document.createElement("canvas"), k = Math.min(1, 1100 / t.width, 520 / t.height); z.width = t.width * k; z.height = t.height * k; const x = z.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(t, 0, 0, z.width, z.height); return z; };
})();
