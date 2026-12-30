// なめらかな形づくりの道具(ボス用・2026-12-30)。金属は光り・目は光り・ゼリーは すける ように見える。
//   使い方: const k = new Kata(); k.ball(r, 色, {p,r,s,m}) …; k.mesh(mat)
//   m = 質感: 0 ふつう / 1 金属 / 2 光る / 3 ゼリー(ふちが 明るく 中が こい)
//   o = { p 位置, r 回転, s のばす, d むき(+y が この向きに), m 質感, shade 下の暗さ(0〜1), n こまかさ, two: true なら 左右に 1つずつ(x を ひっくり返す) }
import * as THREE from '../../vendor/three/build/three.module.js';
import { bendy } from './core.js';
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _d = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), _c = new THREE.Color();
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

export class Kata {
  constructor() { this.g = []; }
  put(geo, color, o = {}) {
    if (o.two) { const p = o.p || [0, 0, 0], r = o.r || [0, 0, 0], d = o.d; for (const s of [-1, 1]) this.put(geo, color, Object.assign({}, o, { two: false, flip: s, p: [p[0] * s, p[1], p[2]], r: [r[0], r[1] * s, r[2] * s], d: d && [d[0] * s, d[1], d[2]] })); return this; }
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = o.p || [0, 0, 0], r = o.r || [0, 0, 0], s = o.s == null ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s;
    _q.setFromEuler(_e.set(r[0], r[1], r[2])); if (o.d) _q.premultiply(_q2.setFromUnitVectors(UP, _d.set(o.d[0], o.d[1], o.d[2]).normalize()));
    _m.compose(_p.set(p[0], p[1], p[2]), _q, _s.set(s[0], s[1], s[2])); g.applyMatrix4(_m);
    const P = g.attributes.position, n = P.count, col = new Float32Array(n * 3), am = new Float32Array(n).fill(o.m || 0); let y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { const y = P.getY(i); if (y < y0) y0 = y; if (y > y1) y1 = y; } _c.set(color); const sh = o.shade == null ? (o.m === 2 ? 1 : 0.62) : o.shade, sp = Math.max(1e-5, y1 - y0);
    for (let i = 0; i < n; i++) { const k = sh + (1 - sh) * ((P.getY(i) - y0) / sp); col[i * 3] = _c.r * k; col[i * 3 + 1] = _c.g * k; col[i * 3 + 2] = _c.b * k; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aM', new THREE.BufferAttribute(am, 1)); g.deleteAttribute('uv'); this.g.push(g); return this;
  }
  ball(r, c, o = {}) { const n = o.n || 13; return this.put(new THREE.SphereGeometry(r, n, Math.round(n * 0.65)), c, o); }
  // 半分の球(かぶと・かたあて)。cut = どこまで(0〜1。0.5 = 半分)
  dome(r, c, o = {}) { const n = o.n || 16; return this.put(new THREE.SphereGeometry(r, n, Math.round(n * 0.4), 0, 6.2832, 0, Math.PI * (o.cut || 0.5)), c, o); }
  tube(rt, rb, h, c, o = {}) { return this.put(new THREE.CylinderGeometry(rt, rb, h, o.n || 10, 1, !!o.open), c, o); }
  // a から b への 棒
  bone(a, b, ra, rb, c, o = {}) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return this.tube(rb, ra, Math.hypot(...d), c, Object.assign({}, o, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], d })); }
  ring(r, t, c, o = {}) { return this.put(new THREE.TorusGeometry(r, t, 5, o.n || 18), c, o); }
  gem(r, c, o = {}) { return this.put(new THREE.IcosahedronGeometry(r, 0), c, Object.assign({ m: 2 }, o)); }
  // 角を おとした 箱
  box(w, h, d, c, o = {}) { const b = Math.min(o.b == null ? 0.08 : o.b, w * 0.45, h * 0.45, d * 0.45), s = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -(d - 2 * b) / 2); return this.put(g, c, o); }
  // 平らな 板(点の ならび pts [x,y])を 厚み d で
  ita(pts, d, c, o = {}) { const s = new THREE.Shape(); pts.forEach((q, i) => (i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1]))); const b = o.b == null ? 0.05 : o.b, g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 1, steps: 1, curveSegments: 4 }); g.translate(0, 0, -d / 2); return this.put(g, c, o); }
  // まわして作る形(つぼ・どう): pts [半径, 高さ]
  rokuro(pts, c, o = {}) { return this.put(new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(q[0], q[1])), o.n || 16), c, o); }
  // まがった 先細り(角・しっぽ・つめ): pts を なめらかに つなぐ。r0 → r1。band = しま もようの色
  tsuno(pts, r0, r1, c, o = {}) {
    const cv = new THREE.CatmullRomCurve3(pts.map(V)), N = Math.min(8, o.seg || 7), R = Math.min(7, o.n || 7), fr = cv.computeFrenetFrames(N, false), pos = [], nor = [], idx = [], at = (i) => { const u = i / N; return (r0 + (r1 - r0) * Math.pow(u, o.pw || 1)) * (o.fushi && i % 2 ? 1 + o.fushi : 1); };
    for (let i = 0; i <= N; i++) { const q = cv.getPointAt(i / N), r = Math.max(0.001, at(i)); for (let j = 0; j < R; j++) { const a = j / R * 6.2832, x = Math.cos(a), y = Math.sin(a), nx = fr.normals[i].x * x + fr.binormals[i].x * y, ny = fr.normals[i].y * x + fr.binormals[i].y * y, nz = fr.normals[i].z * x + fr.binormals[i].z * y; pos.push(q.x + nx * r, q.y + ny * r, q.z + nz * r); nor.push(nx, ny, nz); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * R + j, b = i * R + (j + 1) % R; idx.push(a, b, a + R, b, b + R, a + R); }
    const mk = (sx) => { const g = new THREE.BufferGeometry(), P = pos.slice(), Q = nor.slice(); if (sx < 0) for (let i = 0; i < P.length; i += 3) { P[i] *= -1; Q[i] *= -1; } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); const I = idx.slice(); if (sx < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(I); return g; };
    const q = Object.assign({}, o, { two: false }); if (o.two) { this.put(mk(1), c, q); this.put(mk(-1), c, q); } else this.put(mk(1), c, q); return this;
  }
  // 布・まく: f(u,v) → [x,y,z](u,v 0〜1)。うらからも 見える
  nuno(f, c, o = {}) {
    const N = o.nu || 10, M = o.nv || 8, pos = [], idx = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) pos.push(...f(i / N, j / M)); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const h = g.clone(), I = h.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } h.computeVertexNormals(); this.put(g, c, o); return this.put(h, o.ura || c, o);
  }
  geo() {
    let n = 0; for (const g of this.g) n += g.attributes.position.count; const out = new THREE.BufferGeometry();
    for (const [k, w] of [['position', 3], ['normal', 3], ['color', 3], ['aM', 1]]) { const a = new Float32Array(n * w); let o = 0; for (const g of this.g) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, w)); }
    for (const g of this.g) g.dispose(); this.g = []; return out;
  }
  mesh(mat) { const m = new THREE.Mesh(this.geo(), mat); m.frustumCulled = false; return m; }
}

// 材質: 頂点の色 + 質感 aM。ふちの光(rim)と、かくせいの 赤いふち(userData.aw)
export function kataMat(def = {}, bend = true) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: !!def.ghost }); if (bend) bendy(m); else m.onBeforeCompile = () => {};
  const f = m.onBeforeCompile, c = def.halo || [0.75, 0.85, 1], u = { value: new THREE.Vector3(c[0], c[1], c[2]).multiplyScalar(def.halo ? 0.8 : 0.45) }, aw = m.userData.aw = { value: 0 };
  m.onBeforeCompile = (sh, r) => {
    f(sh, r); sh.uniforms.uRim = u; sh.uniforms.uAw = aw;
    sh.vertexShader = 'attribute float aM;\nvarying float vM;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = aM;');
    sh.fragmentShader = 'uniform vec3 uRim;\nuniform float uAw;\nvarying float vM;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 kV = normalize( vViewPosition ), kR = reflect( -kV, normal ); float kF = 1.0 - max( dot( normal, kV ), 0.0 ), kF2 = kF * kF;
      vec3 kH = normalize( kV + normalize( vec3( -0.45, 0.75, 0.55 ) ) ); float kS = pow( max( dot( normal, kH ), 0.0 ), 48.0 );
      if ( vM > 0.5 && vM < 1.5 ) { float e = smoothstep( -0.15, 0.25, kR.y ) * 0.55 + smoothstep( 0.45, 0.95, kR.y ) * 0.75; outgoingLight = outgoingLight * 0.62 + diffuseColor.rgb * e * 1.15 + vec3( 1.0, 0.97, 0.9 ) * ( kS * 0.9 + 0.04 * e ); }
      else if ( vM > 2.5 ) { outgoingLight = outgoingLight * 0.72 + diffuseColor.rgb * ( 0.28 + 0.9 * kF2 ) + vec3( 1.0 ) * kS * 0.8 + vec3( 0.5, 0.32, 0.3 ) * kF2 * 0.5; }
      else if ( vM > 1.5 ) { outgoingLight = vColor.rgb * ( 1.35 + 0.5 * ( 1.0 - kF ) ) ; }
      else outgoingLight += vec3( 1.0 ) * kS * 0.10;
      if ( vM < 1.5 || vM > 2.5 ) outgoingLight += uRim * ( kF2 * 0.9 + smoothstep( 0.35, 0.95, normal.y ) * 0.16 ) * ( 1.0 - 0.5 * uAw ) + vec3( 1.35, 0.06, 0.08 ) * ( uAw * kF2 * kF2 );
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'stg-kata' + (bend ? 1 : 0); return m;
}
