// お正月版の出だし(2026-12-27 ノブさん「3D をふんだんに・小さいものから大きくドーンと・富士山はすごく良い」)
//   雲の海の上を飛ぶ → 立体の富士山に回りこみ、初日の出 → 山頂から 小さなロゴが 回りながら飛び出す → 目の前で ドーン → 定位置へ
//   外の部品なし(WebGL2)。止まった絵も ここで描く。使う側(HeroStage)から見た形は いつもの stage3d.js と同じ
import { LOGO_H, LOGO_W, kit } from "@/components/intro/stage3d";
import { nuriE } from "./butai";
const { HEAD, VS, FULL, WORD_VS, BLUR_FS, f, OUTER, INNER, FLOOR, FOCAL, WT, MIRROR, solid, wordField, mul, rotX, rotY, rotZ, range, smooth, inOut, out3, lerp } = kit;

export const DURATION = { long: 4.9, short: 2.3 };
const C = 2600; // 富士山までの距離(ここで 1 = ロゴの線の 1)
const SHOGEKI = 2.72; // ドーンの時刻
// 止まったときの向き [横, 縦] と 厚みの倍率(2027-01-01 ノブさん「もう少し 3D 化」→ 少しだけ ななめにして 金の厚みを見せる)
const MUKI = [-0.26, 0.05], ATSUMI = 1.5;
const NOBASU = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, ATSUMI, 0, 0, 0, 0, 1];

// ---------------------------------------------------------------- 富士山の形
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const wa = (a, cells, seed) => { // 一周で つながる でこぼこ
  const x = (a / (Math.PI * 2)) * cells, i = Math.floor(x); let t = x - i; t = t * t * (3 - 2 * t);
  const g = (k) => rnd((((k % cells) + cells) % cells) + seed * 97);
  return g(i) * (1 - t) + g(i + 1) * t;
};
const TAKA = 1.2, ITADAKI = FLOOR + (300 - FLOOR) * TAKA; // 高さの倍率と 山頂
const RA = 200, RR = 74;
function fujiMesh() {
  const P = [], N = [], K = [], I = [];
  const rad = (j) => 1400 * Math.pow(j / (RR - 1), 1.75);
  const rid = (a, r) => { const m = a + Math.sin(r * 0.006 + a * 3) * 0.05; return wa(m, 23, 1) * 0.5 + wa(m, 57, 2) * 0.33 + wa(m, 131, 3) * 0.17; };
  const hh = (a, r) => {
    const base = r < 28 ? 300 - 20 * (1 - (r / 28) ** 2) : 300 - 640 * (1 - Math.exp(-(r - 28) / 570));
    const am = smooth(range(r, 16, 260)) * 74 * (1 - 0.6 * range(r, 500, 1300)) + (r < 60 ? 9 : 0);
    return FLOOR + (base + (rid(a, r) - 0.5) * am - FLOOR) * TAKA;
  };
  for (let j = 0; j < RR; j++) for (let i = 0; i <= RA; i++) {
    const a = (i / RA) * Math.PI * 2, r = Math.max(0.5, rad(j)), h = hh(a, r), e = 0.018, dr = Math.max(4, r * 0.03);
    const ha = (hh(a + e, r) - hh(a - e, r)) / (2 * e * Math.max(r, 12)), hr = (hh(a, r + dr) - hh(a, Math.max(0, r - dr))) / (2 * dr), c = Math.cos(a), s = Math.sin(a);
    let nx = -hr * c + ha * s, nz = -hr * s - ha * c; const l = Math.hypot(nx, 1, nz);
    P.push(c * r, h, s * r); N.push(nx / l, 1 / l, nz / l); K.push(rid(a, r));
  }
  const w = RA + 1;
  for (let j = 0; j < RR - 1; j++) for (let i = 0; i < RA; i++) { const q = j * w + i; I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
  const o = new Float32Array(K.length * 7);
  for (let i = 0; i < K.length; i++) o.set([P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], K[i]], i * 7);
  return { v: o, i: new Uint16Array(I) };
}
// 雲・もやの つぶ絵(くり返しても つなぎ目が出ない)
function kumoE() {
  const S = 128, o = new Uint8Array(S * S);
  const g = (x, y, n, sd) => rnd((((x % n) + n) % n) * 1.7 + (((y % n) + n) % n) * 61.3 + sd * 13.1);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let v = 0, a = 0.5;
    for (let k = 0, n = 4; k < 5; k++, n *= 2, a *= 0.52) { const u = (x / S) * n, w = (y / S) * n, i = Math.floor(u), j = Math.floor(w); let s = u - i, t = w - j; s = s * s * (3 - 2 * s); t = t * t * (3 - 2 * t); v += a * ((g(i, j, n, k) * (1 - s) + g(i + 1, j, n, k) * s) * (1 - t) + (g(i, j + 1, n, k) * (1 - s) + g(i + 1, j + 1, n, k) * s) * t); }
    o[y * S + x] = Math.min(255, v * 262);
  }
  return o;
}

// ---------------------------------------------------------------- 絵の具
// 世界 → 画面。uV = ロゴの場所(画面の px・下から)と 大きさ、uK = カメラ(向き, 高さ, 距離, 地平線の高さ)
const CAMV = `uniform vec4 uV; uniform vec2 uRes; uniform vec4 uK;
vec3 mie(vec3 w){ float c = cos(uK.x), s = sin(uK.x); vec3 r = vec3(c * w.x + s * w.z, w.y, -s * w.x + c * w.z); float d = uK.z - r.z; return vec3(r.x * ${f(C)} / d, uK.w + (r.y - uK.y) * ${f(C)} / d, d); }
vec4 clip(vec2 p, float d){ vec2 q = (uV.xy + p * uV.z) / uRes * 2.0 - 1.0; float w = d / ${f(C)}; float z = 1.0 - 2.0 * 30.0 / max(d, 1.0); return vec4(q * w, z * w, w); }
`;
const IRO = `uniform float uAsa; uniform vec3 uSun; uniform float uPulse;
const float FL = ${f(FLOOR)};
float hash(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
vec3 moyaIro(){ return mix(mix(vec3(0.42, 0.27, 0.42), vec3(0.99, 0.62, 0.42), smoothstep(0.05, 0.5, uAsa)), vec3(1.0, 0.925, 0.79), smoothstep(0.45, 1.0, uAsa)); }
float moya(float y){ return smoothstep(0.2, 0.7, uAsa) * 0.90 * exp(-pow(max(y - FL, 0.0) / 78.0, 2.0)); }
`;
const SKY = HEAD + IRO + `
in vec2 uv; out vec4 o; uniform vec4 uV; uniform vec2 uRes; uniform vec4 uK; uniform float uFloor; uniform float uUmi; uniform float uT; uniform sampler2D uRef; uniform sampler2D uKumo;
void main(){
  vec2 p = (gl_FragCoord.xy - uV.xy) / uV.z; float aa = 0.8 / uV.z;
  bool yuka = p.y < FL && uFloor > 0.0; float dy = FL - p.y;
  float wob = 0.0; vec2 q0 = p;
  if (yuka) { wob = sin(dy * 0.42 + sin(p.x * 0.03) * 1.5) * min(dy * 0.05, 3.0); }
  float y = clamp((p.y - uK.w) / 760.0, 0.0, 1.0);
  vec3 night = mix(vec3(0.45, 0.25, 0.42), vec3(0.055, 0.060, 0.190), smoothstep(0.0, 0.62, y));
  vec3 asayake = mix(vec3(1.0, 0.60, 0.34), vec3(0.40, 0.28, 0.56), smoothstep(0.0, 0.8, y));
  vec3 day = mix(vec3(1.0, 0.905, 0.72), vec3(0.984, 0.945, 0.862), smoothstep(0.25, 1.0, y));
  vec3 c = mix(night, asayake, smoothstep(0.0, 0.45, uAsa)); c = mix(c, day, smoothstep(0.45, 1.0, uAsa));
  if (uAsa < 0.4) { vec2 g = floor(p / 34.0), q = fract(p / 34.0) - 0.5; float r = h21(g);
    c += vec3(1.0, 0.95, 0.85) * step(0.78, r) * smoothstep(1.7 + aa, 0.4, length((q - (vec2(h21(g + 3.1), h21(g + 9.7)) - 0.5) * 0.7) * 34.0)) * (1.0 - smoothstep(0.0, 0.4, uAsa)) * smoothstep(0.1, 0.4, y); }
  // 初日の出。★ 放射状の光のすじは描かない(旭日旗に見えて いやな思いをさせることがある)。まるく にじむ光だけ
  vec2 s = p - uSun.xy; float d = length(s), on = uSun.z;
  c = mix(c, mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.80, 0.50), smoothstep(0.3, 1.0, uAsa)), on * 0.66 * exp(-d / 230.0));
  c += vec3(1.0, 0.62, 0.30) * exp(-max(d - 92.0, 0.0) / 60.0) * 0.32 * on * (1.0 + uPulse);
  c = mix(c, mix(vec3(0.93, 0.22, 0.13), vec3(0.86, 0.13, 0.11), smoothstep(60.0, -90.0, s.y)), on * (1.0 - smoothstep(92.0 - aa, 92.0 + aa, d)));
  // 雲の海(飛んでいる間)
  if (uUmi > 0.0 && p.y < uK.w + 6.0) {
    float h = max(uK.w - p.y, 1.5), dep = (uK.y - FL) * ${f(C)} / h; vec2 v = vec2(p.x * dep / ${f(C)}, uK.z - dep); float cs = cos(uK.x), sn = sin(uK.x); vec2 w = vec2(cs * v.x - sn * v.y, sn * v.x + cs * v.y);
    vec2 t = w / 1900.0; vec2 L = vec2(-0.010, -0.014);
    float a = texture(uKumo, t).r * 0.62 + texture(uKumo, t * 3.1 + 0.37).r * 0.38, b = texture(uKumo, t + L).r * 0.62 + texture(uKumo, t * 3.1 + 0.37 + L).r * 0.38;
    float hi = smoothstep(0.30, 0.72, a), li = clamp(0.5 + (a - b) * 5.5, 0.0, 1.0);
    vec3 kage = mix(vec3(0.22, 0.17, 0.36), vec3(0.62, 0.44, 0.58), smoothstep(0.1, 0.8, uAsa)), hikari = mix(vec3(0.72, 0.48, 0.56), vec3(1.0, 0.90, 0.74), smoothstep(0.1, 0.75, uAsa));
    vec3 k = mix(kage, hikari, li * 0.75 + hi * 0.25); k = mix(moyaIro(), k, smoothstep(0.0, 120.0, h));
    c = mix(c, k, uUmi * smoothstep(-6.0, 14.0, uK.w - p.y + 6.0));
  }
  c = mix(c, moyaIro(), moya(max(p.y, FL)) * (1.0 - uUmi * 0.5));
  if (yuka) {
    vec3 washi = vec3(0.984, 0.961, 0.910);                           // ページの地の色 #fbf5e8
    vec3 r = vec3(0.0); float al = 0.0, a0 = hash(gl_FragCoord.xy) * 6.2832, rad = (0.5 + dy * 0.05) * uV.z;
    if (dy < 260.0) { for (int i = 0; i < 10; i++) { float fi = float(i) + 0.5, a = a0 + fi * 2.39996, q = sqrt(fi / 10.0) * rad; vec4 t = texture(uRef, (gl_FragCoord.xy + vec2(cos(a) * 0.7 * q + wob * uV.z, sin(a) * q)) / uRes); r += t.rgb; al += t.a; } r /= 10.0; al /= 10.0; }
    vec3 w = mix(moyaIro(), washi, 1.0 - 0.72 * exp(-dy / 46.0));
    w = mix(w, r / max(al, 0.01), al * 0.62 * exp(-dy / 70.0));
    float hik = smoothstep(0.80, 0.98, sin(dy * 0.9 + p.x * 0.01) * 0.5 + 0.5) * smoothstep(0.35, 0.65, texture(uKumo, vec2(p.x * 0.004, dy * 0.02)).r);
    w += vec3(1.0, 0.9, 0.7) * hik * 0.14 * exp(-dy / 60.0);
    w *= 1.0 - 0.38 * exp(-pow(dy / 6.0, 2.0)) * (1.0 - smoothstep(215.0, 250.0, abs(p.x)));
    c = mix(c, w, uFloor);
  }
  o = vec4(c + (hash(gl_FragCoord.xy + 7.0) - 0.5) / 255.0, 1.0);
}`;
const FUJI_VS = HEAD + CAMV + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in float aR; out vec3 vN; out vec3 vW; out float vR; out vec2 vS;
void main(){ vec3 m = mie(aP); vN = aN; vW = aP; vR = aR; vS = m.xy; gl_Position = clip(m.xy, m.z); }`;
const FUJI_FS = HEAD + IRO + `in vec3 vN; in vec3 vW; in float vR; in vec2 vS; out vec4 o; uniform float uUmi; uniform float uFloor; uniform sampler2D uKumo; uniform float uAtsu;
void main(){
  if (uFloor > 0.0 && vS.y < mix(-4000.0, FL, step(0.001, uFloor))) discard;
  vec3 n = normalize(vN); float a = smoothstep(0.1, 0.95, uAsa), wy = FL + (vW.y - FL) / ${f(TAKA)};
  float li = clamp(dot(n, normalize(vec3(-0.62, 0.42, 0.66))), 0.0, 1.0), ma = clamp(dot(n, normalize(vec3(0.0, 0.25, -1.0))), 0.0, 1.0);
  float dep = clamp((300.0 - wy) / 560.0, 0.0, 1.0);
  vec3 ao = mix(vec3(0.13, 0.24, 0.50), vec3(0.42, 0.58, 0.76), smoothstep(0.1, 1.0, dep)); ao *= mix(0.62, 1.32, smoothstep(0.15, 0.85, li));
  ao = mix(vec3(0.13, 0.12, 0.30) * (0.6 + li), ao, a);
  float yuki = smoothstep(-5.0, 5.0, wy - (236.0 - 168.0 * vR + (texture(uKumo, vW.xz / 160.0).r - 0.5) * 60.0));
  vec3 sn = mix(vec3(0.60, 0.69, 0.88), vec3(1.0, 0.992, 0.97), smoothstep(0.28, 0.62, li)); sn = mix(vec3(0.42, 0.38, 0.62) + vec3(0.42, 0.24, 0.22) * smoothstep(0.2, 0.8, li), sn, a);
  vec3 c = mix(ao, sn, yuki);
  c += vec3(1.0, 0.50, 0.24) * pow(ma, 2.0) * 0.5 * uSun.z * (1.0 - 0.6 * a);
  c += vec3(1.0, 0.75, 0.35) * uAtsu * exp(-pow(max(300.0 - wy, 0.0) / 46.0, 1.3)) * 1.6;            // 飛び出す前の 山頂の光
  c = mix(c, moyaIro(), max(moya(vS.y) * (1.0 - uUmi * 0.6), uUmi * smoothstep(-40.0, -215.0, vW.y + (texture(uKumo, vW.xz / 900.0).r - 0.5) * 120.0)));
  o = vec4(c, 1.0);
}`;
// 雲のかたまり(手前を流れる)・ドーンの土けむりがわりの雲・金ぱくと紙ふぶき
const TSUBU_VS = HEAD + CAMV + `uniform float uE; uniform highp int uM; out vec2 q; out vec4 vC; out float vK; flat out float vI;
float r1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
void main(){
  float i = float(gl_InstanceID); vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0; q = c; vI = i; vK = 0.0;
  if (uM == 0) { // 飛んでいる間の 雲
    vec3 w = vec3((r1(i + 1.0) - 0.5) * 3000.0, -190.0 + r1(i + 2.0) * 150.0, 900.0 + r1(i + 3.0) * 4200.0); float cs = cos(0.72), sn = sin(0.72); w = vec3(cs * w.x + sn * w.z, w.y, -sn * w.x + cs * w.z);
    vec3 m = mie(w); if (m.z < 160.0) { gl_Position = vec4(9.0); return; }
    float a = smoothstep(160.0, 700.0, m.z) * smoothstep(4200.0, 2200.0, m.z) * (1.0 - smoothstep(1.7, 2.3, uE)); vC = vec4(1.0, 1.0, 1.0, a * 0.8);
    gl_Position = clip(m.xy + c * vec2(300.0, 130.0) * (0.7 + r1(i + 4.0)) * ${f(C)} / m.z, m.z); gl_Position.z = 0.0;
  } else if (uM == 1) { // ドーンで 横に広がる 雲
    float t = uE - ${f(SHOGEKI)}, a = r1(i + 7.0) * 6.2832, k = 1.0 - exp(-t * 4.2), sp = 260.0 + 560.0 * r1(i + 8.0); vec2 p = vec2(cos(a) * sp * 1.15, sin(a) * sp * 0.5 - 150.0) * k;
    vC = vec4(1.0, 1.0, 1.0, step(0.0, t) * 0.85 * (1.0 - smoothstep(0.15, 1.15, t))); float z = (90.0 + 170.0 * r1(i + 9.0)) * (0.4 + 1.1 * k); gl_Position = clip(p + c * vec2(z * 1.5, z), ${f(C)}); gl_Position.z = 0.0;
  } else { // 金ぱく・紅白の紙。奥から こちらへ はじける
    float t = max(uE - ${f(SHOGEKI)}, 0.0), a = r1(i + 11.0) * 6.2832, u = r1(i + 12.0), k = 1.0 - exp(-t * 3.0);
    vec3 v = vec3(cos(a) * (190.0 + 520.0 * u), sin(a) * (240.0 + 560.0 * u) + 260.0, 200.0 + 1750.0 * r1(i + 13.0));
    vec3 p = v * k * 0.95 + vec3(sin(t * 2.0 + i) * 16.0, -150.0 * t * t * 0.55 - 34.0 * t, 0.0); float pz = ${f(C)} / (${f(C)} - min(p.z, 2200.0)), al = i * 2.4 + t * (3.0 + 6.0 * u), cs = cos(al), sn = sin(al);
    vec2 l = c * mix(6.5, 13.0, r1(i + 14.0)) * vec2(1.0, 0.62); l.y *= sin(al * 1.7 + i); vK = 0.62 + 0.55 * abs(sin(al * 1.7 + i)); l = mat2(cs, sn, -sn, cs) * l;
    float n = mod(i, 5.0); vec3 col = n < 2.0 ? vec3(0.95, 0.70, 0.24) : n < 3.0 ? vec3(0.80, 0.07, 0.10) : n < 4.0 ? vec3(1.0, 0.97, 0.92) : vec3(0.96, 0.55, 0.62);
    vec2 z = (p.xy) * pz; vC = vec4(col, step(0.001, t) * smoothstep(-330.0, -190.0, z.y) * (1.0 - smoothstep(1.5, 2.15, t) * step(0.13, r1(i + 15.0)))); gl_Position = clip(z + l * pz, ${f(C)}); gl_Position.z = 0.0;
  }
}`;
const TSUBU_FS = HEAD + IRO + `in vec2 q; in vec4 vC; in float vK; flat in float vI; out vec4 o; uniform highp int uM; uniform sampler2D uKumo;
void main(){
  if (uM == 2) { o = vec4(vC.rgb * vK, 1.0) * vC.a; return; }
  float n = texture(uKumo, q * 0.17 + vI * 0.137).r, d = length(q), a = smoothstep(1.0, 0.15, d + (0.5 - n) * 1.25) * smoothstep(1.0, 0.75, d) * vC.a;
  vec3 c = mix(mix(vec3(0.44, 0.32, 0.50), vec3(0.94, 0.72, 0.66), smoothstep(0.0, 0.6, uAsa)), mix(vec3(0.86, 0.60, 0.62), vec3(1.0, 0.965, 0.88), smoothstep(0.0, 0.7, uAsa)), smoothstep(-0.5, 0.6, q.y + (n - 0.5) * 1.5));
  o = vec4(c, 1.0) * a;
}`;
// いちばん上に重ねる物: 金の すやり霞・ドーンの輪
const UE = HEAD + IRO + `in vec2 uv; out vec4 o; uniform vec4 uV; uniform float uE; uniform float uKs;
float kasumi(vec2 p, vec2 c, float w, float h){ vec2 q = abs(p - c) - vec2(w - h, 0.0); return length(vec2(max(q.x, 0.0), q.y)) - h; }
void main(){
  vec2 p = (gl_FragCoord.xy - uV.xy) / uV.z; float aa = 0.8 / uV.z, sl = (1.0 - uKs) * 260.0;
  float k = min(min(kasumi(p, vec2(-330.0 - sl, 150.0), 190.0, 17.0), kasumi(p, vec2(-420.0 - sl, 112.0), 210.0, 21.0)), min(min(kasumi(p, vec2(340.0 + sl, 60.0), 175.0, 17.0), kasumi(p, vec2(400.0 + sl, 20.0), 215.0, 21.0)), min(kasumi(p, vec2(-390.0 - sl, -96.0), 220.0, 18.0), kasumi(p, vec2(330.0 + sl, 330.0), 130.0, 15.0))));
  // 金ぱくの雲: 細かい砂子(すなご)・上から下へ ゆるい つや・ふちに 細い線
  float tsuya = smoothstep(-21.0, -3.0, k);
  vec3 kc = mix(vec3(0.99, 0.87, 0.56), vec3(0.90, 0.68, 0.30), tsuya * 0.55 + 0.45 * smoothstep(0.4, 0.9, h21(floor(p / 2.2))));
  kc += vec3(1.0, 0.95, 0.8) * 0.16 * step(0.93, h21(floor(p / 3.1) + 7.0));
  kc = mix(kc, vec3(0.74, 0.50, 0.16), 1.0 - smoothstep(0.7, 0.7 + aa * 1.6, abs(k + 1.2)));
  float a = (1.0 - smoothstep(-aa, aa, k)) * smoothstep(0.0, 0.25, uKs) * 0.94; o = vec4(kc * a, a);
  float t = uE - ${f(SHOGEKI)}; if (t > 0.0 && t < 0.7) { float r = 1500.0 * (1.0 - exp(-t * 3.4)), d = abs(length(p * vec2(1.0, 1.12)) - r), w = 14.0 + 120.0 * t, g = exp(-pow(d / w, 2.0)) * pow(1.0 - t / 0.7, 1.6) * 0.85; o = o * (1.0 - g) + vec4(vec3(1.0, 0.93, 0.76), 1.0) * g; }
}`;

// ---------------------------------------------------------------- 舞台
export function createStage(canvas) {
  let gl = null;
  try { gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }); } catch { gl = null; }
  if (!gl) return null;
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) || "shader"); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link " + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  let P;
  try { P = { band: prog(VS, nuriE.band), word: prog(WORD_VS, nuriE.word), comp: prog(FULL, nuriE.comp), blur: prog(FULL, BLUR_FS), sky: prog(FULL, SKY), fuji: prog(FUJI_VS, FUJI_FS), tsubu: prog(TSUBU_VS, TSUBU_FS), ue: prog(FULL, UE) }; } catch (e) { if (typeof window !== "undefined") window.__stageError = String(e); return null; }
  const buf = (kind, data) => { gl.bindBuffer(kind, gl.createBuffer()); gl.bufferData(kind, data, gl.STATIC_DRAW); };
  const at = (loc, n, st, off) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, st, off); };
  const mesh = (arr) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); buf(gl.ARRAY_BUFFER, new Float32Array(arr)); at(0, 3, 24, 0); at(1, 3, 24, 12); return { v, n: arr.length / 6 }; };
  const bands = [mesh(solid(OUTER.pts)), mesh(solid(INNER.pts))], empty = gl.createVertexArray();
  const fm = fujiMesh(), fv = gl.createVertexArray(); gl.bindVertexArray(fv); buf(gl.ARRAY_BUFFER, fm.v); at(0, 3, 28, 0); at(1, 3, 28, 12); at(2, 1, 28, 24); buf(gl.ELEMENT_ARRAY_BUFFER, fm.i); gl.bindVertexArray(null);
  const field = wordField();
  if (!field) return null;
  const tex = (w, h, inf, fmt, type, data, wrap = gl.CLAMP_TO_EDGE) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inf, w, h, 0, fmt, type, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const wordT = tex(WT.w, WT.h, gl.R16F, gl.RED, gl.FLOAT, field), kumoT = tex(128, 128, gl.R8, gl.RED, gl.UNSIGNED_BYTE, kumoE(), gl.REPEAT);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  let W = 0, H = 0, R = null;
  const target = (w, h, depth) => {
    const t = tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null), b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    let d = null; if (depth) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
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
  function use(k, st) {
    const { p, u } = P[k]; gl.useProgram(p);
    gl.uniform4f(u.uV ?? null, st.vx, H - st.vy, st.rs, 0); gl.uniform2f(u.uRes ?? null, W, H); gl.uniform4f(u.uK ?? null, ...st.k); gl.uniform1f(u.uAsa ?? null, st.asa); gl.uniform3f(u.uSun ?? null, ...st.sun); gl.uniform1f(u.uPulse ?? null, st.flash * 3);
    gl.uniform1f(u.uE ?? null, st.e); gl.uniform1f(u.uUmi ?? null, st.umi); gl.uniform1f(u.uFloor ?? null, st.floor); if (u.uKumo) bindT(u.uKumo, 1, kumoT);
    return u;
  }
  function draw(st) {
    const cam = [(st.s * 2) / W, (st.s * 2) / H, (st.cx / W) * 2 - 1, 1 - (st.cy / H) * 2];
    const drawBands = (m) => {
      const { p, u } = P.band; gl.useProgram(p);
      gl.uniformMatrix4fv(u.uM, false, m); gl.uniform4fv(u.uCam, cam); gl.uniform1f(u.uD, st.D); gl.uniform1f(u.uFill, 99); gl.uniform1f(u.uGain, 1); gl.uniform1i(u.uSS, st.fine ? 4 : 1); gl.uniform1f(u.uLight, st.light); gl.uniform1f(u.uFlash, st.flash * 0.5 + st.atsu * 2.4);
      for (let i = 0; i < 2; i++) { gl.uniform1i(u.uWhich, i); gl.bindVertexArray(bands[i].v); gl.drawArrays(gl.TRIANGLES, 0, bands[i].n); }
    };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.ref.b); gl.viewport(0, 0, R.ref.w, R.ref.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (st.floor > 0.002) drawBands(mul(MIRROR, st.model));
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.ms); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); { const u = use("sky", st); bindT(u.uRef, 0, R.ref.t); full(); }
    gl.enable(gl.DEPTH_TEST); { const u = use("fuji", st); gl.uniform1f(u.uAtsu, st.yama); gl.bindVertexArray(fv); gl.drawElements(gl.TRIANGLES, fm.i.length, gl.UNSIGNED_SHORT, 0); }
    const awai = () => { gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
    const tsubu = (m, n) => { const u = use("tsubu", st); gl.uniform1i(u.uM, m); gl.bindVertexArray(empty); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
    awai();
    if (st.e < 2.3) tsubu(0, 34);
    if (st.e > SHOGEKI && st.e < SHOGEKI + 1.2) tsubu(1, 34);
    if (st.ks > 0 || (st.e > SHOGEKI && st.e < SHOGEKI + 0.7)) { const u = use("ue", st); gl.uniform1f(u.uKs, st.ks); full(); }
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    if (st.s > 0) { gl.clear(gl.DEPTH_BUFFER_BIT); drawBands(st.model); }
    awai();
    if (st.e > SHOGEKI) tsubu(2, 230);
    if (st.word.in > 0) {
      const { p, u } = P.word; gl.useProgram(p); const k = st.word.h / WT.cap;
      gl.uniform4f(u.uBox, st.word.x - WT.padX * k, H - st.word.y - (WT.cap + WT.padY) * k, WT.w * k, WT.h * k); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uPx, k); gl.uniform1f(u.uIn, st.word.in * 1.3); gl.uniform1f(u.uSweep, st.word.sweep); gl.uniform1f(u.uLight, 0); gl.uniform1f(u.uFlash, 0);
      bindT(u.uT, 0, wordT); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.main.b); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    { const { p, u } = P.blur; gl.useProgram(p);
      const pass = (src, dst, x, y, cut) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.b); gl.viewport(0, 0, dst.w, dst.h); bindT(u.uT, 0, src.t); gl.uniform2f(u.uS, x, y); gl.uniform1f(u.uCut, cut); full(); };
      pass(R.main, R.a1, 1 / R.a1.w, 0, 0.7); pass(R.a1, R.b1, 0, 1 / R.a1.h, 0); pass(R.b1, R.a2, 1 / R.a2.w, 0, 0); pass(R.a2, R.b2, 0, 1 / R.a2.h, 0); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    { const { p, u } = P.comp; gl.useProgram(p); bindT(u.uT, 0, R.main.t); bindT(u.uB1, 1, R.b1.t); bindT(u.uB2, 2, R.b2.t); gl.uniform1f(u.uBloom, st.bloom); gl.uniform1f(u.uFlash, st.flash * 0.22); gl.uniform2f(u.uFade, 0, 0.16); full(); }
  }
  const px = new Uint8Array(4);
  return {
    draw, size, lost: () => gl.isContextLost(), get w() { return W; }, get h() { return H; },
    /** 描き終わるまで待つ(重さを測るとき) */
    wait() { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); },
    dispose() { const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); },
  };
}

/** t 秒目の形(lay・W・H は stage3d.js と同じ) */
export function stateAt(t, short, lay, W, H) {
  const T0 = short ? 1.6 : 0, e = Math.min(t + T0, 5.2), rs = lay.logo.h / LOGO_H;
  // カメラ: 雲の上を低く飛んで、富士山の正面へ回りこむ
  const g = inOut(range(e, -0.7, 2.75)), yaw = -0.95 * (1 - g), dist = lerp(6900, C, smooth(range(e, 0, 2.7))), kh = lerp(-60, -200, smooth(range(e, 1.2, 3.3))), hor = lerp(-120, -200, smooth(range(e, 0.8, 3.2)));
  const asa = lerp(0.10, 0.58, smooth(range(e, 0.4, 2.7))) + 0.42 * smooth(range(e, SHOGEKI, 3.5));
  const sz = -9000, sx = Math.sin(yaw) * sz, sd = dist - Math.cos(yaw) * sz, agaru = smooth(range(e, 0.7, 3.0));
  const sun = [(sx * C) / sd + 122 * agaru, lerp(-260, 374, agaru), smooth(range(e, 0.5, 1.2))];
  // 山頂の場所(画面)
  const yx = lay.logo.cx, yy = lay.logo.cy - (hor + (ITADAKI - kh) * (C / dist)) * rs;
  // ロゴ: 山頂の小さな光 → 回りながら こちらへ → ドーン → 定位置
  const a = range(e, 1.72, SHOGEKI), da = a * a * a, big = Math.max((W * 1.16) / LOGO_W, Math.min((H * 0.62) / LOGO_H, (W * 1.5) / LOGO_W));
  const b = range(e, SHOGEKI + 0.16, 3.85), ut = Math.max(0, e - SHOGEKI);
  const bm = out3(b) * 0.55 + inOut(b) * 0.45, hazu = e > SHOGEKI ? Math.exp(-ut * 7) * Math.cos(ut * 30) * 0.10 : 0;
  const s = a <= 0 ? 0 : e < SHOGEKI ? lerp(0.012, 1, da) * big : lerp(big, rs, bm) * (1 + hazu);
  const mx = W / 2, my = H * 0.44, arc = Math.sin(Math.PI * Math.min(1, a * 1.02)) * H * 0.075;
  const mawa = 1 - (1 - (1 - a) * (1 - a)); // 1 → 0
  const yaw2 = -Math.PI * 4 * mawa + 0.34 * Math.exp(-ut * 3.2) * (e > SHOGEKI ? Math.cos(ut * 6.5) : 1) * smooth(a) * (1 - b), pitch = 0.5 * mawa * Math.sin(a * 9) + 0.10 * (1 - b) * smooth(a), roll = -1.2 * mawa;
  const flash = e < SHOGEKI ? 0 : Math.exp(-ut * 5.2) * 0.5, yure = flash * rs * 76 * (short ? 0.7 : 1), qx = Math.sin(e * 97) * yure, qy = Math.cos(e * 83) * yure;
  const end = short ? DURATION.short + T0 : DURATION.long;
  return {
    e, s, D: FOCAL, rs, model: mul(mul(rotX(pitch + MUKI[1] * smooth(b)), mul(rotY(yaw2 + MUKI[0] * smooth(b)), rotZ(roll))), NOBASU),
    cx: (e < SHOGEKI ? lerp(yx, mx, da) : lerp(mx, lay.logo.cx, bm)) + qx * 0.5, cy: (e < SHOGEKI ? lerp(yy, my, a * a) - arc : lerp(my, lay.logo.cy, bm)) + qy * 0.5,
    vx: lay.logo.cx + qx, vy: lay.logo.cy + qy, k: [yaw, kh, dist, hor], asa, sun, umi: 1 - smooth(range(e, 2.75, 3.6)), floor: smooth(range(e, 3.0, 3.9)), ks: out3(range(e, 3.1, 4.3)),
    yama: smooth(range(e, 1.25, 1.8)) * (1 - smooth(range(e, 1.95, 2.5))), atsu: Math.pow(1 - a, 2), light: (1 - out3(range(e, SHOGEKI, end))) * 1.9, flash, bloom: lerp(0.85, 0.02, range(asa, 0.35, 0.95)) + flash * 0.4 + 0.5 * (a > 0 && a < 1 ? 1 - a : 0),
    word: { ...lay.word, in: out3(range(e, 3.45, 4.35)), sweep: lerp(-0.2, 1.4, range(e, 3.7, end)) },
  };
}
export const restAt = (lay, W, H) => ({ ...stateAt(99, false, lay, W, H), fine: true });
