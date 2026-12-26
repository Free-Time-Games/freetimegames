/* Camp Kanga: the big-budget look for 3D games (three.js r128). Load it straight after three.min.js, then:
     const look = FTGLook.init(renderer, scene, camera, { sun, target: () => hero.position, size: 14 });
   What it does: every Lambert material is lit per pixel with a soft sheen and a rim of sky light, colours are worked out
   in linear light and finished with a film curve, the sun throws soft shadows, and bright things glow a little.
   Basic materials, sky pictures and fog keep their exact colours. It watches the frame rate and turns the costly parts
   off, one at a time, on slower devices. Games that don't load this file are not affected.
     FTGLook.mesh(url, cb)       loads a sculpted model saved by the art studio (scripts/art), as { geometry, size }
     FTGLook.furry(geometry, o)  the same model with real fur, for one or two heroes at a time
     FTGLook.sky(stops, o)       a smooth sky picture for scene.background */
(function () {
  "use strict";
  const T = window.THREE, C = T.ShaderChunk, V = "/*ftg*/";
  let exposure = 1.05;
  C.color_fragment += `
#ifdef STANDARD
  diffuseColor.rgb = pow(max(diffuseColor.rgb, 0.0), vec3(2.2)); totalEmissiveRadiance = pow(max(totalEmissiveRadiance, 0.0), vec3(2.2));
#endif`;
  // sky light catching the edges, and a soft reflection of the sky on top of the usual lighting
  C.lights_fragment_end += `
#if defined(STANDARD) && (NUM_HEMI_LIGHTS > 0)
  { vec3 fUp = hemisphereLights[0].direction; float fNV = saturate(dot(geometry.normal, geometry.viewDir)), fU = dot(geometry.normal, fUp) * 0.5 + 0.5;
    float fRim = pow(1.0 - fNV, 3.0) * (1.0 - 0.9 * smoothstep(0.75, 1.0, dot(geometry.normal, fUp))); vec3 fR = reflect(-geometry.viewDir, geometry.normal); float fSky = smoothstep(-0.25, 0.85, dot(fR, fUp));
    reflectedLight.indirectSpecular += hemisphereLights[0].skyColor * (fRim * (0.16 + 0.5 * fU) * 0.34 + fSky * (0.03 + 0.4 * pow(1.0 - fNV, 5.0)) * (1.0 - 0.75 * smoothstep(0.9, 1.0, dot(geometry.normal, fUp))) * (1.0 - roughness)); }
#endif`;
  C.encodings_fragment = `
#ifdef STANDARD
  { vec3 fc = max(gl_FragColor.rgb, 0.0) * FTG_EXPOSURE; fc = clamp((fc * (2.51 * fc + 0.03)) / (fc * (2.43 * fc + 0.59) + 0.14), 0.0, 1.0); gl_FragColor.rgb = pow(fc, vec3(0.4545)); }
#else
  gl_FragColor = linearToOutputTexel(gl_FragColor);
#endif`;
  const enc = C.encodings_fragment, setExposure = (e) => { exposure = e; C.encodings_fragment = enc.replace("FTG_EXPOSURE", e.toFixed(3)); };
  setExposure(exposure);
  const std = T.ShaderLib.standard, U = T.UniformsUtils.clone(std.uniforms); U.roughness.value = 0.62; U.metalness.value = 0;
  T.ShaderLib.lambert = { uniforms: U, vertexShader: std.vertexShader, fragmentShader: std.fragmentShader };

  /* games that already work in linear colour (sRGB output) say linear: true, and their toon materials become smooth ones too */
  let LIN = false, LV = 3; const clock = { value: 0 }; const chunk0 = C.color_fragment;
  function linear() { LIN = true; C.color_fragment = chunk0.split("\n#ifdef STANDARD\n  diffuseColor.rgb = pow")[0]; const u = T.UniformsUtils.clone(U); u.gradientMap = { value: null }; T.ShaderLib.toon = { uniforms: u, vertexShader: std.vertexShader, fragmentShader: std.fragmentShader }; }
  const quad = (frag, uniforms) => { const m = new T.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader: "varying vec2 v; " + frag }), s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return { s, u: uniforms }; };
  function init(renderer, scene, camera, o = {}) {
    if (o.exposure) setExposure(o.exposure); if (o.linear) linear(); if (o.soften) soften();
    const raw = renderer.render.bind(renderer), cam2 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), gl2 = renderer.capabilities.isWebGL2; let forced = null; try { forced = localStorage.getItem("ftg.look"); } catch (e) {}
    const weak = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    let level = forced !== null ? +forced : weak ? 2 : 3; // 3 glow and big shadows, 2 shadows, 1 small shadows at 1x, 0 no shadows
    const sun = o.sun, size = o.size || 14; let shadowsOn = false;
    if (sun && !o.ownSun) { sun.castShadow = true; const c = sun.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = (o.depth || 60); sun.shadow.bias = o.bias || -0.0006; sun.shadow.normalBias = o.normalBias === undefined ? 0.03 : o.normalBias; sun.shadow.radius = 2.2; if (!sun.target.parent) scene.add(sun.target); }
    const off = sun ? sun.position.clone().normalize().multiplyScalar((o.depth || 60) * 0.5) : null;
    const refresh = () => scene.traverse((m) => { if (m.material) [].concat(m.material).forEach((k) => k && (k.needsUpdate = true)); });
    function apply(first) {
      if (level <= 1 && renderer.getPixelRatio() > 1) renderer.setPixelRatio(1);
      const on = !!sun && level > 0; renderer.shadowMap.enabled = on; renderer.shadowMap.type = level > 1 ? T.PCFSoftShadowMap : T.PCFShadowMap;
      if (sun) { sun.castShadow = on; const m = level > 1 ? (o.map || 2048) : 1024; if (o.ownSun && first) sun.castShadow = true; if (sun.shadow.map && sun.shadow.mapSize.x !== m) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.mapSize.set(m, m); }
      LV = level; if (!first) { refresh(); scene.traverse((m) => { if (m.userData.shell) m.visible = level > 1; }); } shadowsOn = on;
    }
    apply(true);
    // solid lit things throw and catch shadows; glass, glows and very large pieces only catch them
    const box = new T.Vector3();
    const tag = (m) => { if (!m.isMesh || m.userData.ftgSeen) return; m.userData.ftgSeen = true; const k = [].concat(m.material)[0]; if (!k || k.isMeshBasicMaterial || k.isShaderMaterial || k.isSpriteMaterial) return; if (m.userData.noShadow) return; m.receiveShadow = true; if (k.transparent) return; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); m.getWorldScale(box); if (m.isInstancedMesh || m.geometry.boundingSphere.radius * box.x < (o.bigCast || 9)) m.castShadow = m.userData.cast !== false; };
    let rt = null, a = null, b = null, c = null, d = null, n = 0, lastT = 0, slow = 0, count = 0, sum = 0; const sz = new T.Vector2(), par = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, stencilBuffer: false };
    const F = {
      bright: quad("uniform sampler2D t; uniform vec2 p; void main(){ vec3 s = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 k = vec2(float(i) - 1.5, mod(float(i), 2.0) * 2.0 - 1.0); s += texture2D(t, v + k * p).rgb; } s *= 0.25; float l = max(s.r, max(s.g, s.b)); gl_FragColor = vec4(s * smoothstep(0.86, 1.04, l), 1.0); }", { t: { value: null }, p: { value: new T.Vector2() } }),
      blur: quad("uniform sampler2D t; uniform vec2 p; void main(){ vec3 s = texture2D(t, v).rgb * 0.227; s += (texture2D(t, v + p * 1.38).rgb + texture2D(t, v - p * 1.38).rgb) * 0.316; s += (texture2D(t, v + p * 3.23).rgb + texture2D(t, v - p * 3.23).rgb) * 0.0703; gl_FragColor = vec4(s, 1.0); }", { t: { value: null }, p: { value: new T.Vector2() } }),
      mix: quad("uniform sampler2D t, g, h; uniform float k; void main(){ vec3 c = texture2D(t, v).rgb; vec3 b = texture2D(g, v).rgb * 0.6 + texture2D(h, v).rgb * 0.7; c = 1.0 - (1.0 - c) * (1.0 - clamp(b * k, 0.0, 1.0)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.16); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 1.07); vec2 q = v - 0.5; c *= 1.0 - dot(q, q) * 0.42; c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); }", { t: { value: null }, g: { value: null }, h: { value: null }, k: { value: o.bloom === undefined ? 0.55 : o.bloom } })
    };
    const pass = (f, target) => { renderer.setRenderTarget(target); raw(f.s, cam2); };
    function sizes() {
      renderer.getDrawingBufferSize(sz); if (rt && rt.width === sz.x && rt.height === sz.y) return; [rt, a, b, c, d].forEach((x) => x && x.dispose());
      rt = new T.WebGLMultisampleRenderTarget(sz.x, sz.y, par); rt.texture.encoding = renderer.outputEncoding; const w = Math.max(2, sz.x >> 2), h = Math.max(2, sz.y >> 2); a = new T.WebGLRenderTarget(w, h, par); b = new T.WebGLRenderTarget(w, h, par); c = new T.WebGLRenderTarget(w >> 1, h >> 1, par); d = new T.WebGLRenderTarget(w >> 1, h >> 1, par);
    }
    function composite(scene, cam) {
      sizes(); const was = renderer.shadowMap.autoUpdate; renderer.setRenderTarget(rt); raw(scene, cam); renderer.shadowMap.autoUpdate = false;
      F.bright.u.t.value = rt.texture; F.bright.u.p.value.set(1 / sz.x, 1 / sz.y); pass(F.bright, a);
      const bl = (x, y, w, h) => { F.blur.u.t.value = x.texture; F.blur.u.p.value.set(1 / w, 0); pass(F.blur, y); F.blur.u.t.value = y.texture; F.blur.u.p.value.set(0, 1 / h); pass(F.blur, x); };
      bl(a, b, a.width, a.height); F.blur.u.t.value = a.texture; F.blur.u.p.value.set(1 / a.width, 0); pass(F.blur, c); bl(c, d, c.width, c.height); bl(c, d, c.width * 0.6, c.height * 0.6);
      F.mix.u.t.value = rt.texture; F.mix.u.g.value = a.texture; F.mix.u.h.value = c.texture; pass(F.mix, null); renderer.shadowMap.autoUpdate = was;
    }
    const tc = new T.Vector3(), texel = (size * 2) / 1024;
    renderer.render = (s, cam) => {
      if (api.off || (s !== scene && !o.any) || renderer.getRenderTarget()) return raw(s, cam);
      const up = o.title && document.querySelector(o.title === true ? ".ftg-title:not(.hide)" : o.title); if (!up) still = 0; else if (still++ > 90) { lastT = performance.now(); return; } // the title picture covers the scene
      if (!o.ownSun && n++ % 24 === 0) scene.traverse(tag);
      if (shadowsOn && o.target) { const p = o.target(); if (p) { tc.set(Math.round(p.x / texel) * texel, Math.round(p.y / texel) * texel, Math.round(p.z / texel) * texel); sun.target.position.copy(tc); sun.position.copy(tc).add(off); sun.target.updateMatrixWorld(); } }
      clock.value = performance.now() / 1000; const now = performance.now(), dt = now - lastT; lastT = now;
      if (forced === null && level > 0 && dt < 180) { sum += dt; if (++count >= 50) { slow = sum / count > 24 ? slow + 1 : 0; sum = count = 0; if (slow >= 2) { slow = 0; level--; apply(); } } }
      if (level >= 3 && gl2 && !o.plain) composite(s, cam); else raw(s, cam);
    };
    let still = 0; const api = { off: false, get level() { return level; }, set bloom(v) { F.mix.u.k.value = v; }, retag: () => (n = 0) }; return api;
  }

  /* ---------- sculpted models from the art studio ---------- */
  const cache = {};
  function mesh(url, cb) {
    const e = cache[url] || (cache[url] = { wait: [], v: null }); if (e.v) return cb(e.v); e.wait.push(cb); if (e.wait.length > 1) return;
    fetch(url).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((buf) => {
      const h = new Uint32Array(buf, 0, 4), f = new Float32Array(buf, 16, 4), nv = h[1], ni = h[2], big = h[3]; let at = 32; const P = new Int16Array(buf, at, nv * 4); at += nv * 8; const N = new Int8Array(buf, at, nv * 4); at += nv * 4; const K = new Uint8Array(buf, at, nv * 4); at += nv * 4; const I = big ? new Uint32Array(buf, at, ni) : new Uint16Array(buf, at, ni);
      const p = new Float32Array(nv * 3), q = new Float32Array(nv * 3), c = new Float32Array(nv * 3), u = new Float32Array(nv); for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { p[i * 3 + k] = P[i * 4 + k] / 32767 * f[3] + f[k]; q[i * 3 + k] = N[i * 4 + k] / 127; c[i * 3 + k] = LIN ? Math.pow(K[i * 4 + k] / 255, 2.2) : K[i * 4 + k] / 255; } u[i] = K[i * 4 + 3] / 255; }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("normal", new T.BufferAttribute(q, 3)); g.setAttribute("color", new T.BufferAttribute(c, 3)); g.setAttribute("aFur", new T.BufferAttribute(u, 1)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
      e.v = g; e.wait.forEach((x) => x(g));
    }).catch(() => {});
  }
  const model = (g, o) => new T.Mesh(g, new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.55, metalness: 0 }, o)));
  /* shells of fur over a model that has soft patches marked by the studio */
  const furMats = {};
  function furry(g, o = {}) {
    const group = new T.Group(), base = model(g, { roughness: 0.9 }), L = o.layers === undefined ? 12 : o.layers, len = o.len || 0.06, den = o.density || 34; group.add(base);
    for (let i = 1; i <= L; i++) {
      const k = i / L, id = [i, L, len, den].join(); let m = furMats[id]; if (!m) { m = furMats[id] = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aFur; varying vec3 fP; varying float fA;").replace("#include <begin_vertex>", `#include <begin_vertex>\nfP = position; fA = aFur; transformed += normal * ${(len * k).toFixed(4)} * aFur; transformed.y -= ${(len * 0.35 * k * k).toFixed(4)} * aFur;`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 fP; varying float fA;\nvec3 fH(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }").replace("#include <map_fragment>", `#include <map_fragment>\n if (fA < 0.08) discard; vec3 q = fP * ${den.toFixed(1)}, ce = floor(q), h = fH(ce + 91.0); float r = length(q - ce - 0.5 - (h - 0.5) * 0.5); if (r > (1.0 - ${k.toFixed(3)} / (0.45 + 0.55 * h.y)) * 0.86) discard; diffuseColor.rgb *= ${(0.72 + 0.42 * k).toFixed(3)} + (h.z - 0.5) * 0.18;`);
      }; m.customProgramCacheKey = () => "fur" + id; }
      const s = new T.Mesh(g, m); s.userData.cast = false; s.userData.shell = true; s.visible = LV > 1; group.add(s);
    }
    if (L) base.material.color.setScalar(0.86); return group;
  }
  /* mottled colour and fine grain for big plain areas of ground, so they don't look flat */
  function detail(m, o = {}) {
    const s = (o.scale || 1).toFixed(3), a = (o.amt || 0.2).toFixed(3); m.onBeforeCompile = (q) => {
      q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 dW;").replace("#include <begin_vertex>", "#include <begin_vertex>\ndW = (modelMatrix * vec4(position, 1.0)).xyz;");
      q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 dW; float dh(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); } float dn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dh(i), dh(i + vec2(1, 0)), f.x), mix(dh(i + vec2(0, 1)), dh(i + vec2(1, 1)), f.x), f.y); }")
        .replace("#include <color_fragment>", `#include <color_fragment>\n vec2 dp = dW.xz * ${s}; float df = 1.0 - smoothstep(0.02, 0.12, fwidth(dp.x) * 3.0); diffuseColor.rgb *= 1.0 + ${a} * ((dn(dp * 0.45) + dn(dp * 1.3) * 0.6 + dn(dp * vec2(4.1, 3.7)) * 0.4 - 1.0) + (dn(dp * vec2(19.0, 7.0)) - 0.5) * 0.9 * df);`);
    }; m.customProgramCacheKey = () => "detail" + s + a; return m;
  }
  /* moving water: ripples that catch the sun, with paler crests */
  function water(m, o = {}) {
    const s = (o.scale || 1).toFixed(3); m.flatShading = false; m.onBeforeCompile = (q) => { q.uniforms.wT = clock;
      q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 dW;").replace("#include <begin_vertex>", "#include <begin_vertex>\ndW = (modelMatrix * vec4(position, 1.0)).xyz;");
      q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 dW; uniform float wT; float wv(vec2 p){ return sin(p.x * 1.1 + sin(p.y * 0.9 + wT * 0.7) * 1.5 + wT * 0.8) * 0.5 + sin(p.y * 1.7 - p.x * 0.6 + sin(p.x * 1.3 - wT * 0.5) * 1.4) * 0.35; }")
        .replace("#include <map_fragment>", `vec2 wp = dW.xz * ${s}; float wh = wv(wp), wf = 1.0 - smoothstep(0.1, 0.5, fwidth(wp.x) + fwidth(wp.y)); diffuseColor.rgb = mix(diffuseColor.rgb * (0.9 + 0.22 * wh), vec3(0.85, 0.97, 1.0), smoothstep(0.7, 0.82, wh) * 0.45 * wf);`)
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{ float e = 0.12; vec3 wn = normalize(vec3(-(wv(wp + vec2(e, 0.0)) - wh) / e * 0.16 * wf, 1.0, -(wv(wp + vec2(0.0, e)) - wh) / e * 0.16 * wf)); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }"); }; m.customProgramCacheKey = () => "water" + s; return m;
  }
  /* plain boxes get soft bevelled edges that catch the light, and coarse round shapes get enough sides to look round */
  const bevel = (w, h, d, r) => { const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, S = [w, h, d], v = [0, 0, 0], o = [0, 0, 0], q = [0, 0, 0];
    for (let i = 0; i < p.count; i++) { v[0] = p.getX(i); v[1] = p.getY(i); v[2] = p.getZ(i); for (let k = 0; k < 3; k++) o[k] = Math.abs(v[k]) > 0.4 ? Math.sign(v[k]) : 0; const l = Math.hypot(...o); for (let k = 0; k < 3; k++) { o[k] /= l; q[k] = Math.sign(v[k]) * (S[k] / 2 - r) + o[k] * r; }
      const f = i >> 4, a = f < 2 ? 2 : 0, b = f === 2 || f === 3 ? 2 : 1, su = uv.getX(i) - 0.5, sv = uv.getY(i) - 0.5; uv.setXY(i, 0.5 + su / v[a] * (q[a] / S[a]), 0.5 + sv / v[b] * (q[b] / S[b])); p.setXYZ(i, ...q); n.setXYZ(i, ...o); }
    return g; };
  let soft = false;
  function soften() {
    if (soft) return; soft = true;
    const Box = T.BoxGeometry, Cyl = T.CylinderGeometry, Con = T.ConeGeometry, Sph = T.SphereGeometry;
    T.BoxGeometry = T.BoxBufferGeometry = function (w = 1, h = 1, d = 1, ...seg) { const m = Math.min(w, h, d); return seg.length || m < 0.05 ? new Box(w, h, d, ...seg) : bevel(w, h, d, Math.min(m * 0.22, 0.1)); };
    T.CylinderGeometry = T.CylinderBufferGeometry = function (a = 1, b = 1, h = 1, n = 8, ...r) { return new Cyl(a, b, h, n > 5 && Math.max(a, b) > 0.05 ? Math.max(n, 18) : n, ...r); };
    T.ConeGeometry = T.ConeBufferGeometry = function (a = 1, h = 1, n = 8, ...r) { return new Con(a, h, n > 5 && a > 0.08 ? Math.max(n, 18) : n, ...r); };
    T.SphereGeometry = T.SphereBufferGeometry = function (r = 1, n = 8, m = 6, ...q) { return r < 0.1 || q.length || n >= 20 ? new Sph(r, n, m, ...q) : new Sph(r, Math.max(n, 18), Math.max(m, 13)); };
  }
  /* many copies of one model drawn together: at = [[x, y, z, size, turn, colour], ...] */
  function scatter(url, at, o = {}) {
    const group = new T.Group(); mesh(url, (g) => {
      const im = new T.InstancedMesh(g, model(g, Object.assign({ roughness: 0.95 }, o)).material, at.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), c = new T.Color();
      at.forEach(([x, y, z, s, r, k], i) => { q.setFromAxisAngle(up, r || 0); im.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), q, new T.Vector3(s, s, s))); if (k) { c.set(k); if (LIN) c.convertSRGBToLinear(); im.setColorAt(i, c); } });
      im.receiveShadow = true; im.castShadow = !!o.cast; im.userData.cast = !!o.cast; im.frustumCulled = false; group.add(im);
    }); return group;
  }
  function sky(stops, o = {}) {
    const c = document.createElement("canvas"); c.width = o.w || 1024; c.height = o.h || 1024; const g = c.getContext("2d"), q = g.createLinearGradient(0, 0, 0, c.height); stops.forEach(([p, k]) => q.addColorStop(p, k)); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height);
    if (o.stars) for (let i = 0; i < o.stars; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.7})`; const r = 0.5 + Math.random() ** 4 * 2; g.beginPath(); g.arc(Math.random() * c.width, Math.random() * c.height * (o.low || 0.8), r, 0, 7); g.fill(); }
    if (o.sun) { const [x, y, r, k] = o.sun, s = g.createRadialGradient(x * c.width, y * c.height, 0, x * c.width, y * c.height, r * c.width); s.addColorStop(0, k); s.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = s; g.fillRect(0, 0, c.width, c.height); }
    return new T.CanvasTexture(c);
  }
  window.FTGLook = { init, soften, mesh, model, furry, sky, detail, water, scatter };
})();
