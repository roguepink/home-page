// トップの最初の画面の「舞台」。立体のロゴ・黒い鏡の床・うしろの光を 1枚のキャンバスに描く(WebGL2・外の部品なし)。
// 2026-12-26 ノブさん「3D の感じがすごくいい。それを最大限使って一新して。もっとかっこよく美しく。最初の画面のロゴを がっちり いいものに」
//
//   ・ロゴの形は 名刺のロゴと同じ。まっすぐな線と 正円だけで きっちり引きなおした(OUTER_P / INNER_P)
//   ・面は 宝石のカットのように、まん中に稜線(りょうせん)が通る。角度は「ふちまでの距離」から1点ずつ計算するので、どれだけ大きくしても ぼやけない
//   ・出方: 光る R の枠のトンネルを抜ける → 枠が重なる → 金属が ふちから満ちて R になる → 正面で止まる
//   ・最後のコマが そのまま 止まった絵になる(べつの絵に入れかえない)
//   ・WebGL2 が使えない端末では null を返す → 呼ぶ側が 平らなロゴを出す

const PI = Math.PI;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (v, a, b) => clamp01((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out3 = (t) => 1 - Math.pow(1 - t, 3);
const out5 = (t) => 1 - Math.pow(1 - t, 5);

export const LOGO_W = 453;
export const LOGO_H = 478;
export const WORD_RATIO = 672 / 72; // 題字の 横 ÷ 高さ
const CX = 348.5, CY = 249; // もとの線の座標での まん中
const DEPTH = 96, BEVEL = 9;
const FLOOR = -LOGO_H / 2 - 3;
const FOCAL = 1700;

// ---------------------------------------------------------------- ロゴの形(線と正円)
// ["L", x, y] = 線で そこまで / ["A", cx, cy, r, 終わりx, 終わりy, 向き] = 円の弧。すべて もとの座標(下がプラス)
const OUTER_P = [[122, 10], ["L", 388, 10], ["A", 388, 191.6, 181.6, 468.6, 354.3, 1], ["L", 575.4, 487.8], ["L", 499.6, 487.8], ["L", 360.3, 313.7], ["L", 388, 313.7], ["A", 388, 191.6, 122.1, 388, 69.5, -1], ["L", 169.6, 69.5]];
const INNER_P = [[123, 111.4], ["L", 384, 111.4], ["A", 384, 191.4, 80, 384, 271.4, 1], ["L", 322.8, 271.4], ["L", 276.9, 214], ["L", 381, 214], ["A", 381, 191.7, 22.3, 381, 169.4, -1], ["L", 185, 169.4], ["L", 440, 487.8], ["L", 365.2, 487.8], ["L", 183.2, 260.4], ["L", 183.2, 487.8], ["L", 123, 487.8]];

function parse(P) {
  const pts = [], segs = [], arcs = [];
  let x = P[0][0], y = P[0][1];
  pts.push([x, y]);
  for (let i = 1; i < P.length; i++) {
    const c = P[i];
    if (c[0] === "L") { segs.push([x, y, c[1], c[2]]); x = c[1]; y = c[2]; pts.push([x, y]); continue; }
    const [, cx, cy, r, ex, ey, dir] = c;
    const a0 = Math.atan2(y - cy, x - cx);
    let a1 = Math.atan2(ey - cy, ex - cx);
    if (dir > 0 && a1 < a0) a1 += PI * 2;
    if (dir < 0 && a1 > a0) a1 -= PI * 2;
    const n = Math.ceil(Math.abs(a1 - a0) * 26);
    for (let k = 1; k <= n; k++) { const a = lerp(a0, a1, k / n); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    arcs.push(dir > 0 ? [cx, cy, r, ex, ey] : [cx, cy, r, x, y]); // 弧の 下のほうの端
    x = ex; y = ey;
  }
  segs.push([x, y, P[0][0], P[0][1]]);
  return { pts: pts.map((p) => [p[0] - CX, CY - p[1]]).reverse(), segs, arcs };
}
/** 平らなロゴ用の線(SVG の path。もとの座標) */
export function svgPath(which) {
  const P = which === "outer" ? OUTER_P : INNER_P;
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (const c of P.slice(1)) d += c[0] === "L" ? `L${c[1]} ${c[2]}` : `A${c[3]} ${c[3]} 0 0 ${c[6] > 0 ? 1 : 0} ${c[4]} ${c[5]}`;
  return d + "Z";
}

// 「ふちまでの距離と向き」を求める式を、線と弧から GLSL の文にする
const f = (v) => { const s = String(Math.round(v * 1000) / 1000); return s.includes(".") ? s : s + ".0"; };
function sdfGLSL(name, shape) {
  let s = `vec3 ${name}(vec2 p){ vec3 m = vec3(0.0,0.0,1e9);\n`;
  for (const [a, b, c, d] of shape.segs) s += ` sg(p, vec2(${f(a - CX)},${f(CY - b)}), vec2(${f(c - CX)},${f(CY - d)}), m);\n`;
  for (const [cx, cy, r, ex, ey] of shape.arcs) s += ` ac(p, vec2(${f(cx - CX)},${f(CY - cy)}), ${f(r)}, vec2(${f(ex - cx)},${f(cy - ey)}), m);\n`;
  return s + " return m; }\n";
}

// ---------------------------------------------------------------- 立体の形
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function earclip(P) {
  const idx = P.map((_, i) => i), res = [];
  let guard = 0;
  while (idx.length > 3 && guard++ < 5000) {
    let hit = -1;
    for (let k = 0; k < idx.length && hit < 0; k++) {
      const m = idx.length, i0 = idx[(k + m - 1) % m], i1 = idx[k], i2 = idx[(k + 1) % m], a = P[i0], b = P[i1], c = P[i2];
      if (cross(a, b, c) <= 1e-9) continue;
      let ok = true;
      for (const q of idx) {
        if (q === i0 || q === i1 || q === i2) continue;
        const p = P[q];
        if (cross(a, b, p) > 1e-6 && cross(b, c, p) > 1e-6 && cross(c, a, p) > 1e-6) { ok = false; break; }
      }
      if (ok) { res.push(i0, i1, i2); hit = k; }
    }
    if (hit < 0) hit = 0;
    idx.splice(hit, 1);
  }
  res.push(idx[0], idx[1], idx[2]);
  return res;
}
function solid(pts) {
  const n = pts.length, h = DEPTH / 2, hb = h - BEVEL, en = [], vn = [], hard = [], q = [], o = [];
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); en.push([dy / l, -dx / l]); }
  for (let i = 0; i < n; i++) {
    const a = en[(i + n - 1) % n], b = en[i];
    let x = a[0] + b[0], y = a[1] + b[1]; const l = Math.hypot(x, y) || 1; x /= l; y /= l;
    const m = BEVEL / Math.max(0.3, x * a[0] + y * a[1]);
    vn.push([x, y]); hard.push(a[0] * b[0] + a[1] * b[1] < 0.9); q.push([pts[i][0] - x * m, pts[i][1] - y * m]);
  }
  const put = (p, z, nx, ny, nz) => o.push(p[0], p[1], z, nx, ny, nz);
  const T = earclip(q);
  for (const s of [1, -1]) {
    for (const k of T) put(q[k], s * h, 0, 0, s);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = hard[i] ? en[i] : vn[i], b = hard[j] ? en[i] : vn[j];
      const A = [pts[i], s * hb, a], B = [pts[j], s * hb, b], C = [q[j], s * h, b], D = [q[i], s * h, a];
      for (const v of [A, B, C, A, C, D]) put(v[0], v[1], v[2][0] * 0.707, v[2][1] * 0.707, s * 0.707);
    }
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = hard[i] ? en[i] : vn[i], b = hard[j] ? en[i] : vn[j];
    const A = [pts[i], hb, a], B = [pts[j], hb, b], C = [pts[j], -hb, b], D = [pts[i], -hb, a];
    for (const v of [A, C, B, A, D, C]) put(v[0], v[1], v[2][0], v[2][1], 0);
  }
  return o;
}
// 光る枠(線)。ふちに そった 細い帯
function wire(pts) {
  const n = pts.length, o = [], w = 1.7, inn = [], ou = [];
  for (let i = 0; i < n; i++) {
    const p = pts[(i + n - 1) % n], c = pts[i], q = pts[(i + 1) % n];
    const e = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [y / l, -x / l]; };
    const a = e(p, c), b = e(c, q); let x = a[0] + b[0], y = a[1] + b[1]; const l = Math.hypot(x, y) || 1; x /= l; y /= l;
    const m = w / Math.max(0.35, x * a[0] + y * a[1]);
    inn.push([c[0] - x * m, c[1] - y * m]); ou.push([c[0] + x * m, c[1] + y * m]);
  }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const v of [inn[i], ou[i], ou[j], inn[i], ou[j], inn[j]]) o.push(v[0], v[1], 0, 0, 0, 1); }
  return o;
}

// ---------------------------------------------------------------- 題字(ROGUE PINK)。線と円で描いて「ふちまでの距離」の絵にする
const WT = { w: 1472, h: 208, cap: 144, padX: 64, padY: 32, spread: 16 };
function wordField() {
  const c = document.createElement("canvas"); c.width = WT.w; c.height = WT.h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineJoin = "miter"; g.miterLimit = 10;
  g.translate(WT.padX, WT.padY); g.scale(WT.cap / 72, WT.cap / 72);
  const W = 16.5;
  const box = (x, y, w, h) => g.fillRect(x, y, w, h);
  const poly = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const bowl = (x) => { // R と P の 上の丸い所(外の半径 25・内 25-W)
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 34, 0); g.arc(x + 34, 25.5, 25.5, -PI / 2, PI / 2); g.lineTo(x, 51); g.closePath();
    g.moveTo(x + W, 15); g.lineTo(x + W, 36); g.lineTo(x + 34, 36); g.arc(x + 34, 25.5, 10.5, PI / 2, -PI / 2, true); g.closePath(); g.fill();
  };
  // R
  bowl(0); box(0, 0, W, 72); poly(27, 47, 46, 47, 65, 72, 46, 72);
  // O
  g.lineWidth = 15.5; g.beginPath(); g.ellipse(110, 36, 30.6, 29.3, 0, 0, PI * 2); g.stroke();
  // G
  g.beginPath(); g.ellipse(195, 36, 30, 29.3, 0, -0.78, -PI * 2 + 0.72, true); g.stroke(); poly(197, 33, 231.5, 33, 231.5, 54, 219.5, 64.5, 209.5, 53, 215.5, 47, 197, 47);
  // U
  g.lineWidth = W; g.beginPath(); g.moveTo(253, 0); g.lineTo(253, 40); g.arc(276, 40, 23, PI, 0, true); g.lineTo(299, 0); g.stroke();
  // E
  box(325, 0, W, 72); box(325, 0, 53, 14.6); box(325, 28.8, 48, 14.4); box(325, 57.4, 54, 14.6);
  // P
  bowl(424); box(424, 0, W, 72);
  // I
  box(500, 0, W, 72);
  // N
  box(533, 0, W, 72); box(583.5, 0, W, 72); poly(533, 0, 550, 0, 600, 72, 583, 72);
  // K
  box(617, 0, W, 72); poly(617, 53, 617, 33, 650, 0, 670, 0); poly(634, 36, 640, 20, 646, 24, 675, 72, 655.7, 72);
  const px = g.getImageData(0, 0, WT.w, WT.h).data, N = WT.w * WT.h, INF = 1e10;
  const inn = new Float64Array(N), ou = new Float64Array(N);
  for (let i = 0; i < N; i++) { const a = px[i * 4 + 3] / 255; ou[i] = a === 1 ? 0 : a === 0 ? INF : Math.max(0, 0.5 - a) ** 2; inn[i] = a === 1 ? INF : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2; }
  edt(ou, WT.w, WT.h); edt(inn, WT.w, WT.h);
  const d = new Float32Array(N);
  for (let i = 0; i < N; i++) d[i] = Math.sqrt(inn[i]) - Math.sqrt(ou[i]); // 中がプラス
  // ほんの少しならす(光の つぶつぶを消す)
  const t = new Float32Array(N);
  for (let r = 0; r < 2; r++) {
    for (let y = 0; y < WT.h; y++) for (let x = 0; x < WT.w; x++) { const i = y * WT.w + x; t[i] = (d[x ? i - 1 : i] + 2 * d[i] + d[x < WT.w - 1 ? i + 1 : i]) / 4; }
    for (let y = 0; y < WT.h; y++) for (let x = 0; x < WT.w; x++) { const i = y * WT.w + x; d[i] = (t[y ? i - WT.w : i] + 2 * t[i] + t[y < WT.h - 1 ? i + WT.w : i]) / 4; }
  }
  return d;
}
function edt(g, w, h) {
  const m = Math.max(w, h), fv = new Float64Array(m), v = new Uint16Array(m), z = new Float64Array(m + 1);
  const line = (o, st, n) => {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; fv[0] = g[o];
    for (let q = 1; q < n; q++) {
      fv[q] = g[o + q * st]; let s;
      do { const r = v[k]; s = (fv[q] - fv[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[o + q * st] = fv[r] + (q - r) * (q - r); }
  };
  for (let x = 0; x < w; x++) line(x, w, h);
  for (let y = 0; y < h; y++) line(y * w, 1, w);
}

// ---------------------------------------------------------------- 絵の具(シェーダー)
const HEAD = `#version 300 es
precision highp float;
`;
const VS = HEAD + `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;
uniform mat4 uM; uniform vec4 uCam; uniform float uD;
out vec3 vN; out vec3 vP; out vec3 vO;
void main(){
  vec4 p = uM * vec4(aPos, 1.0);
  vO = aPos; vP = p.xyz; vN = mat3(uM) * aNor;
  float w = (uD - p.z) / uD;
  float ze = p.z - uD, n = 12.0, fa = uD + 9000.0;
  gl_Position = vec4(uCam.z * w + p.x * uCam.x, uCam.w * w + p.y * uCam.y, (-(fa + n) / (fa - n) * ze - 2.0 * fa * n / (fa - n)) / uD, w);
}`;
const FULL = HEAD + `
out vec2 uv; void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0); uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

// 写りこむ部屋: 大きな照明の箱・縦の細い照明・ピンクの間接光・暗い床
const ENV = `
uniform float uLight; uniform float uFlash;
float bx(vec3 r, vec3 d, vec3 u, vec3 v, float a, float b, float s){
  float t = dot(r, d); if (t < 0.02) return 0.0;
  vec2 q = abs(vec2(dot(r, u), dot(r, v)) / t);
  return (1.0 - smoothstep(a - s, a + s, q.x)) * (1.0 - smoothstep(b - s, b + s, q.y));
}
vec3 room(vec3 r, float s){
  float c = cos(uLight), n = sin(uLight); r = vec3(c * r.x + n * r.z, r.y, -n * r.x + c * r.z);
  float y = r.y;
  vec3 col = mix(vec3(0.012, 0.004, 0.010), vec3(0.17, 0.085, 0.13), smoothstep(-0.5, 0.9, y));
  col += vec3(0.55, 0.10, 0.28) * exp(-pow((y + 0.10) * 5.0, 2.0)) * 0.55;               // 地平のピンク
  col += vec3(1.0, 0.95, 0.97) * 3.1 * bx(r, normalize(vec3(-0.30, 0.86, 0.42)), normalize(vec3(1.0, 0.35, 0.0)), normalize(vec3(0.0, -0.44, 0.9)), 0.95, 0.42, 0.05 + s); // 天井の大きな照明
  col += vec3(1.0, 0.90, 0.94) * 3.8 * bx(r, normalize(vec3(-0.92, 0.10, 0.38)), normalize(vec3(0.38, 0.0, 0.92)), vec3(0.0, 1.0, 0.0), 0.16, 1.1, 0.03 + s);  // 左の縦の照明
  col += vec3(0.80, 0.86, 1.0) * 2.4 * bx(r, normalize(vec3(0.94, 0.05, 0.34)), normalize(vec3(-0.34, 0.0, 0.94)), vec3(0.0, 1.0, 0.0), 0.10, 0.9, 0.03 + s);   // 右の細い照明(少し青い)
  col += vec3(1.0, 0.45, 0.68) * 0.9 * bx(r, normalize(vec3(0.25, -0.62, 0.74)), vec3(1.0, 0.0, 0.0), normalize(vec3(0.0, 0.77, 0.64)), 1.3, 0.10, 0.08 + s);   // 床からの照り返し
  col += vec3(1.0, 0.94, 0.97) * 1.25 * bx(r, vec3(0.0, 0.0, 1.0), normalize(vec3(1.0, 0.55, 0.0)), normalize(vec3(-0.55, 1.0, 0.0)), 1.6, 0.13, 0.12 + s);      // 正面の 斜めの細い光
  return col * (1.0 + uFlash);
}
vec3 metal(vec3 N, vec3 V, vec3 P, float g, float s){
  vec3 R = reflect(-V, N);
  R = normalize(R + P * vec3(0.00125, 0.0011, 0.0));   // 照明が 近くにあるように: 場所によって 写りこみが動く
  float nv = clamp(dot(N, V), 0.0, 1.0), fr = pow(1.0 - nv, 5.0);
  vec3 F0 = mix(vec3(0.80, 0.055, 0.215), vec3(1.0, 0.36, 0.60), g);
  vec3 F = F0 + (1.0 - F0) * fr;
  vec3 c = room(R, s) * F;
  c += room(R, 0.015) * (0.045 + 0.7 * fr) * 0.9;      // 上に かけた 透明な つや
  c += F0 * (0.03 + 0.17 * max(dot(N, normalize(vec3(-0.35, 0.75, 0.55))), 0.0)); // 暗くなりすぎないように
  return c;
}
vec3 tone(vec3 c){ c *= 0.92; c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }
float hash(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;
const SDF = `
void sg(vec2 p, vec2 a, vec2 b, inout vec3 m){ vec2 e = b - a, w = p - a; w -= e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0); float d = dot(w, w); if (d < m.z) m = vec3(w, d); }
void ac(vec2 p, vec2 c, float r, vec2 e, inout vec3 m){ // 上から右まわりに e まで の弧
  vec2 w = p - c; if (w.x < 0.0 || e.x * w.y - e.y * w.x < 0.0) return;
  float l = length(w); vec2 q = w * (1.0 - r / max(l, 1e-4)); float d = dot(q, q); if (d < m.z) m = vec3(q, d); }
`;
const bandFS = () => HEAD + SDF + sdfGLSL("so", OUTER) + sdfGLSL("si", INNER) + ENV + `
in vec3 vN; in vec3 vP; in vec3 vO; out vec4 o;
uniform mat4 uM; uniform float uD; uniform int uWhich; uniform float uFill; uniform float uGain;
uniform int uSS; // 1点を何回に分けて塗るか(止まった絵は 4回 = 斜めの稜線が ギザギザしない)
vec3 band(vec2 p){ return uWhich == 0 ? so(p) : si(p); }
vec3 face(vec2 xy, vec3 n0, vec3 V, float g, float aa){
  vec3 m = band(xy); float d = sqrt(m.z), sg = sign(vO.z);
  // ふちの面取り(n) と、まん中の稜線に向かう ゆるい屋根(n2)
  vec2 g2 = -m.xy / max(d, 1e-3);
  float ok = smoothstep(0.1, 0.8, d), th = mix(1.0, 0.80, smoothstep(0.0, 1.6, d));
  vec3 n = normalize(mix(n0, mat3(uM) * vec3(g2 * sin(th), cos(th) * sg), ok));
  vec3 n2 = normalize(mat3(uM) * vec3(g2 * 0.27, 0.963 * sg));
  float roof = smoothstep(${f(BEVEL)} - 0.7 * aa, ${f(BEVEL)} + 0.7 * aa, d);
  vec3 c = roof < 0.999 ? metal(n, V, vP, g, 0.05) : vec3(0.0);
  if (roof > 0.001) c = mix(c, metal(n2, V, vP, g, 0.05), roof);
  // 面と面の境目に ごく細い光(磨いた かどの光)
  c += vec3(1.0, 0.72, 0.84) * exp(-pow((d - ${f(BEVEL)}) / (0.55 + 0.5 * aa), 2.0)) * (0.10 + 0.55 * max(dot(n, normalize(vec3(-0.45, 0.85, 0.3))), 0.0));
  return c;
}
void main(){
  float d = sqrt(band(vO.xy).z), aa = max(fwidth(d), 0.05);
  vec2 ex = dFdx(vO.xy), ey = dFdy(vO.xy);
  if (d > uFill) discard;
  vec3 n = normalize(vN), V = normalize(vec3(0.0, 0.0, uD) - vP), c;
  float hz = ${f(DEPTH / 2)}, side = step(abs(vO.z), hz - ${f(BEVEL)} - 0.01), g = clamp((vO.y + 239.0) / 478.0, 0.0, 1.0);
  if (side > 0.5) c = metal(n, V, vP, g, 0.05);
  else if (uSS < 2) c = face(vO.xy, n, V, g, aa);
  else {
    c = vec3(0.0);
    c += tone(face(vO.xy + ex * 0.125 + ey * 0.375, n, V, g, aa)); c += tone(face(vO.xy - ex * 0.125 - ey * 0.375, n, V, g, aa));
    c += tone(face(vO.xy + ex * 0.375 - ey * 0.125, n, V, g, aa)); c += tone(face(vO.xy - ex * 0.375 + ey * 0.125, n, V, g, aa));
    o = vec4(c * 0.25 * uGain + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0); return;
  }
  // 側面は 奥ほど暗い。うしろの光が 奥のふちに 少し回りこむ
  if (side > 0.5) { float k = (vO.z + hz) / (2.0 * hz); c *= mix(0.22, 1.0, k * k); c += vec3(1.0, 0.10, 0.36) * pow(1.0 - k, 4.0) * 0.5; }
  // 満ちていく ふちの 熱い光
  float hot = exp(-(uFill - d) * 0.42) * (1.0 - smoothstep(34.0, 42.0, uFill));
  c += vec3(1.0, 0.45, 0.70) * hot * 1.5;
  o = vec4(tone(c) * uGain + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`;
const LINE_FS = HEAD + `in vec3 vP; out vec4 o; uniform float uA; uniform float uD;
void main(){ float fog = exp(min(vP.z, 0.0) / 1500.0); float near = smoothstep(uD - 20.0, uD - 160.0, vP.z);
  vec3 c = mix(vec3(0.95, 0.06, 0.38), vec3(1.0, 0.66, 0.82), fog * fog); o = vec4(c * uA * fog * near, 0.0); }`;
const bgFS = () => HEAD + SDF + sdfGLSL("so", OUTER) + sdfGLSL("si", INNER) + `
in vec2 uv; out vec4 o; uniform vec4 uV; uniform vec2 uRes; uniform float uHalo; uniform float uFloor; uniform float uPulse; uniform sampler2D uRef;
float hash(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
// うしろの壁。ロゴの形のまま にじむ光 + 大きな ぼんやりした光
vec3 wall(vec2 q, float full){
  float d = full > 0.5 ? sqrt(min(so(q / 1.05).z, si(q / 1.05).z)) : max(length(q * vec2(1.0, 0.95)) - 220.0, 0.0);
  vec3 c = vec3(0.0);
  c += vec3(1.0, 0.055, 0.30) * 0.115 * exp(-d / 30.0) * (full > 0.5 ? uFloor : 1.0);
  c += vec3(0.75, 0.035, 0.25) * 0.050 * exp(-dot(q, q) / (400.0 * 400.0)) * (1.0 + uPulse);
  c += vec3(0.20, 0.05, 0.36) * 0.05 * exp(-dot(q - vec2(-240.0, 330.0), q - vec2(-240.0, 330.0)) / (560.0 * 560.0));
  return c * uHalo;
}
void main(){
  vec2 p = (gl_FragCoord.xy - uV.xy) / uV.z;
  vec3 c = vec3(0.00143, 0.00196, 0.00457); // ページの地の色 #0d0f16 と同じ
  float f = ${f(FLOOR)};
  float k = mix(1.0, smoothstep(-237.0, -150.0, p.y), uFloor); k = mix(1.0, k, uFloor);      // 0 = 床、1 = 壁
  c += wall(p, 1.0) * k;
  if (p.y < f * 0.7) {
    float dy = f - p.y;                                // 立っている所から どれだけ手前か
    float sp = max(dy, 0.0);
    // 鏡の床: 手前ほど ぼんやり・うすく
    vec3 r = vec3(0.0); float a0 = hash(gl_FragCoord.xy) * 6.2832, rad = (0.6 + sp * 0.085) * uV.z;
    for (int i = 0; i < 14; i++) { float fi = float(i) + 0.5, a = a0 + fi * 2.39996, q = sqrt(fi / 14.0) * rad; vec4 t = texture(uRef, (gl_FragCoord.xy + vec2(cos(a) * 0.55, sin(a)) * q) / uRes); r += t.rgb * t.rgb; }
    r /= 14.0;
    float fade = exp(-sp / 62.0) * smoothstep(-10.0, 0.0, dy + 10.0);
    vec3 w = wall(vec2(p.x, 2.0 * f - p.y) * 1.25, 0.0) * exp(-sp / 150.0);
    c += (r * 0.62 * fade + w * 0.30) * (1.0 - k) * uFloor;
    // 立っている所の 影(しっかり床についている)
    float sh = exp(-pow(dy / 7.0, 2.0)) * (1.0 - smoothstep(215.0, 250.0, abs(p.x)));
    c *= 1.0 - 0.55 * sh * uFloor;
  }
  c = pow(c, vec3(1.0 / 2.2));
  o = vec4(c + (hash(gl_FragCoord.xy + 7.0) - 0.5) / 255.0, 1.0);
}`;
const WORD_VS = HEAD + `uniform vec4 uBox; uniform vec2 uRes; out vec2 uv; out vec2 q;
void main(){ vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); uv = vec2(c.x, 1.0 - c.y); vec2 p = uBox.xy + c * uBox.zw; q = p; gl_Position = vec4(p / uRes * 2.0 - 1.0, 0.0, 1.0); }`;
const WORD_FS = HEAD + ENV + `
in vec2 uv; in vec2 q; out vec4 o; uniform sampler2D uT; uniform float uPx; uniform float uIn; uniform float uSweep;
void main(){
  vec2 e = 1.0 / vec2(${f(WT.w)}, ${f(WT.h)});
  float d = texture(uT, uv).r;                         // 絵の1マス = 1
  float a = clamp(d * uPx + 0.5, 0.0, 1.0);
  vec2 g = vec2(texture(uT, uv + vec2(e.x, 0.0)).r - texture(uT, uv - vec2(e.x, 0.0)).r, texture(uT, uv - vec2(0.0, e.y)).r - texture(uT, uv + vec2(0.0, e.y)).r);
  float gl = clamp(length(g) * 0.5, 0.0, 1.0);
  vec2 gn = -g / max(length(g), 1e-3) * smoothstep(0.1, 0.8, gl); float px = 0.6 / uPx, roof = smoothstep(4.5 - px, 4.5 + px, d);
  vec2 w = (uv - 0.5) * vec2(7.077, -1.0);
  vec3 P = vec3(w * 150.0, 0.0);
  float y = 1.0 - (uv.y * ${f(WT.h)} - ${f(WT.padY)}) / ${f(WT.cap)};
  float yy = clamp(y * 0.6 + 0.55, 0.0, 1.0); vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 c = mix(metal(normalize(vec3(gn * 0.717, 0.697)), V, P, yy, 0.05), metal(normalize(vec3(gn * 0.20, 0.98)), V, P, yy, 0.05), roof) * 1.35 + vec3(0.22, 0.09, 0.14);
  float x = (uv.x * ${f(WT.w)} - ${f(WT.padX)}) / ${f(WT.w - WT.padX * 2)} + (uv.y - 0.5) * 0.06;
  c += vec3(1.0, 0.72, 0.84) * exp(-pow((x - uSweep) * 13.0, 2.0)) * 2.4;
  float show = smoothstep(uIn, uIn - 0.12, x);
  // 下に落ちる影と、まわりの にじむ光
  float s2 = texture(uT, uv - vec2(0.0, 5.0) * e).r; float sh = smoothstep(-9.0, 5.0, s2) * 0.75;
  vec3 glow = vec3(1.0, 0.16, 0.45) * exp(-max(-d, 0.0) / 7.0) * 0.12;
  float al = max(a, sh);
  o = vec4((tone(c) * a + glow * (1.0 - a)), al) * show;
}`;
const BLUR_FS = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform vec2 uS; uniform float uCut;
void main(){ vec3 c = vec3(0.0); float w = 0.0;
  for (int i = -6; i <= 6; i++) { float g = exp(-float(i * i) / 14.0); vec3 t = texture(uT, uv + uS * float(i)).rgb; if (uCut > 0.0) { float l = max(t.r, max(t.g, t.b)); t *= smoothstep(uCut, 1.0, min(l, dot(t, vec3(0.4, 0.35, 0.35)) * 1.25)); } c += t * g; w += g; }
  o = vec4(c / w, 1.0); }`;
const COMP_FS = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform sampler2D uB1; uniform sampler2D uB2; uniform float uBloom; uniform vec2 uFade; uniform float uFlash;
float hash(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main(){ vec3 c = texture(uT, uv).rgb, b = texture(uB1, uv).rgb * 0.55 + texture(uB2, uv).rgb * vec3(1.0, 0.72, 0.84) * 0.75;
  c = 1.0 - (1.0 - c) * (1.0 - clamp(b * uBloom, 0.0, 1.0)); c += vec3(1.0, 0.62, 0.78) * uFlash * exp(-dot(uv - 0.5, uv - 0.5) * 5.0);
  float a = smoothstep(uFade.x, uFade.y, uv.y);
  c += (hash(gl_FragCoord.xy + 3.0) - 0.5) / 255.0; o = vec4(clamp(c, 0.0, 1.0) * a, a); }`;

const OUTER = parse(OUTER_P), INNER = parse(INNER_P);

// ---------------------------------------------------------------- 行列
function mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
const rotX = (t) => { const c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
const rotY = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
const rotZ = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const scaleZ = (z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
const MIRROR = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * FLOOR, 0, 1];

// ---------------------------------------------------------------- 舞台
export const DURATION = { long: 4.9, short: 2.3 };
/** 文字が出はじめる時刻(秒) */
export const TEXT_AT = { long: 4.0, short: 1.6 };

/** 舞台を作る。使えない端末では null */
export function createStage(canvas, skin) {
  let gl = null;
  try { gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }); } catch { gl = null; }
  if (!gl) return null;
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) || "shader"); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link");
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  let P;
  try { P = { band: prog(VS, skin ? skin.band : bandFS()), line: prog(VS, skin ? skin.line : LINE_FS), bg: prog(FULL, skin ? skin.bg : bgFS()), word: prog(WORD_VS, skin ? skin.word : WORD_FS), blur: prog(FULL, BLUR_FS), comp: prog(FULL, skin ? skin.comp : COMP_FS) }; } catch (e) { if (typeof window !== "undefined") window.__stageError = String(e); return null; }
  const mesh = (arr) => {
    const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    return { v, n: arr.length / 6 };
  };
  const bands = [mesh(solid(OUTER.pts)), mesh(solid(INNER.pts))], wires = mesh([...wire(OUTER.pts), ...wire(INNER.pts)]), empty = gl.createVertexArray();
  const field = wordField();
  if (!field) return null;
  const tex = (w, h, inf, fmt, type, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inf, w, h, 0, fmt, type, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const wordT = tex(WT.w, WT.h, gl.R16F, gl.RED, gl.FLOAT, field);
  let W = 0, H = 0, R = null;
  const target = (w, h, depth) => {
    const t = tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null), b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    let d = null;
    if (depth) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
    return { t, b, w, h, free() { gl.deleteTexture(t); gl.deleteFramebuffer(b); if (d) gl.deleteRenderbuffer(d); } };
  };
  function size(w, h) {
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    if (w === W && h === H) return;
    if (R) { for (const k of ["ref", "main", "a1", "b1", "a2", "b2"]) R[k].free(); gl.deleteFramebuffer(R.ms); gl.deleteRenderbuffer(R.c); gl.deleteRenderbuffer(R.d); }
    W = w; H = h; canvas.width = w; canvas.height = h;
    const q = (n) => [Math.ceil(w / n), Math.ceil(h / n)];
    R = { ref: target(...q(2), true), main: target(w, h), a1: target(...q(4)), b1: target(...q(4)), a2: target(...q(16)), b2: target(...q(16)) };
    const s = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    R.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, R.ms);
    R.c = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, R.c);
    R.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, R.d);
  }
  const bindT = (u, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, unit); };
  const full = () => { gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  /** 1コマ描く。st = stateAt が返すもの */
  function draw(st) {
    const cam = [(st.s * 2) / W, (st.s * 2) / H, (st.cx / W) * 2 - 1, 1 - (st.cy / H) * 2];
    const drawBands = (m, gain) => {
      const { p, u } = P.band; gl.useProgram(p);
      gl.uniformMatrix4fv(u.uM, false, m); gl.uniform4fv(u.uCam, cam); gl.uniform1f(u.uD, st.D); gl.uniform1f(u.uFill, st.fill); gl.uniform1f(u.uGain, gain); gl.uniform1i(u.uSS, st.fine ? 4 : 1); gl.uniform1f(u.uLight, st.light); gl.uniform1f(u.uFlash, st.flash * 0.35);
      for (let i = 0; i < 2; i++) { gl.uniform1i(u.uWhich, i); gl.bindVertexArray(bands[i].v); gl.drawArrays(gl.TRIANGLES, 0, bands[i].n); }
    };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
    // 床に写るロゴ
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.ref.b); gl.viewport(0, 0, R.ref.w, R.ref.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (st.floor > 0.002 && st.fill > 0) drawBands(mul(MIRROR, st.model), 1);
    // 舞台
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.ms); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    { const { p, u } = P.bg; gl.useProgram(p); gl.uniform4f(u.uV, st.rcx, H - st.rcy, st.rs, 0); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uHalo, st.halo); gl.uniform1f(u.uFloor, st.floor); gl.uniform1f(u.uPulse, st.flash * 3); gl.uniform1f(u.uAsa ?? null, st.asa ?? 0); gl.uniform1f(u.uT ?? null, st.e ?? 0); bindT(u.uRef, 0, R.ref.t); full(); }
    gl.enable(gl.DEPTH_TEST);
    if (st.fill > 0) drawBands(st.model, 1);
    if (st.frames.length) {
      const { p, u } = P.line; gl.useProgram(p); gl.uniform4fv(u.uCam, cam); gl.uniform1f(u.uD, st.D); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.bindVertexArray(wires.v);
      for (const fr of st.frames) { gl.uniformMatrix4fv(u.uM, false, fr.m); gl.uniform1f(u.uA, fr.a); gl.uniform1f(u.uIro ?? null, fr.i ?? 0); gl.drawArrays(gl.TRIANGLES, 0, wires.n); }
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
    if (st.word.in > 0) {
      const { p, u } = P.word; gl.useProgram(p); const k = st.word.h / WT.cap;
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform4f(u.uBox, st.word.x - WT.padX * k, H - st.word.y - (WT.cap + WT.padY) * k, WT.w * k, WT.h * k); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uPx, k); gl.uniform1f(u.uIn, st.word.in * 1.3); gl.uniform1f(u.uSweep, st.word.sweep); gl.uniform1f(u.uLight, 0); gl.uniform1f(u.uFlash, 0);
      bindT(u.uT, 0, wordT); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.main.b); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    // まぶしい所の にじみ
    { const { p, u } = P.blur; gl.useProgram(p);
      const pass = (src, dst, x, y, cut) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.b); gl.viewport(0, 0, dst.w, dst.h); bindT(u.uT, 0, src.t); gl.uniform2f(u.uS, x, y); gl.uniform1f(u.uCut, cut); full(); };
      pass(R.main, R.a1, 1 / R.a1.w, 0, 0.62); pass(R.a1, R.b1, 0, 1 / R.a1.h, 0); pass(R.b1, R.a2, 1 / R.a2.w, 0, 0); pass(R.a2, R.b2, 0, 1 / R.a2.h, 0); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    { const { p, u } = P.comp; gl.useProgram(p); bindT(u.uT, 0, R.main.t); bindT(u.uB1, 1, R.b1.t); bindT(u.uB2, 2, R.b2.t); gl.uniform1f(u.uBloom, st.bloom); gl.uniform1f(u.uFlash, st.flash * 0.16); gl.uniform2f(u.uFade, 0, 0.16); full(); }
  }
  function dispose() { const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); }
  return { draw, size, dispose, lost: () => gl.isContextLost(), get w() { return W; }, get h() { return H; } };
}

/**
 * t 秒目の形。lay = { logo: {cx, cy, h}, word: {x, y, h} }(キャンバスの px)、W,H = キャンバスの大きさ
 */
export function stateAt(t, short, lay, W, H) {
  const T0 = short ? 1.75 : 0; // その日の2回目からは トンネルを抜ける所から
  const e = t + T0;
  const rs = lay.logo.h / LOGO_H;
  // トンネル: 枠が 奥から流れてくる → 重なって 1つになる
  const N = 30, fly = range(e, 0, 2.35), stack = inOut(range(e, 1.55, 2.45));
  const gap = lerp(250, DEPTH / (N - 1), stack);
  const zLast = -(N - 1) * 250 * (1 - fly) * (1 - 0.0 * fly) * (1 - stack) - 700 * (1 - stack) * (1 - fly);
  // 金属が満ちる → 正面へ
  const turn = out5(range(e, 2.25, 4.75));
  const settle = inOut(range(e, 2.75, 4.35));
  const big = Math.min(W * 0.74 / LOGO_W, H * 0.52 / LOGO_H);
  const s = lerp(big * lerp(1.0, 1.16, range(e, 2.3, 2.75)), rs, settle);
  const lean = smooth(range(e, 1.75, 2.45)); // 重なりながら 斜めを向く
  const yaw = -0.92 * lean * (1 - turn), pitch = 0.30 * lean * (1 - turn), roll = -0.10 * lean * (1 - turn);
  const model = mul(rotX(pitch), mul(rotY(yaw), rotZ(roll)));
  const fillT = range(e, 2.28, 2.95);
  const flash = e < 2.3 ? 0 : Math.exp(-(e - 2.3) * 5.5) * range(e, 2.3, 2.36);
  const fa = 1 - range(e, 2.35, 2.95);
  const frames = [];
  if (fa > 0.01) for (let i = 0; i < N; i++) {
    const back = N - 1 - i, z = (back - (N - 1) / 2 * stack) * gap + zLast;
    const D = lerp(620, FOCAL, stack);
    if (z > D - 20 || z < -7000) continue;
    const m = mul(model, mul(move(0, 0, z), rotZ((1 - stack) * (z / 250) * 0.055)));
    frames.push({ i, m, a: fa * lerp(0.95, 0.10, stack) * range(e, 0, 0.35) });
  }
  const end = short ? DURATION.short + T0 : DURATION.long;
  return {
    e: Math.min(e, 5.2), s, cx: lerp(W / 2, lay.logo.cx, settle), cy: lerp(H * 0.45, lay.logo.cy, settle), D: lerp(620, FOCAL, stack), rs, rcx: lay.logo.cx, rcy: lay.logo.cy,
    model: mul(model, scaleZ(1)), fill: fillT <= 0 ? 0 : fillT >= 1 ? 99 : 1 + 34 * Math.pow(fillT, 1.4),
    light: (1 - out3(range(e, 2.3, end))) * 1.9, flash, halo: Math.max(smooth(range(e, 3.0, 4.6)), flash * 0.6), floor: smooth(range(e, 3.7, 4.6)), bloom: lerp(1.15, 0.5, range(e, 2.6, 4.2)),
    word: { ...lay.word, in: out3(range(e, 3.75, 4.75)), sweep: lerp(-0.2, 1.4, range(e, 3.8, end)) }, frames,
  };
}
/** 止まった絵 */
export const restAt = (lay, W, H) => ({ ...stateAt(99, false, lay, W, H), fine: true });

// ---------------------------------------------------------------- 季節の着せかえ(お正月版 oshougatsu/butai.js)で使う道具
// createStage(canvas, skin) の skin = { band, line, bg, word, comp } … 絵の具(シェーダー)だけ差しかえる。形と動きは いつもと同じ
export const kit = { HEAD, SDF, f, sdfGLSL, OUTER, INNER, DEPTH, BEVEL, FLOOR, WT, range, smooth };
