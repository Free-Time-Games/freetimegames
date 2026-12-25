/* Splatypus effects: paint drops, sparks, confetti, bubbles, wall splats, beams, warning rings and damage numbers.
   Each kind is drawn all at once, so hundreds of drops cost almost nothing. */
"use strict";
const FX = (() => {
  const quad = new THREE.PlaneGeometry(2, 2), inst = (max, attrs) => { const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute("position", quad.attributes.position); const o = {}; for (const [k, n] of attrs) { o[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); o[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, o[k]); } g.instanceCount = 0; return { g, o }; };
  const pre = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
  const add = (g, m, ro) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = ro; scene.add(q); return q; };

  /* ---------- round things that face you ---------- */
  const SMAX = 1100, sp = inst(SMAX, [["iP", 4], ["iV", 4], ["iC", 4]]); let sn = 0;
  add(sp.g, new THREE.ShaderMaterial(Object.assign({ uniforms: U,
    vertexShader: `uniform float uT; attribute vec4 iP,iV,iC; varying vec2 v; varying vec4 vC; varying float vK; varying vec3 vW,vR,vU; void main(){ v=position.xy; vC=iC; vK=floor(iV.w); float st=length(iV.xyz); vec3 f=normalize(cameraPosition-iP.xyz), r=normalize(cross(vec3(0.,1.,0.),f)), u=cross(f,r); float near=distance(cameraPosition,iP.xyz); vec2 q=position.xy*iP.w*smoothstep(iP.w*.9,iP.w*2.6+.25,near);
      if(vK>1.5&&vK<2.5){ float a=iV.x+uT*iV.y; r=vec3(cos(a),sin(a*.7)*.6,sin(a)); u=normalize(vec3(sin(a*1.3),cos(a),.4)); q.y*=.55; }
      else if(st>.001){ vec3 d=iV.xyz/st; vec3 s=normalize(cross(d,f)); u=d; r=s; q.y*=1.+st; q.x/=sqrt(1.+st*.6); }
      vR=r; vU=u; vec3 w=iP.xyz+r*q.x+u*q.y; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `varying vec2 v; varying vec4 vC; varying float vK; varying vec3 vW,vR,vU; ${GL_COMMON}${GL_LIT}
      void main(){ float d=dot(v,v); vec3 F=normalize(cameraPosition-vW);
        if(vK<.5){ if(d>1.) discard; vec3 N=normalize(vR*v.x+vU*v.y+F*sqrt(1.-d)); vec3 c=lit(vC.rgb*.8,N,F,.9,1.,1.)+vC.rgb*.16; gl_FragColor=vec4(fogit(c,vW),1.)*1.; }
        else if(vK<1.5){ float a=pow(max(0.,1.-sqrt(d)),2.)*vC.a; gl_FragColor=vec4(vC.rgb*a*2.,0.); }
        else if(vK<2.5){ gl_FragColor=vec4(vC.rgb*(uSky*.8+uSunC*.6),1.)*vC.a; }
        else if(vK<3.5){ if(d>1.) discard; float e=smoothstep(.55,.98,d); float h=smoothstep(.16,.0,length(v-vec2(-.38,.42)))+.6*smoothstep(.09,.0,length(v-vec2(.4,-.42))); gl_FragColor=vec4(vC.rgb*e*.8+h*1.2,e*.28+.05)*vC.a; }
        else if(vK<4.5){ float n=texture2D(tN,v*.16+vC.rg+vW.xz*.05).x; float a=smoothstep(1.,.15,sqrt(d)+(n-.5)*.9)*vC.a; gl_FragColor=vec4(vC.rgb*(uSky*.6+uSunC*.55)*a,a); }
        else if(vK<5.5){ float an=atan(v.y,v.x), r=length(v); float s=step(r,.42+.5*pow(.5+.5*cos(an*5.+1.57),1.6)); gl_FragColor=vec4(vC.rgb*1.5,1.)*s*vC.a; }
        else if(vK<6.5){ vec2 q=v*vec2(1.12,1.05); q.y-=sqrt(abs(q.x))*.45; float s=step(dot(q,q),.62); gl_FragColor=vec4(vC.rgb*1.4,1.)*s*vC.a; }
        else { float r=sqrt(d); float a=smoothstep(1.,.93,r)*smoothstep(.93-vC.a*.4,.95-vC.a*.2,r); gl_FragColor=vec4(vC.rgb*1.6*a,a*.4)*min(1.,vC.a*2.); } }` }, pre)), 20);
  const S0 = (x, y, z, s, vx, vy, vz, k, r, g, b, a) => { if (sn >= SMAX) return; const i = sn++ * 4, p = sp.o.iP.array, v = sp.o.iV.array, c = sp.o.iC.array; p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = s; v[i] = vx; v[i + 1] = vy; v[i + 2] = vz; v[i + 3] = k + 0.1; c[i] = r; c[i + 1] = g; c[i + 2] = b; c[i + 3] = a; };

  /* ---------- particles with a life of their own ---------- */
  const PMAX = 800, parts = []; let pool = [];
  const part = (o) => { if (parts.length >= PMAX * GFX.fx) return null; const p = pool.pop() || {}; p.x = o.x; p.y = o.y; p.z = o.z; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.s = o.s || 0.1; p.s1 = o.s1 ?? 0; p.g = o.g ?? 12; p.k = o.k || 0; p.t = 0; p.T = o.T || 0.8; p.c = o.c || PC.pink; p.a = o.a ?? 1; p.drag = o.drag || 0; p.land = !!o.land; p.st = o.st ?? 0.05; p.sp = o.sp || 0; parts.push(p); return p; };

  /* ---------- wall splats ---------- */
  const DMAX = 240, dg = quad.clone(), dC = new THREE.InstancedBufferAttribute(new Float32Array(DMAX * 4), 4); dg.setAttribute("iC", dC); let dn = 0;
  const dMesh = new THREE.InstancedMesh(dg, new THREE.ShaderMaterial({ uniforms: U, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: "attribute vec4 iC; varying vec2 v; varying vec4 vC; varying vec3 vW,vN,vR,vU; void main(){ v=position.xy; vC=iC; vec4 w=instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(instanceMatrix[2].xyz); vR=normalize(instanceMatrix[0].xyz); vU=normalize(instanceMatrix[1].xyz); gl_Position=projectionMatrix*viewMatrix*w; }",
    fragmentShader: `varying vec2 v; varying vec4 vC; varying vec3 vW,vN,vR,vU; uniform sampler2D tSplat; ${GL_COMMON}${GL_LIT} void main(){ float k=floor(vC.a+.5); vec2 o=vec2(mod(k,4.),floor(k/4.)), u=(o+clamp(v*.5+.5,.01,.99))*.25; vec4 s=texture2D(tSplat,u); if(s.r<.5) discard; float e=.004; vec2 d=vec2(texture2D(tSplat,u+vec2(e,0.)).g-texture2D(tSplat,u-vec2(e,0.)).g,texture2D(tSplat,u+vec2(0.,e)).g-texture2D(tSplat,u-vec2(0.,e)).g); vec3 N=normalize(vN-vR*d.x*2.5-vU*d.y*2.5); gl_FragColor=vec4(fogit(lit(vC.rgb*.74,N,normalize(cameraPosition-vW),.85,.75,1.)+vC.rgb*.05,vW),1.); }` }), DMAX);
  dMesh.count = 0; dMesh.frustumCulled = false; scene.add(dMesh); const M4 = new THREE.Matrix4(), ax = V(), ay = V(), az = V();

  /* ---------- beams ---------- */
  const BMAX = 90, bm = inst(BMAX, [["iA", 4], ["iB", 4], ["iC", 4]]); let bn = 0;
  add(bm.g, new THREE.ShaderMaterial(Object.assign({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: "attribute vec4 iA,iB,iC; varying vec2 v; varying vec4 vC; varying float vL,vK; void main(){ v=position.xy; vC=iC; float t=position.y*.5+.5; vec3 p=mix(iA.xyz,iB.xyz,t), d=normalize(iB.xyz-iA.xyz), s=normalize(cross(d,cameraPosition-p)); vL=length(iB.xyz-iA.xyz)*t; vK=iB.w; gl_Position=projectionMatrix*viewMatrix*vec4(p+s*position.x*iA.w,1.); }",
    fragmentShader: `varying vec2 v; varying vec4 vC; varying float vL,vK; uniform float uT; uniform sampler2D tN; void main(){ float x=abs(v.x); vec3 c=vC.rgb;
      if(vK>.5){ float h=v.x*.42+.5+sin(vL*3.-uT*26.)*.05; vec3 rb=clamp(abs(fract(h+vec3(0.,.67,.33))*6.-3.)-1.,0.,1.); float n=texture2D(tN,vec2(vL*.12-uT*2.2,v.x*.2)).x; float a=smoothstep(1.,.75,x+n*.25-.1); gl_FragColor=vec4(mix(rb,vec3(1.),smoothstep(.4,0.,x)*.55)*(1.1+n*.8)*a,a*.8)*vC.a; }
      else { float a=smoothstep(1.,0.,x); gl_FragColor=vec4((c*a+vec3(1.)*pow(a,6.))*1.7,a*.25)*vC.a; } }` }, pre)), 21);

  /* ---------- rings and warning circles on the ground ---------- */
  const RMAX = 40, rg = inst(RMAX, [["iP", 4], ["iC", 4], ["iK", 2]]), rings = []; let rn = 0;
  add(rg.g, new THREE.ShaderMaterial(Object.assign({ uniforms: U, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    vertexShader: "attribute vec4 iP,iC; attribute vec2 iK; varying vec2 v,vK; varying vec4 vC; void main(){ v=position.xy; vC=iC; vK=iK; gl_Position=projectionMatrix*viewMatrix*vec4(iP.xyz+vec3(position.x,0.,position.y)*iP.w,1.); }",
    fragmentShader: `varying vec2 v,vK; varying vec4 vC; uniform float uT; void main(){ float r=length(v); if(r>1.) discard; float a; if(vK.x<.5) a=smoothstep(.72,.95,r)*smoothstep(1.,.96,r); else { float e=smoothstep(.93,.96,r); float f=step(r,vK.y)*.45; float st=step(.5,fract((v.x+v.y)*4.-uT*.7))*.16; a=max(e,f+st); } gl_FragColor=vec4(vC.rgb*1.5*a,a*.75)*vC.a; }` }, pre)), 12);

  /* ---------- damage numbers ---------- */
  const NMAX = 140, nm = inst(NMAX, [["iP", 4], ["iC", 4], ["iK", 3]]), nums = []; let nn = 0;
  const ntex = (() => { const c = document.createElement("canvas"); c.width = 640; c.height = 64; const t = new THREE.CanvasTexture(c); t.draw = () => { const g = c.getContext("2d"); g.clearRect(0, 0, 640, 64); g.font = '50px "Bagel Fat One",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 12; g.lineJoin = "round"; for (let i = 0; i < 10; i++) { g.strokeStyle = "#f00"; g.strokeText(i, 32 + i * 64, 34); g.fillStyle = "#ff0"; g.fillText(i, 32 + i * 64, 34); } t.needsUpdate = true; }; t.draw(); return t; })();
  add(nm.g, new THREE.ShaderMaterial(Object.assign({ uniforms: { t: { value: ntex } }, vertexShader: "attribute vec4 iP,iC; attribute vec3 iK; varying vec2 v; varying vec4 vC; void main(){ v=vec2((iK.x+position.x*.46+.5)*.1,position.y*.5+.5); vC=iC; vec4 p=viewMatrix*vec4(iP.xyz,1.); p.xy+=vec2(position.x*.5+iK.y,position.y*.55)*iP.w; p.z+=.5; gl_Position=projectionMatrix*p; }", fragmentShader: "varying vec2 v; varying vec4 vC; uniform sampler2D t; void main(){ vec4 s=texture2D(t,v); float a=s.a*vC.a; if(a<.02) discard; gl_FragColor=vec4(mix(vec3(.02,.01,.06),vC.rgb*1.25,s.g)*a,a); }" }, pre, { depthTest: false })), 30);

  const tmpC = new THREE.Color(), jit = (n) => (Math.random() - 0.5) * n; let budget = 0;
  return {
    sprite: S0, part, parts, redraw: () => ntex.draw(),
    ball(p, s, v, col, k = 0) { const st = v ? 0.018 : 0; S0(p.x, p.y, p.z, s, v ? v.x * st : 0, v ? v.y * st : 0, v ? v.z * st : 0, k, col.r, col.g, col.b, 1); },
    glow(p, s, col, a = 1) { S0(p.x, p.y, p.z, s, 0, 0, 0, 1, col.r, col.g, col.b, a); },
    burst(p, n, col, o = {}) { // paint flying everywhere
      n = Math.ceil(n * GFX.fx); const sp0 = o.v || 6; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = Math.random() * 1.6 - 0.45, k = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))), v = sp0 * (0.35 + Math.random() * 0.8); part({ x: p.x + jit(0.2), y: p.y + jit(0.2), z: p.z + jit(0.2), vx: Math.cos(a) * k * v + (o.dx || 0), vy: u * v + (o.up ?? 2.2), vz: Math.sin(a) * k * v + (o.dz || 0), s: (o.s || 0.1) * (0.5 + Math.random()), c: Array.isArray(col) ? pick(col) : col, T: 1.6, land: o.land !== false, g: 15 }); }
    },
    spark(p, n, col, o = {}) { n = Math.ceil(n * GFX.fx); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = Math.random() * 2 - 1, k = Math.sqrt(1 - u * u), v = (o.v || 5) * (0.3 + Math.random()); part({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * k * v, vy: u * v + (o.up || 0), vz: Math.sin(a) * k * v, s: (o.s || 0.16) * (0.5 + Math.random()), c: Array.isArray(col) ? pick(col) : col, T: (o.T || 0.5) * (0.6 + Math.random() * 0.6), k: o.k ?? 1, g: o.g ?? 3, drag: o.drag ?? 2.5, sp: o.sp || 0, st: o.k > 1 ? 0 : 0.05 }); } },
    confetti(p, n = 30, v = 7) { n = Math.ceil(n * GFX.fx); for (let i = 0; i < n; i++) { const a = Math.random() * TAU; part({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * Math.random() * v, vy: 3 + Math.random() * v, vz: Math.sin(a) * Math.random() * v, s: 0.07 + Math.random() * 0.06, s1: 0.06, c: PC[pick(RAINBOW)], k: 2, T: 1.5 + Math.random(), g: 6, drag: 1.6, sp: 4 + Math.random() * 8 }); } },
    puff(p, n, col, s = 0.6, v = 1.5) { for (let i = 0; i < Math.ceil(n * GFX.fx); i++) part({ x: p.x + jit(s), y: p.y + jit(s * 0.5) + 0.2, z: p.z + jit(s), vx: jit(v * 2), vy: Math.random() * v, vz: jit(v * 2), s: s * 0.5, s1: s * 1.4, c: col, k: 4, T: 0.7 + Math.random() * 0.4, g: -0.4, drag: 2, a: 0.55 }); },
    wall(p, n, r, col) {
      const i = dn++ % DMAX; az.copy(n).normalize(); ax.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).cross(az).normalize(); if (Math.abs(az.y) < 0.4 && Math.random() < 0.6) { ax.set(0, 1, 0).cross(az).normalize(); } ay.crossVectors(az, ax); if (Math.abs(az.y) < 0.4 && ay.y > 0) { ax.negate(); ay.negate(); }
      M4.makeBasis(ax, ay, az).scale(RA.set(r, r * (Math.abs(az.y) < 0.4 ? 1.25 : 1), 1)); M4.setPosition(p.x + az.x * 0.025, p.y + az.y * 0.025, p.z + az.z * 0.025); dMesh.setMatrixAt(i, M4); const c = dC.array; c[i * 4] = col.r; c[i * 4 + 1] = col.g; c[i * 4 + 2] = col.b; c[i * 4 + 3] = Math.abs(az.y) < 0.4 && Math.random() < 0.5 ? 12 + Math.floor(Math.random() * 4) : Math.floor(Math.random() * 12); dMesh.count = Math.min(DMAX, dn); dMesh.instanceMatrix.needsUpdate = dC.needsUpdate = true;
    },
    /* paint landing on something: ground paint, or a wall splat */
    splatAt(p, n, r, col, team = 1, dir) { const hs = HIT.s && HIT.p.distanceToSquared(p) < 0.04 ? HIT.s : null, wr = hs && n.y < 0.5 ? (hs.soft ? 0 : hs.t ? Math.min(r, hs.r * 0.8) : r) : r; if (n.y > 0.5) { const got = PNT.add(p.x, p.z, r, col, team, dir ? Math.atan2(-dir.x, dir.z) : undefined, dir && Math.abs(dir.y) < 0.35 && Math.random() < 0.5); if (GS && n.y > 0.5) this.wall(p, n, r * 1.2, col); return got; } if (wr > 0.05) this.wall(p, n, wr * 1.35, col); if (p.y - W.h(p.x + n.x * 0.4, p.z + n.z * 0.4) < 1.6) return PNT.add(p.x + n.x * 0.5, p.z + n.z * 0.5, r * 0.8, col, team); return 0; },
    clearWalls() { dn = 0; dMesh.count = 0; parts.length = 0; rings.length = 0; nums.length = 0; },
    beam(a, b, w, col, al = 1, rainbow = false) { if (bn >= BMAX) return; const i = bn++ * 4, A = bm.o.iA.array, B0 = bm.o.iB.array, C = bm.o.iC.array; A[i] = a.x; A[i + 1] = a.y; A[i + 2] = a.z; A[i + 3] = w; B0[i] = b.x; B0[i + 1] = b.y; B0[i + 2] = b.z; B0[i + 3] = rainbow ? 1 : 0; C[i] = col.r; C[i + 1] = col.g; C[i + 2] = col.b; C[i + 3] = al; },
    zaps: [], zap(a, b, col, w = 0.12, T0 = 0.22) { this.zaps.push({ a: a.clone(), b: b.clone(), c: col, w, t: 0, T: T0, s: Math.random() * 99 }); },
    ring(p, r0, r1, T0, col, o = {}) { const q = Object.assign({ x: p.x, y: p.y + 0.12, z: p.z, r0, r1, t: 0, T: T0, c: col, warn: false }, o); rings.push(q); return q; },
    num(p, n, col, big = 0) { if (nums.length > 40) nums.shift(); nums.push({ x: p.x + jit(0.5), y: p.y, z: p.z + jit(0.5), n: String(Math.max(1, Math.round(n))), c: col, t: 0, b: big }); },
    update(dt) {
      budget = 7;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.t += dt; let dead = p.t >= p.T; if (!dead) { p.vy -= p.g * dt; if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.vz *= k; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
        if (!dead && p.land && p.vy < 0) { const h = W.ground(p.x, p.z, p.y + 0.6, 0); if (p.y < h && h > -50) { if (budget > 0 && p.s > 0.05) { budget--; PNT.add(p.x, p.z, p.s * 2.4 + 0.1, p.c, 1); } dead = true; } }
        if (dead) { pool.push(p); parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
        const f = p.t / p.T, s = p.k === 0 ? p.s * (p.land ? 1 : 1 - f) : lerp(p.s, p.s1, p.k === 4 ? Math.sqrt(f) : f); const a = p.a * (p.k === 4 ? (1 - f) * (1 - f) : p.k === 1 ? 1 : f > 0.7 ? (1 - f) / 0.3 : 1);
        if (p.k === 2) S0(p.x, p.y, p.z, s, p.T * 7, p.sp, 0, 2, p.c.r, p.c.g, p.c.b, a); else S0(p.x, p.y, p.z, s, p.vx * p.st, p.vy * p.st, p.vz * p.st, p.k, p.c.r, p.c.g, p.c.b, a);
      }
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; if (r.t >= r.T || r.off) { rings.splice(i, 1); continue; } if (rn >= RMAX) continue; const f = r.t / r.T, k = rn * 4, P0 = rg.o.iP.array, C = rg.o.iC.array, K = rg.o.iK.array; if (r.at) { r.x = r.at.x; r.z = r.at.z; r.y = (r.at.y || 0) + 0.12; } P0[k] = r.x; P0[k + 1] = r.y; P0[k + 2] = r.z; P0[k + 3] = r.warn ? r.r1 * backOut(Math.min(1, f * 5)) : lerp(r.r0, r.r1, 1 - (1 - f) * (1 - f)); C[k] = r.c.r; C[k + 1] = r.c.g; C[k + 2] = r.c.b; C[k + 3] = r.warn ? 1 : 1 - f; K[rn * 2] = r.warn ? 1 : 0; K[rn * 2 + 1] = f; rn++; }
      for (let i = this.zaps.length - 1; i >= 0; i--) { const z = this.zaps[i]; z.t += dt; if (z.t > z.T) { this.zaps.splice(i, 1); continue; } const n = 5, al = 1 - z.t / z.T; let a = z.a; for (let k = 1; k <= n; k++) { const b = RD.copy(z.a).lerp(z.b, k / n); if (k < n) { const w = z.a.distanceTo(z.b) * 0.1, q = Math.floor(z.t * 40) + z.s; b.x += (nz2(k * 3.1, q) - 0.5) * w * 2; b.y += (nz2(k * 5.3, q + 9) - 0.5) * w * 2; b.z += (nz2(k * 7.7, q + 5) - 0.5) * w * 2; } const e = b.clone(); this.beam(a, e, z.w, z.c, al); a = e; } }
      for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i]; n.t += dt; if (n.t > 0.75) { nums.splice(i, 1); continue; } const d = Math.hypot(n.x - camera.position.x, n.y - camera.position.y, n.z - camera.position.z), s = clamp(d * 0.034, 0.22, 1.5) * (1 + n.b * 0.55) * (n.t < 0.12 ? backOut(n.t / 0.12) : 1); for (let j = 0; j < n.n.length && nn < NMAX; j++) { const k = nn * 4, P0 = nm.o.iP.array, C = nm.o.iC.array, K = nm.o.iK.array; P0[k] = n.x; P0[k + 1] = n.y + n.t * 1.3; P0[k + 2] = n.z; P0[k + 3] = s; C[k] = n.c.r; C[k + 1] = n.c.g; C[k + 2] = n.c.b; C[k + 3] = n.t > 0.5 ? (0.75 - n.t) / 0.25 : 1; K[nn * 3] = +n.n[j]; K[nn * 3 + 1] = (j - (n.n.length - 1) / 2) * 0.62; nn++; } }
    },
    /* send everything drawn this frame to the graphics chip */
    flush() { for (const [k, n] of [[sp, sn], [bm, bn], [rg, rn], [nm, nn]]) { k.g.instanceCount = n; if (n) for (const a in k.o) { const q = k.o[a]; q.updateRange.offset = 0; q.updateRange.count = n * q.itemSize; q.needsUpdate = true; } } sn = bn = rn = nn = 0; },
  };
})();
