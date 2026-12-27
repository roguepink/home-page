// ROGUE PINK の マスコットの 立体(お正月の半てん)。2026-12-27 ノブさん「キャラクターを前面に出して、メインで挨拶までさせたい」
//   もとの絵 public/shogatsu/mascot.webp に合わせて、計算で形を作る(絵も 外の部品も 使わない = 読みこみは とても軽い)
//   1 = もとの絵の 100px。足もと = 0、頭のてっぺん = 約8.9。手は2本・性別なし。片目だけつぶる形は作らない
import { svgPath, kit } from "@/components/intro/stage3d";
const { HEAD, mul, rotX, rotY, rotZ } = kit;
const PI = Math.PI, TAU = PI * 2;
const mv = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const sc = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
const chain = (...m) => m.reduce((a, b) => mul(a, b));

// ---------------------------------------------------------------- 形(位置3・向き3・uv2)
/** 面: fn(u,v) → 位置。向きは となりの点から計算する */
function men(fn, nu, nv, flip) {
  const V = [], I = [], e = 1e-3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, vv = Math.min(1 - e * 2, Math.max(e * 2, v)), p = fn(u, v), a = fn(u + e, vv), b = fn(u - e, vv), c = fn(u, vv + e), d = fn(u, vv - e);
    const x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = (Math.hypot(...n) || 1) * (flip ? -1 : 1); n = n.map((k) => k / l);
    V.push(...p, ...n, u, v);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, w = nu + 1; if (flip) I.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); else I.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); }
  return { V, I };
}
const tama = (rx, ry, rz, nu = 28, nv = 18) => men((u, v) => { const a = u * TAU, b = v * PI, s = Math.sin(b); return [Math.sin(a) * s * rx, -Math.cos(b) * ry, Math.cos(a) * s * rz]; }, nu, nv);
// なめらかに つなぐ(点の列 [値, ...] を v で たどる)
const nami = (P, v) => { const x = v * (P.length - 1), i = Math.min(P.length - 2, Math.max(0, Math.floor(x))), t = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); };
/** 回して作る形。P = [[半径, 高さ]…](下から上)、za = 前後のつぶし、a0(v) = 前のあき */
const kaiten = (P, za = 1, nu = 32, nv = 18, a0) => men((u, v) => { const [r, y] = nami(P, v), g = a0 ? a0(v) : 0, a = g + u * (TAU - 2 * g); return [Math.sin(a) * r, y, Math.cos(a) * r * za]; }, nu, nv);
/** 管 */
function kuda(path, r, n = 24, m = 8, toji) {
  return men((u, v) => {
    const t = toji ? v : Math.min(1, Math.max(0, v)), e = 1e-3, c = path(t), a = path(t + e), b = path(t - e); let T = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const l = Math.hypot(...T) || 1; T = T.map((k) => k / l);
    const up = Math.abs(T[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]; let A = [up[1] * T[2] - up[2] * T[1], up[2] * T[0] - up[0] * T[2], up[0] * T[1] - up[1] * T[0]]; const la = Math.hypot(...A); A = A.map((k) => k / la);
    const B = [T[1] * A[2] - T[2] * A[1], T[2] * A[0] - T[0] * A[2], T[0] * A[1] - T[1] * A[0]], w = u * TAU, R = typeof r === "function" ? r(u, t) : r;
    return [0, 1, 2].map((k) => c[k] + (A[k] * Math.cos(w) + B[k] * Math.sin(w)) * R);
  }, m, n);
}
/** 板(まるい角の いた) */
function ita(P, d) {
  const V = [], I = [], n = P.length, put = (x, y, z, a, b, c) => { V.push(x, y, z, a, b, c, x, y); return V.length / 8 - 1; };
  for (const s of [1, -1]) { const o = V.length / 8; for (const p of P) put(p[0], p[1], s * d, 0, 0, s); for (let i = 1; i < n - 1; i++) I.push(...(s > 0 ? [o, o + i, o + i + 1] : [o, o + i + 1, o + i])); }
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y), q = put(a[0], a[1], d, x / l, y / l, 0); put(b[0], b[1], d, x / l, y / l, 0); put(b[0], b[1], -d, x / l, y / l, 0); put(a[0], a[1], -d, x / l, y / l, 0); I.push(q, q + 3, q + 2, q, q + 2, q + 1); }
  return { V, I };
}

/** いくつかの形を 1つにまとめる(動かす行列つき) */
function matome(L) {
  const V = [], I = [];
  for (const [g, m] of L) {
    const o = V.length / 8;
    for (let i = 0; i < g.V.length; i += 8) {
      const [x, y, z, a, b, c, u, v] = g.V.slice(i, i + 8), n = [m[0] * a + m[4] * b + m[8] * c, m[1] * a + m[5] * b + m[9] * c, m[2] * a + m[6] * b + m[10] * c], l = Math.hypot(...n) || 1;
      V.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], n[0] / l, n[1] / l, n[2] / l, u, v);
    }
    for (const i of g.I) I.push(i + o);
  }
  return { V, I };
}
/** もこもこ: だ円の上に 玉を ならべる */
function moko(n, rx, ry, rz, r, skip) {
  const t = tama(1, 1, 1, 12, 8), L = [[tama(rx * 0.96, ry * 0.96, rz * 0.96, 20, 12), mv(0, 0, 0)]];
  for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, k = Math.sqrt(1 - y * y), a = i * 2.39996, p = [Math.cos(a) * k, y, Math.sin(a) * k]; if (skip && skip(p)) continue; const q = r * (0.88 + 0.24 * ((i * 0.618) % 1)); L.push([t, chain(mv(p[0] * rx, p[1] * ry, p[2] * rz), sc(q, q, q))]); }
  return matome(L);
}

// ---------------------------------------------------------------- 絵の具
const VS = HEAD + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU;
uniform mat4 uM; uniform vec4 uC; uniform vec2 uZ; uniform float uFuchi; out vec3 vN; out vec3 vP; out vec3 vO; out vec2 vU;
void main(){ vec3 p = (uM * vec4(aP, 1.0)).xyz; vN = mat3(uM) * aN; vP = p; vO = aP; vU = aU; float d = uC.w - p.z; vec2 q = (p.xy - vec2(0.0, uC.z)) * uC.xy;
  vec2 n = normalize(vN.xy * uC.xy + 1e-5) * uFuchi * uZ; q = q / d + n; gl_Position = vec4(q * d, (d - 14.0) / 60.0 * d, d); if (uFuchi > 0.0) gl_Position.z += 0.0006 * d; }`;
const FS = HEAD + `in vec3 vN; in vec3 vP; in vec3 vO; in vec2 vU; out vec4 o;
uniform highp int uS; uniform vec3 uI; uniform vec3 uJ; uniform vec4 uC; uniform vec4 uKao; uniform vec2 uMe; uniform sampler2D uT; uniform float uFuchi;
const vec3 SEN = vec3(0.55, 0.13, 0.30);
float seg(vec2 p, vec2 a, vec2 b){ vec2 e = b - a, w = p - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0)); }
float asanoha(vec2 p){ vec2 q = vec2(p.x - p.y * 0.57735, p.y * 1.1547), fr = fract(q); vec2 a = vec2(0.0), b = vec2(1.0, 0.0), c = vec2(0.5, 0.8660); vec2 l = vec2(fr.x + fr.y * 0.5, fr.y * 0.8660); if (fr.x + fr.y > 1.0) a = vec2(1.5, 0.8660); vec2 m = (a + b + c) / 3.0; return min(min(min(seg(l, a, b), seg(l, b, c)), seg(l, c, a)), min(min(seg(l, m, a), seg(l, m, b)), seg(l, m, c))); }
float me(float d, float a){ return 1.0 - smoothstep(-a, a, d); }
void main(){
  if (uFuchi > 0.0) { o = vec4(uJ, 1.0); return; }
  vec3 n = normalize(vN), V = normalize(vec3(0.0, uC.z, uC.w) - vP); if (!gl_FrontFacing) n = -n;
  vec3 c = uI; float tsuya = 0.35, a;
  if (uS == 1) { // 頭と 顔
    c = mix(vec3(0.95, 0.44, 0.66), vec3(1.0, 0.76, 0.85), smoothstep(-2.0, 1.6, vO.y)); tsuya = 0.8;
    if (vO.z > 0.0) {
      vec2 p = vO.xy; a = max(fwidth(p.y), 0.004) * 0.9; float d = (length(vec2(p.x / 2.10, (p.y + 0.22) / 1.72)) - 1.0) * 1.75;
      c = mix(c, vec3(0.86, 0.36, 0.58), me(abs(d) - 0.030, a)); c = mix(c, mix(vec3(1.0, 0.885, 0.925), vec3(1.0, 0.945, 0.965), smoothstep(-1.8, 1.2, p.y)), me(d + 0.03, a));
      vec2 q = vec2(abs(p.x), p.y); // ほっぺ
      c = mix(c, vec3(1.0, 0.62, 0.67), 0.9 * me((length((q - vec2(1.48, -0.90)) / vec2(0.33, 0.20)) - 1.0) * 0.2, a * 1.5));
      // 目(両目は いつも同じ形)
      vec2 e = vec2(abs(p.x - uMe.x * 0.10) - 1.17, p.y + 0.17 - uMe.y * 0.10); float ak = uKao.x;
      if (ak > 0.25) { vec2 z = vec2(0.45, 0.50 * min(ak, 1.0)); float s = (length(e / z) - 1.0) * z.y; vec3 hi = mix(vec3(0.93, 0.40, 0.62), vec3(0.50, 0.13, 0.32), smoothstep(-0.36, 0.12, e.y));
        c = mix(c, hi, me(s, a)); c = mix(c, vec3(0.55, 0.14, 0.33), me(abs(s + 0.02) - 0.022, a));
        vec2 w = vec2((p.x < uMe.x * 0.10 ? -1.0 : 1.0) * e.x, e.y); c = mix(c, vec3(1.0), me(length(w - vec2(-0.155, 0.20 * ak)) - 0.14 * min(ak, 1.0), a) * me(s, a)); c = mix(c, vec3(1.0), me(length(w - vec2(0.21, -0.19 * ak)) - 0.068 * min(ak, 1.0), a) * me(s, a)); }
      else { float y = -0.02 + 0.55 * e.x * e.x * -1.0; float s = abs(e.y - (0.10 + y * 1.4)) / sqrt(1.0 + pow(1.54 * e.x, 2.0)); c = mix(c, SEN, me(max(s - 0.05, abs(e.x) - 0.40), a)); }
      // 口: 開き uKao.y・横幅 uKao.z
      vec2 m = p - vec2(uMe.x * 0.05, -0.80); float ha = 0.40 * uKao.z, op = uKao.y, t = clamp(m.x / ha, -1.0, 1.0), ue = -0.22 * (1.0 - t * t) * (1.0 - 0.75 * smoothstep(0.0, 0.35, op)), sh = ue - op * 0.62 * sqrt(max(1.0 - t * t, 0.0));
      float naka = max(max(m.y - ue, sh - m.y), abs(m.x) - ha), sl = 0.44 * abs(t) / ha * 0.5;
      if (op > 0.03) { vec3 kuchi = mix(vec3(0.46, 0.07, 0.20), vec3(0.95, 0.42, 0.50), me((length((m - vec2(0.0, sh * 0.72 + ue * 0.28 - op * 0.22 )) / vec2(ha * 0.72, op * 0.34 + 0.01)) - 1.0) * 0.1, a)); c = mix(c, kuchi, me(naka, a)); }
      float ln = min(abs(m.y - ue) / sqrt(1.0 + sl * sl), op > 0.03 ? abs(m.y - sh) * 0.75 : 9.0); ln = max(ln - 0.042, abs(m.x) - ha - 0.02); c = mix(c, SEN, me(ln, a));
    }
  } else if (uS == 2) { vec2 q = vec2(vO.x / 1.50 + 0.5, (vO.y - 2.36) / 1.58); if (vO.z > 0.0 && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { float r = textureLod(uT, vec2(q.x * 0.5, 1.0 - q.y), 0.6).r; c = mix(c, mix(vec3(0.84, 0.26, 0.52), vec3(0.97, 0.56, 0.74), q.y), r); } }
  else if (uS == 3) { a = asanoha(vU * uJ.xy); float w = fwidth(vU.x * uJ.x) + fwidth(vU.y * uJ.y); c = mix(c, vec3(0.93, 0.70, 0.33), 0.86 * (1.0 - smoothstep(0.010, 0.016 + w * 0.7, a))); tsuya = 0.12; if (!gl_FrontFacing) c = vec3(0.16, 0.36, 0.27); }
  else if (uS == 4) { float s = fract(vU.y * uJ.x + vU.x), w = fwidth(vU.y * uJ.x + vU.x); w = min(w, 0.3); c = mix(vec3(0.99, 0.97, 0.93), vec3(0.92, 0.70, 0.30), smoothstep(0.5 - w, 0.5, s) * (1.0 - smoothstep(1.0 - w, 1.0, s))); c *= 0.72 + 0.28 * smoothstep(0.0, 0.14, min(abs(s - 0.5), min(s, 1.0 - s)) * 2.0); tsuya = 0.1; }
  else if (uS == 5) { c *= 0.93 + 0.07 * sin(vO.y * 34.0 + sin(vO.x * 3.0) * 2.0); vec2 q = vec2(vO.x / 1.3 + 0.5, (vO.y + 0.62) / 1.3); if (vO.z > 0.05 && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) c = mix(c, vec3(0.70, 0.08, 0.12), textureLod(uT, vec2(0.5 + q.x * 0.5, 1.0 - q.y), 0.6).r); tsuya = 0.1; }
  else if (uS == 6) { c *= 0.86 + 0.14 * sin(atan(vO.x, vO.z) * 44.0); tsuya = 0.05; }
  else if (uS == 7) { tsuya = 0.15; if (vO.z > 0.0) { vec2 p = vO.xy; a = max(fwidth(p.y), 0.004) * 0.9;
      vec2 q = vec2(abs(p.x), p.y); c = mix(c, vec3(1.0, 0.60, 0.60), 0.85 * me((length((q - vec2(0.46, -0.20)) / vec2(0.155, 0.10)) - 1.0) * 0.1, a * 1.5));
      vec2 e = vec2(q.x - 0.33, p.y - 0.06); if (uKao.w > 0.25) { c = mix(c, vec3(0.26, 0.13, 0.15), me((length(e / vec2(0.115, 0.15 * uKao.w)) - 1.0) * 0.12, a)); vec2 w = vec2((p.x < 0.0 ? -1.0 : 1.0) * e.x, e.y); c = mix(c, vec3(1.0), me(length(w - vec2(-0.035, 0.055)) - 0.042, a)); c = mix(c, vec3(1.0), me(length(w - vec2(0.045, -0.06)) - 0.02, a)); }
      else c = mix(c, vec3(0.26, 0.13, 0.15), me(max(abs(e.y - 0.05 + 3.2 * e.x * e.x) / sqrt(1.0 + 41.0 * e.x * e.x) - 0.024, abs(e.x) - 0.125), a));
      float hn = max(abs(p.x) * 0.9 + (-(p.y + 0.16)) * 0.9 - 0.075, p.y + 0.12); c = mix(c, vec3(0.80, 0.36, 0.42), me(hn, a)); // 鼻
      float yk = length(vec2(abs(p.x) - 0.085, p.y + 0.255)) - 0.085; c = mix(c, vec3(0.36, 0.17, 0.18), me(max(abs(yk) - 0.018, p.y + 0.255), a)); } }
  else if (uS == 8) { float t = fract(vU.y * uJ.x), k = min(t, 1.0 - t); c = mix(c, c * vec3(1.35, 1.25, 1.05), smoothstep(0.0, 0.5, vU.y)); c = mix(vec3(0.86, 0.90, 0.66), c, smoothstep(0.010, 0.030, k)); c *= 0.94 + 0.06 * sin(vU.x * 90.0); tsuya = 0.4; }
  else if (uS == 9) { c *= 0.78 + 0.22 * smoothstep(-0.8, 0.6, sin(vU.x * 6.2832 * 34.0)); tsuya = 0.05; }
  // 光: 左上から あたたかく、下から 照り返し
  float li = dot(n, normalize(vec3(-0.42, 0.66, 0.62))), h = smoothstep(-0.30, 0.55, li);
  vec3 kage = c * mix(vec3(0.72, 0.52, 0.66), vec3(0.86, 0.74, 0.84), c.g); vec3 r = mix(kage, c * vec3(1.03, 1.01, 0.99), h);
  r += c * vec3(0.20, 0.10, 0.08) * max(-n.y, 0.0) * 0.6;
  float sp = pow(max(dot(reflect(-V, n), normalize(vec3(-0.42, 0.72, 0.55))), 0.0), 34.0); r += tsuya * smoothstep(0.25, 0.75, sp) * vec3(1.0, 0.98, 0.97) * 0.62;
  r += vec3(1.0, 0.90, 0.80) * pow(1.0 - max(dot(n, V), 0.0), 3.0) * 0.30 * smoothstep(-0.2, 0.7, n.y + n.x * 0.3);
  o = vec4(clamp(r, 0.0, 1.0), 1.0);
}`;
const KAGE_VS = HEAD + `uniform vec4 uC; uniform vec4 uB; out vec2 q; void main(){ q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0; vec3 p = vec3(uB.x + q.x * uB.z, 0.0, uB.y + q.y * uB.z * 0.75); float d = uC.w - p.z; gl_Position = vec4((p.xy - vec2(0.0, uC.z)) * uC.xy, 0.9 * d, d); }`;
const KAGE_FS = HEAD + `in vec2 q; out vec4 o; uniform vec4 uB; void main(){ float a = smoothstep(1.0, 0.15, length(q)) * 0.42 * uB.w; o = vec4(vec3(0.24, 0.03, 0.04) * a, a); }`;

const PINK = [0.99, 0.70, 0.81], MIDORI = [0.24, 0.50, 0.37], AKA = [0.79, 0.17, 0.17], SHIRO = [1, 0.985, 0.96], FUCHI = [0.42, 0.08, 0.22], FUCHI2 = [0.40, 0.09, 0.12], CHA = [0.50, 0.32, 0.12];

/** cv に マスコットを 用意する。出せない端末では null */
export function createChara(cv, moji) {
  let gl = null;
  try { gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" }); } catch { gl = null; }
  if (!gl) return null;
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) || "shader"); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link " + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u };
  };
  let A, B;
  try { A = prog(VS, FS); B = prog(KAGE_VS, KAGE_FS); } catch (e) { if (typeof window !== "undefined") window.__charaError = String(e); return null; }
  const M = ({ V, I }) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 32, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); return { v, n: I.length }; };
  // おなかの R と 絵馬の字(1枚の絵に 左右ならべる)
  const tc = document.createElement("canvas"); tc.width = 512; tc.height = 256; const g = tc.getContext("2d"); if (!g) return null;
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#fff"; g.save(); g.scale(256 / 490, 256 / 515); g.translate(-122 + 18, -10 + 18); g.fill(new Path2D(svgPath("outer"))); g.fill(new Path2D(svgPath("inner"))); g.restore();
  g.font = `104px ${moji || '"Hiragino Mincho ProN", serif'}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("賀", 384, 74); g.fillText("正", 384, 186);
  const T = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const KP = [[2.14, 1.32], [2.05, 1.9], [1.92, 2.6], [1.74, 3.3], [1.5, 3.85], [1.1, 4.25], [0.62, 4.45]], aki = (v) => 0.52 + 0.30 * v, KZ = 0.66;
  const eri = (s) => men((u, v) => { const [r, y] = nami(KP, v), a = s * (aki(v) - 0.10 + u * 0.17), k = r + 0.05; return [Math.sin(a) * k, y - 0.02, Math.cos(a) * k * KZ + 0.02]; }, 5, 18, s < 0);
  const nawa = (t) => { const a = t * TAU, k = 2.27; return [Math.sin(a) * k, 1.12 + 0.02 * Math.sin(a * 2), Math.cos(a) * k * 0.86 * 0.995]; };
  const E = {
    atama: M(tama(2.6, 2.3, 2.2, 56, 36)), dou: M(kaiten([[0.9, 1.7], [1.06, 2.4], [1.0, 3.3], [0.82, 4.2], [0.6, 4.6]], 0.86)),
    koromo: M(kaiten(KP, KZ, 48, 20, aki)), eriR: M(eri(1)), eriL: M(eri(-1)),
    sode: M(kaiten([[0.80, -1.62], [0.76, -1.2], [0.66, -0.6], [0.52, 0], [0.30, 0.34], [0.01, 0.42]], 0.86, 26, 14)), sodeG: M(kaiten([[0.70, -1.86], [0.84, -1.88], [0.85, -1.72], [0.83, -1.54], [0.76, -1.52]], 0.86, 26, 8)), sodeN: M(kaiten([[0.01, -1.80], [0.74, -1.82]], 0.86, 20, 2)),
    te: M(tama(0.44, 0.54, 0.38, 20, 14)), oya: M(tama(0.17, 0.25, 0.17, 12, 8)),
    koshi: M(tama(1.34, 0.74, 0.98)), suso: M(kaiten([[0.60, 0.60], [0.80, 0.62], [0.82, 0.80], [0.78, 1.2], [0.70, 1.75]], 0.95, 24, 10)), ashi: M(kaiten([[0.50, 0.15], [0.48, 0.5], [0.50, 0.95]], 0.95, 18, 6)), koko: M(tama(0.58, 0.34, 0.82, 20, 12)), zori: M(men((u, v) => { const a = u * TAU, P = [[0.01, 0], [0.96, 0], [1, 0.05], [1, 0.14], [0.96, 0.19], [0.01, 0.19]], [r, y] = P[Math.round(v * 5)]; return [Math.sin(a) * r * 0.76, y, Math.cos(a) * r * 1.02]; }, 28, 5)),
    hanao: [1, -1].map((s) => M(kuda((t) => [s * (0.60 * Math.sin(t * PI * 0.5)), 0.20 + 0.42 * Math.sin(Math.min(1, t * 1.15) * PI * 0.72), 0.80 - 1.0 * t], 0.095, 16, 8))),
    nawa: M(kuda(nawa, (u, t) => 0.165 + 0.030 * Math.cos((u + t * 21) * TAU * 2), 190, 12, true)),
    wa: M(kuda((t) => { const a = t * TAU; return [Math.sin(a) * 0.20, 0.46 - Math.cos(a) * 0.42, 0]; }, 0.09, 28, 8, true)), musubi: M(tama(0.20, 0.17, 0.17, 12, 8)),
    hana: M(tama(0.27, 0.27, 0.13, 16, 10)), shin: M(tama(0.13, 0.13, 0.12, 12, 8)), ten: M(tama(0.042, 0.042, 0.04, 8, 6)),
    ema: M(ita([[-0.82, -0.74], [0.82, -0.74], [0.82, 0.38], [0, 0.72], [-0.82, 0.38]], 0.09)), himo: M(kuda((t) => { const a = t * TAU; return [Math.sin(a) * 0.17, 0.36 - Math.cos(a) * 0.36, 0]; }, 0.038, 24, 6, true)),
    heri: M(kuda((t) => { const g = aki(0), a = g + t * (TAU - 2 * g); return [Math.sin(a) * 2.14, 1.32, Math.cos(a) * 2.14 * KZ]; }, 0.03, 40, 6)),
  };
  // 羊(2027年は ひつじ年)
  const maki = (s) => kuda((t) => { const a = 0.5 + t * 7.6, k = 0.40 * (1 - t * 0.72); return [s * (0.10 + t * 0.30), Math.cos(a) * k, Math.sin(a) * k]; }, (u, t) => 0.155 * (1 - 0.72 * t) * (1 + 0.10 * Math.cos(t * 95)), 80, 10, true);
  Object.assign(E, {
    hKe: M(moko(74, 1.12, 0.95, 1.18, 0.30, (p) => p[2] > 0.8 && p[1] > 0.1)), hAtamaKe: M(moko(34, 0.52, 0.34, 0.44, 0.20, (p) => p[1] < -0.45)), hKao: M(tama(0.72, 0.66, 0.60, 30, 20)), hMimi: M(tama(0.36, 0.15, 0.10, 14, 8)), hTsuno: [M(maki(1)), M(maki(-1))],
    hAshi: M(kaiten([[0.01, 0], [0.19, 0.0], [0.20, 0.1], [0.17, 0.4], [0.17, 0.75]], 1, 14, 8)), hHizume: M(kaiten([[0.01, 0], [0.215, 0.0], [0.215, 0.14], [0.19, 0.19], [0.01, 0.19]], 1, 14, 6)), hMaki: M(kuda((t) => { const a = t * TAU; return [Math.sin(a) * 0.66, 0.05 * Math.cos(a), Math.cos(a) * 0.62]; }, 0.13, 40, 10, true)), suzu: M(tama(0.21, 0.20, 0.20, 18, 12)), hShippo: M(moko(16, 0.20, 0.20, 0.20, 0.13)),
  });
  // 門松(竹3本・松・梅・わら・縄)
  const take = (x, z, h, r) => [men((u, v) => { const a = u * TAU, f = v * (h - r * 1.9 * Math.cos(a)), q = f % 1.35, b = 1 + 0.05 * Math.exp(-Math.pow(Math.min(q, 1.35 - q) * 14, 2)); return [x + Math.sin(a) * r * b, f, z + Math.cos(a) * r * b]; }, 26, 40), men((u, v) => { const a = u * TAU, k = v * r * 0.99; return [x + Math.sin(a) * k, h - r * 1.9 * (k / r) * Math.cos(a) - 0.006, z + Math.cos(a) * k]; }, 26, 3), men((u, v) => { const a = u * TAU, k = v * r * 0.72; return [x + Math.sin(a) * k, h - r * 1.9 * (k / r) * Math.cos(a) + 0.012, z + Math.cos(a) * k]; }, 22, 2)];
  const T3 = [take(0, -0.10, 5.6, 0.46), take(-0.62, 0.36, 4.5, 0.44), take(0.62, 0.36, 3.7, 0.44)], O = mv(0, 0, 0);
  const matsuba = () => { const L = [], n = men((u, v) => { const a = u * TAU, k = 0.035 * (1 - v * 0.85); return [Math.sin(a) * k, v * 0.86, Math.cos(a) * k]; }, 4, 1);
    for (let c = 0; c < 13; c++) { const a = (c / 13) * TAU, q = [Math.sin(a) * 1.02, 1.75 + 0.40 * Math.sin(c * 2.3), 0.12 + Math.cos(a) * 0.92]; for (let i = 0; i < 24; i++) { const y = 1 - (1.55 * (i + 0.5)) / 24, b = i * 2.39996 + c; L.push([n, chain(mv(...q), rotY(b), rotX(Math.acos(y) * 0.92))]); } } return matome(L); };
  Object.assign(E, { kTake: M(matome(T3.map((t) => [t[0], O]))), kKiri: M(matome(T3.map((t) => [t[1], O]))), kAna: M(matome(T3.map((t) => [t[2], O]))), kMatsu: M(matsuba()), kWara: M(kaiten([[0.01, 0], [1.30, 0], [1.25, 0.25], [1.20, 0.9], [1.26, 1.45], [1.36, 1.62], [0.3, 1.66]], 1, 44, 14)), kNawa: M(matome([0.42, 0.80, 1.18].map((y) => [kuda((t) => { const a = t * TAU; return [Math.sin(a) * 1.26, y, Math.cos(a) * 1.26]; }, 0.085, 60, 8, true), O]))) });
  const empty = gl.createVertexArray();
  let W = 0, H = 0;
  const size = (w, h) => { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (w === W && h === H) return; W = cv.width = w; H = cv.height = h; };

  /**
   * 1コマ描く。p = 形(poseOf が返すもの)、cam = { y: 画面のまん中の高さ, h: 画面の縦に入る 長さ }
   */
  function draw(p, cam) {
    const D = 26, sy = (2 * D) / cam.h, C = [(sy * H) / W, sy, cam.y, D];
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(B.p); gl.uniform4f(B.u.uC, ...C); gl.bindVertexArray(empty);
    const kage = (x, z, r, y) => { gl.uniform4f(B.u.uB, x, z, r - Math.min(1.2, y * 0.25), 1 - Math.min(0.75, y * 0.16)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const kx = cam.kado ?? 3.3; for (const q of [-1, 1]) kage(q * kx, -4.6, 2.2, 0);
    kage(p.x, p.z + 0.2, 3.1, p.y); if (p.hs > 0) kage(p.hx, p.hz + 0.1, 2.0, p.hy);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.useProgram(A.p); const u = A.u;
    gl.uniform4f(u.uC, ...C); gl.uniform4f(u.uKao, p.me, p.kuchi, p.haba, p.hme); gl.uniform2f(u.uMe, p.mx, p.my); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T); gl.uniform1i(u.uT, 0);
    const L = [], add = (e, m, i, s = 0, j = FUCHI, f = 1, jj = 0, ura = 0) => L.push([e, m, i, s, j, f, jj, ura]); // ura: true = 左右が逆の形、2 = 両面、3 = 両方
    // 体のつながり: 足もと → 腰(おじぎ)→ 頭・腕
    const root = chain(mv(p.x, p.y, p.z), rotY(p.muki), rotZ(p.kata), sc(1 / Math.sqrt(p.nobi), p.nobi, 1 / Math.sqrt(p.nobi)));
    const koshi = chain(root, mv(0, 1.8, 0), rotX(p.ojigi), rotZ(p.yoko), mv(0, -1.8, 0)), kubi = chain(koshi, mv(0, 4.6, 0), rotX(p.unazuki), rotY(p.furi), rotZ(p.kashige), mv(0, 1.97, 0));
    add(E.atama, kubi, PINK, 1, FUCHI, 1.35);
    add(E.nawa, chain(kubi, rotZ(-0.02), rotX(-0.02)), SHIRO, 4, CHA, 0.7, [21, 0, 0]);
    { const a = 0.66, k = 2.33, h = chain(kubi, mv(Math.sin(a) * k, 1.10, Math.cos(a) * k * 0.87), rotY(a * 0.75), rotX(-0.32)); for (let i = 0; i < 5; i++) { const b = (i / 5) * TAU + PI / 2; add(E.hana, chain(h, mv(Math.cos(b) * 0.25, Math.sin(b) * 0.25, 0.06)), [0.90, 0.24, 0.27], 0, FUCHI2, 0.8); const c = b + 0.3; add(E.ten, chain(h, mv(Math.cos(c) * 0.24, Math.sin(c) * 0.24, 0.205)), [1, 0.83, 0.42], 0, FUCHI2, 0); } add(E.shin, chain(h, mv(0, 0, 0.14)), [1, 0.80, 0.36], 0, FUCHI2, 0);
      const m = chain(kubi, mv(2.05, 1.38, 0.35)); add(E.musubi, m, [0.95, 0.76, 0.40], 0, CHA, 0.7); add(E.wa, chain(m, rotZ(0.10 + p.yure * 0.3), rotY(0.3)), SHIRO, 4, CHA, 0.7, [5, 0, 0]); add(E.wa, chain(m, rotZ(-0.85 + p.yure * 0.3), rotY(0.2)), SHIRO, 4, CHA, 0.7, [5, 0, 0]); }
    add(E.dou, koshi, PINK, 2);
    add(E.koromo, koshi, AKA, 3, FUCHI2, 1, [14, 5.4, 0]); add(E.eriR, koshi, SHIRO, 0, FUCHI2, 0.9); add(E.eriL, koshi, SHIRO, 0, FUCHI2, 0.9); add(E.heri, koshi, FUCHI2, 0, FUCHI2, 0);
    for (const s of [1, -1]) {
      const q = s > 0 ? p.r : p.l, ude = chain(koshi, mv(s * 1.32, 3.72, 0.05), rotY(-s * q[2]), rotX(-q[1]), rotZ(s * q[0]));
      add(E.sode, ude, AKA, 3, FUCHI2, 1, [6.6, 3.6, 0]); add(E.sodeG, ude, MIDORI, 0, FUCHI2); add(E.sodeN, ude, [0.12, 0.27, 0.20], 0, FUCHI2, 0);
      add(E.te, chain(ude, mv(0, -2.14, 0)), PINK, 0); add(E.oya, chain(ude, mv(-s * 0.24, -1.98, 0.30), rotZ(-s * 0.5)), PINK, 0, FUCHI, 0.8);
      add(E.suso, chain(root, mv(s * 0.70, 0, 0)), MIDORI, 0, FUCHI2); add(E.ashi, chain(root, mv(s * 0.70, 0, 0)), PINK, 0); add(E.koko, chain(root, mv(s * 0.72, 0.30, 0.18)), PINK, 0); add(E.zori, chain(root, mv(s * 0.72, 0, 0.18)), [0.90, 0.72, 0.42], 6, CHA, 0.8);
      for (const h of E.hanao) add(h, chain(root, mv(s * 0.72, 0.03, 0.16)), [0.93, 0.75, 0.42], 0, CHA, 0.7);
    }
    add(E.koshi, chain(root, mv(0, 1.56, 0)), MIDORI, 0, FUCHI2);
    // 羊
    if (p.hs > 0) {
      const h = chain(mv(p.hx, p.hy, p.hz), rotY(p.hmuki), rotZ(p.hkata), sc(p.hs / Math.sqrt(p.hnobi), p.hs * p.hnobi, p.hs / Math.sqrt(p.hnobi))), KE = [1, 0.965, 0.90], KS = [0.50, 0.33, 0.28], HADA = [1, 0.86, 0.76], a = chain(h, mv(0, 1.72, 0.92), rotX(p.hunazu), rotY(p.hfuri), rotZ(p.hkashi), mv(0, 0.62, 0.30));
      add(E.hKe, chain(h, mv(0, 1.42, 0)), KE, 0, KS, 0.8); add(E.hShippo, chain(h, mv(0, 1.75, -1.35)), KE, 0, KS, 0.7);
      for (const [x, z] of [[0.48, 0.62], [-0.48, 0.62], [0.52, -0.6], [-0.52, -0.6]]) { const l = chain(h, mv(x, 0, z), rotX(p.hashi * (x * z > 0 ? 1 : -1))); add(E.hAshi, l, HADA, 0, KS, 0.7); add(E.hHizume, l, [0.36, 0.22, 0.20], 0, KS, 0.7); }
      add(E.hKao, a, HADA, 7, KS, 0.9); add(E.hAtamaKe, chain(a, mv(0, 0.52, -0.06)), KE, 0, KS, 0.8);
      for (const q of [0, 1]) { const g = q ? -1 : 1; add(E.hTsuno[q], chain(a, mv(g * 0.66, 0.34, -0.14)), [0.93, 0.76, 0.50], 0, CHA, 0.8); add(E.hMimi, chain(a, mv(g * 0.86, -0.06, 0.0), rotZ(-g * (0.45 + p.hmimi)), rotY(-g * 0.3)), HADA, 0, KS, 0.7); }
      add(E.hMaki, chain(h, mv(0, 1.62, 0.92), rotX(0.35)), [0.80, 0.12, 0.17], 0, FUCHI2, 0.8);
      const e = chain(h, mv(0, 1.42, 1.62), rotX(-0.10), rotZ(p.ema)); add(E.ema, chain(e, sc(0.60, 0.60, 0.60), mv(0, -0.98, 0.05)), [0.95, 0.79, 0.54], 5, CHA, 0.8); add(E.suzu, chain(e, mv(0, 0.06, 0.04)), [1, 0.78, 0.28], 0, CHA, 0.7);
    }
    // 門松(左右)
    for (const q of [-1, 1]) {
      const k = chain(mv(q * kx, 0, -4.6), rotY(q * -0.35), sc(q * 1.12, 1.12, 1.12)), neji = q < 0;
      add(E.kTake, k, [0.24, 0.54, 0.26], 8, [0.07, 0.24, 0.12], 0.9, [3.7, 0, 0], neji); add(E.kKiri, k, [0.98, 0.95, 0.78], 0, [0.07, 0.24, 0.12], 0, 0, neji ? 3 : 2); add(E.kAna, k, [0.80, 0.80, 0.54], 0, FUCHI, 0, 0, neji ? 3 : 2);
      add(E.kMatsu, k, [0.10, 0.38, 0.20], 0, FUCHI, 0, 0, neji ? 3 : 2); add(E.kWara, k, [0.90, 0.72, 0.40], 9, CHA, 0.9, 0, neji); add(E.kNawa, k, SHIRO, 4, CHA, 0.6, [22, 0, 0], neji);
      for (const [x, y, z, c, w] of [[0.55, 1.95, 1.15, 0, 1.25], [-0.62, 2.15, 1.05, 1, 1.05], [0.02, 1.62, 1.36, 0, 0.9]]) { const h = chain(k, mv(x, y, z), rotX(-0.2), sc(w, w, w)); for (let i = 0; i < 5; i++) { const b = (i / 5) * TAU + PI / 2; add(E.hana, chain(h, mv(Math.cos(b) * 0.25, Math.sin(b) * 0.25, 0.06)), c ? [1, 0.96, 0.95] : [0.90, 0.20, 0.27], 0, FUCHI2, 0.7, 0, neji); } add(E.shin, chain(h, mv(0, 0, 0.14)), [1, 0.80, 0.36], 0, FUCHI2, 0, 0, neji); }
    }
    const fu = (0.0068 * 26 * 10.6) / cam.h; // ふちの線の太さ(画面の高さに対して)
    gl.uniform2f(u.uZ, H / W, 1);
    for (const f of [0, 1]) {
      gl.uniform1f(u.uFuchi, 0); if (f) gl.cullFace(gl.FRONT);
      for (const [e, m, i, s, j, k, jj, ura] of L) {
        if (f && !k) continue;
        if (!f) { gl.frontFace(ura === true || ura === 3 ? gl.CW : gl.CCW); if (s === 3 || ura >= 2) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); } } else { gl.enable(gl.CULL_FACE); gl.frontFace(ura === true ? gl.CW : gl.CCW); }
        gl.uniformMatrix4fv(u.uM, false, m); gl.uniform3fv(u.uI, i); gl.uniform1i(u.uS, s); gl.uniform3fv(u.uJ, f ? j : jj || j); if (f) gl.uniform1f(u.uFuchi, fu * k / 26 ); 
        gl.bindVertexArray(e.v); gl.drawElements(gl.TRIANGLES, e.n, gl.UNSIGNED_SHORT, 0);
      }
    }
  }
  return { draw, size, lost: () => gl.isContextLost(), dispose() { const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); } };
}

// ---------------------------------------------------------------- 動き
/** 立っている形。r・l = 右左の腕 [上げる角度, 前へ, ひねり] */
export const TATSU = { x: -0.95, y: 0, z: 0, muki: 0, kata: 0, nobi: 1, ojigi: 0, yoko: 0, unazuki: 0, furi: 0, kashige: 0, r: [0.42, 0, 0], l: [0.42, 0.0, 0], ema: 0, yure: 0, me: 1, kuchi: 0, haba: 1, mx: 0, my: 0, hx: 2.15, hy: 0, hz: 2.6, hs: 1, hmuki: -0.28, hkata: 0, hnobi: 1, hunazu: 0, hfuri: 0, hkashi: 0, hmimi: 0, hashi: 0, hme: 1 };
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), yw = (v, a, b) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** 行って もどる山(a で立ち上がり b で もどる) */
const yama = (t, a, b, f = 0.25) => yw(t, a, a + f) * (1 - yw(t, b - f, b));
/** ぴょん: a から長さ d で とぶ。[高さ, つぶれ] */
const pyon = (t, a, d, h) => { const k = (t - a) / d; if (k < -0.35 || k > 1.6) return [0, 1]; if (k < 0) return [0, 1 - 0.13 * Math.sin(((k + 0.35) / 0.35) * PI)]; if (k < 1) return [h * 4 * k * (1 - k), 1 + 0.08 * Math.sin(k * PI)]; const q = k - 1; return [0, 1 - 0.17 * Math.exp(-q * 7) * Math.cos(q * 16)]; };
const awase = (...L) => [L.reduce((a, p) => a + p[0], 0), Math.max(0.82, L.reduce((a, p) => a * p[1], 1))];
const mabataki = (t) => { const k = t % 3.7; return k < 0.16 ? Math.abs(k / 0.08 - 1) : 1; };
const furi = (t) => [2.0 + 0.24 * Math.sin(t * 10), 0.22, 0];
const iki = (t) => ({ nobi: 1 + 0.010 * Math.sin(t * 2.1), kashige: 0.035 * Math.sin(t * 0.9), yure: Math.sin(t * 2.1) * 0.2, ema: 0.05 * Math.sin(t * 1.7) });

/** 羊: g = とびはね、rei = おじぎ */
const hitsuji = (t, g, rei = 0, o = {}) => ({ hy: g[0], hnobi: g[1] * (1 + 0.014 * Math.sin(t * 2.6)), hunazu: 0.55 * rei + 0.05 * Math.sin(t * 1.4), hkashi: 0.10 * Math.sin(t * 1.15), hfuri: -0.12 + 0.18 * Math.sin(t * 0.7), hmimi: 0.16 * Math.max(0, Math.sin(t * 5)) * Math.max(0, Math.sin(t * 0.8)) + Math.min(0.5, g[0] * 0.3), hme: rei > 0.5 ? 0.1 : mabataki(t + 2.1), ...o });
export const HAIRU = 3.4;
/** 奥から 走ってきて、ドーンと着地 */
export function hairu(t) {
  const a = pyon(t, 0.02, 0.32, 2.2), b = pyon(t, 0.36, 0.34, 2.6), c = pyon(t, 0.74, 0.46, 4.2), g = awase(a, b, c), k = cl(t / 1.2, 0, 1), i = iki(t), w = yama(t, 1.55, 3.3);
  return { ...TATSU, ...i, z: -78 * (1 - k) * (1 - k), y: g[0], nobi: g[1] * i.nobi, muki: (1 - yw(t, 0.74, 1.2)) * (t > 0.74 ? -TAU : 0), r: mazeru([0.42, 0, 0], furi(t), w), l: [0.42 + 1.3 * yama(t, 0.05, 1.5), 0.1, 0], ...hitsuji(t, awase(pyon(t, 1.25, 0.34, 1.6), pyon(t, 1.64, 0.30, 1.1), pyon(t, 1.98, 0.26, 0.7), pyon(t, 2.5, 0.3, 0.7)), 0, { hx: 2.15 + 7 * (1 - yw(t, 1.2, 2.25)), hashi: 0.6 * Math.sin(t * 18) * yama(t, 1.2, 2.3) }), me: mabataki(t + 1), kuchi: 0.55 * yama(t, 0.7, 2.4), haba: 1.1, ema: i.ema + 0.5 * Math.exp(-Math.max(0, t - 1.2) * 2.5) * Math.sin(t * 9) };
}
/** 待っている間。ときどき 手をふる */
export function matsu(t) {
  const c = t % 7, w = yama(c, 3.2, 5.2), g = pyon(c, 3.3, 0.4, 0.9), i = iki(t);
  return { ...TATSU, ...i, y: g[0], nobi: i.nobi * g[1], r: mazeru([0.42, 0, 0], furi(t), w), ...hitsuji(t, awase(pyon(c, 1.4, 0.28, 0.7), pyon(c, 1.72, 0.28, 0.7))), me: mabataki(t), kuchi: 0.32 * w, haba: 1.05, furi: 0.10 * Math.sin(t * 0.55), mx: 0.5 * Math.sin(t * 0.55) };
}
/** ごあいさつ(t = 声の時刻)。mae = 話しだす前の かまえ */
export function hanasu(t, oto) {
  const i = iki(t), P = [pyon(t, -0.28, 0.42, 1.3), pyon(t, 4.68, 0.30, 0.8), pyon(t, 5.44, 0.26, 0.8), pyon(t, 5.96, 0.30, 0.9), pyon(t, 13.6, 0.25, 1.0), pyon(t, 13.9, 0.25, 1.0), pyon(t, 14.78, 0.36, 1.6), pyon(t, 18.24, 0.42, 1.0), pyon(t, 23.0, 0.4, 0.6)], g = awase(...P);
  const ban = yama(t, 0.0, 2.35, 0.22), arigato = yama(t, 9.0, 10.95, 0.42), yoro = yama(t, 21.25, 22.95, 0.45), waku = yama(t, 13.35, 16.0), idomu = yama(t, 18.0, 19.9, 0.2), na = yama(t, 2.4, 3.85), kyo = yama(t, 4.35, 7.2), owari = yama(t, 23.0, 25.7), rei = Math.max(arigato, yoro), hitsu = yama(t, 11.65, 13.3, 0.3);
  const chikai = 5.5 * yama(t, -0.12, 0.62, 0.24) + 0.8 * yama(t, 0.8, 2.6, 0.4) + 0.8 * idomu + 1.6 * waku + 2.0 * owari;
  let r = [0.5, 0.15, 0], l = [0.5, 0.1, 0];
  r = mazeru(r, [2.35 + 0.10 * Math.sin(t * 16), 0.35, 0], ban); l = mazeru(l, [2.1 + 0.10 * Math.sin(t * 16 + 1), 0.35, 0], ban);
  r = mazeru(r, [1.95 + 0.2 * Math.sin(t * 9), 0.35, 0], na);
  r = mazeru(r, [1.75 + 0.45 * Math.sin((t - 4.6) * 6.2), 0.5, 0], kyo);
  r = mazeru(r, [0.25, 0.35, 0.3], rei); l = mazeru(l, [0.35, 0.35, 0.3], rei);
  r = mazeru(r, [2.2 + 0.25 * Math.sin(t * 15), 0.3, 0], waku); l = mazeru(l, [1.9 + 0.25 * Math.sin(t * 15), 0.3, 0], waku);
  r = mazeru(r, [2.75, 0.55, 0], idomu); r = mazeru(r, furi(t), owari);
  const hoho = Math.max(yama(t, 1.2, 2.2, 0.15), yama(t, 14.7, 15.9, 0.15), owari * 0.9);
  return { ...TATSU, ...i, z: chikai, y: g[0], nobi: g[1] * i.nobi, r, l, ojigi: 0.62 * rei, unazuki: 0.22 * rei - 0.10 * idomu + 0.05 * oto * (1 - rei), kashige: 0.10 * Math.sin(t * 1.9) * (1 - rei), furi: 0.16 * Math.sin(t * 1.25) * (1 - rei), yoko: 0.05 * Math.sin(t * 3.1) * (1 - rei), me: rei > 0.5 || hoho > 0.6 ? 0.1 : mabataki(t + 0.6), kuchi: oto, haba: 1.0 + 0.14 * Math.sin(t * 13), ...hitsuji(t, awase(pyon(t, 0.16, 0.36, 1.5), pyon(t, 0.95, 0.3, 0.9), pyon(t, 4.9, 0.26, 0.6), pyon(t, 6.1, 0.28, 0.7), pyon(t, 11.9, 0.42, 2.3), pyon(t, 12.5, 0.30, 1.3), pyon(t, 13.75, 0.25, 0.9), pyon(t, 14.08, 0.25, 0.9), pyon(t, 14.9, 0.34, 1.4), pyon(t, 18.36, 0.38, 1.5), pyon(t, 23.15, 0.36, 1.3), pyon(t, 23.85, 0.3, 0.9)), rei, { hz: 2.6 + 4.2 * hitsu, hx: 2.15 - 1.5 * hitsu, hs: 1 + 0.10 * hitsu }), x: TATSU.x * (1 - 0.95 * cl(chikai / 8, 0, 1)) - 0.5 * hitsu, ema: 0.12 * Math.sin(t * 5) * (0.4 + waku + ban) };
}
const mazeru = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** 2つの形の あいだ */
export function aida(a, b, k) { const o = {}; for (const n of Object.keys(b)) o[n] = Array.isArray(b[n]) ? mazeru(a[n], b[n], k) : a[n] + (b[n] - a[n]) * k; return o; }
