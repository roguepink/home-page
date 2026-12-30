// 「作り込み中」の 立体の舞台(2026-12-30 ノブさん「作り込み中です、で止めておいて。進めているようすを 3D で」)
//   青い設計図の線だけの 巨大なボスを、4人が 足場にのぼって 下から組み立てている。できた所までは 色がつき、上は まだ 線だけ。
//   ・部品は yuu3d.js と共用(外の部品なし・WebGL1)。動くのは 見えたとき・さわったとき・スクロールしたとき だけ
//   ・キャラクターの手は かならず2本
import { BUHIN } from "./yuu3d";
const { mul, move, size3, rotX, rotY, rotZ, all, lerp, range, smooth, out3, rnd, clamp, katachi, hito, KATA, MATA, PRE, TONE, LIT, HITO_VS, HITO_FS, BG_VS, BG_FS, SP_VS, SP_FS } = BUHIN;
const PI = Math.PI, KIN = "#ffc53d", TETSU = "#5b5f86", KOI = "#33304f";
const T_END = 7.2, YUKA = -2.0, TAKE = 4.75; // おわりの秒・床の高さ・ボスの背たけ

// 巨大なボス: よろいを着た 角の王。大剣を 床につき立てている
function boss() {
  const K = katachi();
  const bo = (a, b, r0, r1, c, k = 0, n = 14) => { const d = b.map((v, i) => v - a[i]), h = Math.hypot(...d); K.tube(r0, r1, h, c, { p: a.map((v, i) => (v + b[i]) / 2), d, n }, k); };
  for (const s of [-1, 1]) {
    bo([s * 0.52, 1.35, 0], [s * 0.62, 0.3, 0.05], 0.36, 0.33, TETSU, 1); K.ball(0.4, KOI, { p: [s * 0.64, 0.17, 0.16], s: [0.95, 0.5, 1.35] }, 1);
    K.ball(0.26, "#7b80ae", { p: [s * 0.6, 0.85, 0.26] }, 1); K.tube(0.13, 0, 0.36, KIN, { p: [s * 0.6, 0.95, 0.52], d: [0, 0.5, 1], n: 10 }, 1);
    // 肩と とげ
    K.ball(0.56, TETSU, { p: [s * 1.16, 2.72, 0], s: [1.1, 0.88, 1] }, 1); K.ring(0.52, 0.07, KIN, { p: [s * 1.18, 2.5, 0] }, 1);
    for (const [x, y, z, h] of [[1.2, 3.25, 0, 0.62], [1.62, 3.02, 0.06, 0.6], [1.1, 3.1, 0.4, 0.4]]) K.tube(0.15, 0, h, "#e9e2ff", { p: [s * x, y, z], d: [s * (x - 0.9), 0.8, z], n: 12 });
    // うで(2本): かた → ひじ → 剣の つか
    bo([s * 1.2, 2.5, 0.05], [s * 1.12, 1.78, 0.62], 0.29, 0.26, KOI, 1); K.ball(0.29, "#7b80ae", { p: [s * 1.12, 1.76, 0.64] }, 1); bo([s * 1.1, 1.76, 0.66], [s * 0.24, 1.98, 1.2], 0.27, 0.22, TETSU, 1); K.ball(0.23, KOI, { p: [s * 0.14, 2.02 + s * 0.1, 1.24] }, 1);
    // 角: 下から 上へ まがる
    const T = [[0.4, 3.72, 0], [0.78, 3.86, 0], [1.06, 4.12, 0], [1.16, 4.44, 0.04], [1.06, 4.82, 0.1]], R = [0.2, 0.17, 0.135, 0.09, 0.0];
    for (let i = 0; i < 4; i++) bo(T[i].map((v, n) => (n ? v : v * s)), T[i + 1].map((v, n) => (n ? v : v * s)), R[i], R[i + 1], i % 2 ? "#fff1cf" : "#e3c590");
    K.ball(0.1, "#ff5a2a", { p: [s * 0.19, 3.5, 0.44], s: [1.35, 0.62, 0.6], r: [0, s * 0.35, s * 0.42], n: 14 }, 2);
  }
  K.tube(0.72, 0.62, 0.42, KOI, { p: [0, 1.42, 0], n: 22 }, 1); K.ring(0.68, 0.1, KIN, { p: [0, 1.52, 0] }, 1); K.ball(0.2, "#ff3a5a", { p: [0, 1.52, 0.7], s: [1, 1, 0.5] }, 2);
  for (const x of [-0.5, 0, 0.5]) K.box(0.42, 0.62, 0.08, x ? TETSU : "#8a2440", { p: [x, 1.1, 0.6 - Math.abs(x) * 0.34], r: [-0.16, x * 0.8, 0] }, 1);
  K.ball(0.98, TETSU, { p: [0, 2.3, 0], s: [1.02, 0.86, 0.72], n: 26 }, 1); for (const s of [-1, 1]) K.ball(0.46, "#7b80ae", { p: [s * 0.38, 2.46, 0.42], s: [1, 0.8, 0.62], r: [0, s * 0.3, 0] }, 1);
  // かお: くらい かぶとの 中で 目だけ 光る
  K.ball(0.5, "#1a1230", { p: [0, 3.46, 0.02], s: [0.96, 1.02, 0.94], n: 22 }); K.tube(0.5, 0.54, 0.34, TETSU, { p: [0, 3.76, -0.03], n: 22 }, 1); K.ball(0.54, TETSU, { p: [0, 3.86, -0.04], s: [1, 0.62, 1], n: 22 }, 1); K.ring(0.53, 0.06, KIN, { p: [0, 3.64, -0.01] }, 1);
  K.tube(0.17, 0.02, 0.5, KIN, { p: [0, 4.2, 0.16], d: [0, 1, 0.12], n: 10 }, 1); K.box(0.1, 0.44, 0.12, KIN, { p: [0, 3.5, 0.5] }, 1); for (const s of [-1, 1]) K.tube(0.2, 0.05, 0.5, TETSU, { p: [s * 0.3, 3.14, 0.26], d: [s * -0.25, -1, 0.25], n: 10 }, 1);
  // マント
  K.sheet((u, v) => { const w = 1.05 + 0.75 * v; return [(u - 0.5) * 2 * w, 2.95 - 2.8 * v, -0.45 - 0.5 * v + 0.2 * Math.cos((u - 0.5) * 14) * v]; }, "#8c1f45");
  // 大剣
  K.box(0.4, 1.62, 0.09, "#cfe2ff", { p: [0, 0.86, 1.24] }, 1); K.box(0.12, 1.56, 0.13, "#ffffff", { p: [0, 0.88, 1.24] }, 1); K.box(1.1, 0.18, 0.24, KIN, { p: [0, 1.74, 1.24] }, 1); for (const s of [-1, 1]) K.ball(0.14, KIN, { p: [s * 0.56, 1.78, 1.24] }, 1); K.tube(0.08, 0.08, 0.72, "#5a2340", { p: [0, 2.1, 1.24] }); K.ball(0.15, "#ff3a5a", { p: [0, 2.52, 1.24] }, 2);
  return K.done();
}
// 足場(左右に2だん)と 黄色と黒の しましまの 台
function ashiba() {
  const K = katachi(), P = "#ffb52e", I = "#a8662e";
  for (const s of [-1, 1]) {
    for (const x of [1.34, 2.3]) for (const z of [-0.45, 0.5]) K.tube(0.045, 0.045, 3.5, P, { p: [s * x, 1.75, z], n: 8 });
    for (const y of [1.12, 2.5]) { K.box(1.12, 0.09, 1.1, I, { p: [s * 1.82, y, 0.02] }); K.tube(0.035, 0.035, 1.05, P, { p: [s * 1.82, y + 0.62, 0.5], d: [1, 0, 0], n: 8 }); }
    K.tube(0.03, 0.03, 1.62, P, { p: [s * 1.82, 0.56, 0.5], d: [s * 0.96, 1.05, 0], n: 8 }); K.tube(0.03, 0.03, 1.62, P, { p: [s * 1.82, 1.82, 0.5], d: [s * -0.96, 1.3, 0], n: 8 });
  }
  K.tube(2.72, 2.6, 0.2, "#4a4468", { p: [0, -0.1, 0.1], n: 36 }); K.tube(2.74, 2.74, 0.1, "#ffc53d", { p: [0, -0.1, 0.1], n: 36 });
  for (let i = 0; i < 22; i++) { const a = (i / 22) * PI * 2; K.box(0.36, 0.11, 0.06, "#1b1630", { p: [Math.sin(a) * 2.73, -0.1, 0.1 + Math.cos(a) * 2.73], r: [0, a, 0] }); }
  return K.done();
}
function kanazuchi() { const K = katachi(); K.tube(0.045, 0.045, 0.95, "#8a5a2e", { p: [0, 0.3, 0], n: 10 }); K.box(0.24, 0.26, 0.5, "#c9d2e6", { p: [0, 0.8, 0] }, 1); K.box(0.27, 0.29, 0.1, KIN, { p: [0, 0.8, 0.2] }, 1); return K.done(); }

// ボスの絵の具: uCut より下 = 色つき / 上 = 青い線だけ
const CUT_FS = PRE + TONE + LIT + `varying vec3 vN; varying vec3 vP; varying vec3 vC; varying float vK; uniform vec3 uEye; uniform float uCut; uniform float uSen; uniform float uT; uniform float uMe;
float sen(float v){ return 1.0 - smoothstep(0.03, 0.10, abs(fract(v) - 0.5)); }
void main(){ vec3 N = normalize(vN), V = normalize(uEye - vP); float h = vP.y + 0.05 * sin(vP.x * 7.0 + uT * 3.0) + 0.03 * sin(vP.x * 17.0 - uT * 5.0), d = uCut - h;
  if (uSen < 0.5) { if (d < 0.0) discard; vec3 c = vK > 1.5 ? vC * 1.6 : lit(vC, N, V, vK > 0.5 && vK < 1.5 ? 1.0 : 0.0); c += vec3(1.6, 0.75, 0.22) * exp(-d * 9.0); gl_FragColor = vec4(tone(c), 1.0); }
  else { if (d > 0.0) discard; float f = 1.0 - abs(dot(N, V)), l = max(sen(vP.y * 5.0), 0.7 * sen(vP.x * 5.0)) * 0.55 + pow(f, 2.0) * 0.9; vec3 c = mix(vec3(0.16, 0.55, 1.0), vec3(0.5, 0.95, 1.0), f) * l * uSen; if (vK > 1.5) c = vec3(1.0, 0.36, 0.1) * (0.5 + uMe); c += vec3(1.0, 0.6, 0.25) * exp(d * 14.0) * 0.9; float al = 0.62 * min(uSen, 1.0); gl_FragColor = vec4(c + vec3(0.02, 0.07, 0.22) * al, al); } }`;

// だれが どこで: [x, y(床から), z, 大きさ, 左右の向き, 手の形 0 = かなづち 1 = つえ]。yuu3d と同じ順(戦士・勇者・魔法使い・僧侶)
const BASHO = [[-1.12, 0.0, 1.95, 0.6, 1.05, 0], [1.06, 0.0, 2.05, 0.6, -1.05, 0], [1.84, 1.17, 0.25, 0.5, -0.75, 1], [-1.84, 1.17, 0.25, 0.5, 0.85, 0]];

export function createKouji(canvas, box, sora, takasa) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: false });
  if (!gl) return null;
  const P = {};
  for (const [k, v, f] of [["hito", HITO_VS, HITO_FS], ["cut", HITO_VS, CUT_FS], ["bg", BG_VS, BG_FS], ["sp", SP_VS, SP_FS]]) {
    const p = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn("kouji3d:", k, gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" ")); return null; }
    const u = {}, at = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i); at[a.name] = gl.getAttribLocation(p, a.name); }
    P[k] = { p, u, at };
  }
  const buf = (data, n) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return { b, n: data.length / n }; };
  const quad = buf(new Float32Array([-1, -1, 3, -1, -1, 3]), 2), spb = gl.createBuffer(), bossB = buf(boss(), 10), ashiB = buf(ashiba(), 10), tsuchi = buf(kanazuchi(), 10);
  const nin = [0, 1, 2, 3].map((w) => { const h = hito(w), o = {}; for (const k in h) o[k] = buf(h[k], 10); return o; });
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sora);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const tsukau = (o, b, stride, list) => {
    gl.useProgram(o.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i);
    for (const [name, size, off] of list) { const l = o.at[name]; if (l === undefined || l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); }
  };
  const LH = [["aP", 3, 0], ["aN", 3, 3], ["aC", 3, 6], ["aK", 1, 9]];

  let t0 = 0, now = 0, raf = 0, alive = true, dpr = 1, W = 0, H = 0, bx = null, started = false, ended = false, shown = true;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 }, slow = { n: 0, sum: 0, prev: 0, cap: 2 }, spData = [];
  function size() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return false;
    dpr = Math.min(window.devicePixelRatio || 1, slow.cap, r.width > 700 ? 1.5 : 2);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
    W = w; H = h; bx = box(); return true;
  }
  const BZ = -0.75, BS = 0.86; // ボスの 奥行き・大きさ
  const cutAt = (t) => YUKA - 0.1 + smooth(range(t, 0.9, 5.4)) * TAKE * BS * takasa + 0.1;
  // かなづち: 0 = ふりあげ 1 = たたいた。1打 0.62秒
  const uchi = (t, i) => { const q = (t * 1.6 + i * 0.37) % 1; return q < 0.62 ? 1 - smooth(q / 0.62) : out3((q - 0.62) / 0.2); };

  function sprites(t) {
    const o = spData; o.length = 0;
    const q = (x, y, z, ty, r, g, b, s) => { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) o.push(x, y, z, ty, r, g, b, s, u, v); };
    const cut = cutAt(t), go = range(t, 0.8, 1.2);
    // 設計図の 光の つぶ(青)と、できた所の 火の粉
    for (let i = 0; i < 22; i++) { const k = 0.4 * rnd(i + 5) + 0.12; q((rnd(i) - 0.5) * 4.2, YUKA + ((rnd(i + 20) + t * 0.05 * (1 + rnd(i))) % 1) * 4.4, (rnd(i + 60) - 0.5) * 2.6, 0, 0.3 * k, 0.75 * k, 1.1 * k, 0.045); }
    for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, u = (t * (0.7 + rnd(i + 9)) + rnd(i + 3)) % 1, k = go * (1 - u) * 0.9; q(Math.cos(a) * 1.0 + (rnd(i + 7) - 0.5) * u, cut + u * 0.5 - u * u * 0.3, BZ + Math.abs(Math.sin(a)) * 0.9, i % 5 ? 0 : 2, k, 0.6 * k, 0.25 * k, i % 5 ? 0.05 : 0.17); }
    // たたいた所の 火花
    for (const i of [0, 1, 3]) { const u = ((t * 1.6 + i * 0.37) % 1 - 0.8) / 0.2; if (u > 0 && u < 1 && go) { const g = BASHO[i], s = g[0] < 0 ? 1 : -1, x = g[0] + s * 0.66, y = YUKA + g[1] + (g[3] * 1.0), z = g[2] - 0.35, k = 1 - u; q(x, y, z, 2, k, 0.85 * k, 0.5 * k, 0.5); for (let j = 0; j < 7; j++) { const a = rnd(j + i * 9) * 6.28; q(x + Math.cos(a) * u * 0.5, y + Math.sin(a) * u * 0.45, z + 0.1, 0, k, 0.7 * k, 0.3 * k, 0.06); } } }
    // 魔法使いの 光の すじ → 組み上がる 所へ
    { const g = BASHO[2], x0 = g[0] - 0.35, y0 = YUKA + g[1] + 0.95, k0 = go * (0.75 + 0.25 * Math.sin(t * 20)); for (let j = 0; j < 30; j++) { const u = j / 29, k = k0 * 0.42; q(lerp(x0, 0.55, u) + Math.sin(u * 9 - t * 14) * 0.05, lerp(y0, cut, u) + Math.sin(u * PI) * 0.35, lerp(g[2] + 0.2, BZ + 0.8, u), 0, k, 0.35 * k, 0.9 * k, 0.1); } q(x0, y0, g[2] + 0.2, 2, k0, 0.4 * k0, 0.9 * k0, 0.42); q(0.55, cut, BZ + 0.8, 2, k0, 0.7 * k0, 0.4 * k0, 0.6); }
    // さいごに 目が 光る
    { const k = Math.exp(-Math.pow((t - 6.2) * 3.2, 2)) + 0.4 * range(t, 5.9, 6.4); if (k > 0.02) for (const s of [-1, 1]) q(s * 0.19 * BS, YUKA + 3.5 * BS, BZ + 0.5, 2, 1.2 * k, 0.4 * k, 0.12 * k, 0.55 + 0.3 * k); }
    return new Float32Array(o);
  }

  function draw(t) {
    if (!W || gl.isContextLost()) return;
    const D = 9.4, asp = W / H, hy = Math.max(2.86, 2.72 / asp), n = 1.2, fa = 30, g = D / hy, live = 1 - smooth(range(t, T_END - 1, T_END));
    const Pm = new Float32Array([g / asp, 0, 0, 0, 0, g, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0]);
    const ry = tilt.x * 0.34 + lerp(-0.42, 0.10, smooth(range(t, 0, 5.2))), rx = 0.10 + tilt.y * 0.12;
    const V = all(move(0, 0.10, -D), rotX(rx), rotY(ry)), VP = mul(Pm, V), eye = [0, 1, 2].map((i) => -(V[i * 4] * V[12] + V[i * 4 + 1] * V[13] + V[i * 4 + 2] * V[14]));
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    let o = P.bg; tsukau(o, quad.b, 2, [["aP", 2, 0]]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(o.u.uE, 0);
    gl.uniform4f(o.u.uBox, bx.x * dpr, H - (bx.y + bx.h) * dpr, bx.w * dpr, bx.h * dpr); gl.uniform1f(o.u.uR, bx.r * dpr); gl.uniform1f(o.u.uDot, 4 * dpr); gl.uniform1f(o.u.uT, t); gl.uniform1f(o.u.uAsp, sora.width / sora.height); gl.uniform2f(o.u.uTilt, ry * 3, -rx * 2); gl.uniform1f(o.u.uSora, 1); gl.uniform1f(o.u.uFlash, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const nuru = (p, b, M, more) => { tsukau(p, b.b, 10, LH); gl.uniformMatrix4fv(p.u.uP, false, VP); gl.uniform3fv(p.u.uEye, eye); gl.uniform1f(p.u.uFlash, 0); gl.uniform1f(p.u.uT, t); gl.uniformMatrix4fv(p.u.uM, false, M); if (more) more(p.u); gl.drawArrays(gl.TRIANGLES, 0, b.n); };
    const BM = all(move(0, YUKA, BZ), size3(BS)), cut = cutAt(t), me = 0.5 + range(t, 5.6, 6.2) * 1.2;
    nuru(P.cut, bossB, BM, (u) => { gl.uniform1f(u.uCut, cut); gl.uniform1f(u.uSen, 0); gl.uniform1f(u.uMe, me); });
    nuru(P.hito, ashiB, all(move(0, YUKA, -0.1), size3(0.98)));
    for (let i = 0; i < 4; i++) {
      const b = BASHO[i], a = uchi(t, i) * live + (1 - live), s = b[0] < 0 ? 1 : -1, hop = b[5] ? 0.02 * Math.sin(t * 5) * live : -0.03 * a;
      const M = all(move(b[0], YUKA + b[1] + hop + 0.02, b[2]), rotY(b[4]), rotZ(0), rotX(b[5] ? -0.08 : 0.05 + 0.16 * a), size3(b[3]));
      const r = b[5] ? [-1.75 + 0.06 * Math.sin(t * 6) * live, -0.2]   : [lerp(-2.45, -0.95, a), lerp(-0.75, -0.12, a)], l = b[5] ? [-0.5, 0.5] : [lerp(-0.7, -0.5, a), 0.25];
      const hand = all(M, move(-KATA[0], KATA[1], KATA[2]), rotZ(r[1]), rotX(r[0]), move(0, -0.42, 0.02));
      const parts = [["core", M], ["armR", all(M, move(-KATA[0], KATA[1], KATA[2]), rotZ(r[1]), rotX(r[0]))], ["armL", all(M, move(KATA[0], KATA[1], KATA[2]), rotZ(l[1]), rotX(l[0]))], ["leg", all(M, move(-MATA[0], MATA[1], 0), rotX(0.22))], ["leg", all(M, move(MATA[0], MATA[1], 0), rotX(-0.25))]];
      for (const [k, m] of parts) nuru(P.hito, nin[i][k], m);
      nuru(P.hito, b[5] ? nin[i].buki : tsuchi, all(hand, rotX(b[5] ? 1.0 : 1.75), rotZ(s * 0.02)));
    }
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // 線は いちばん手前の 面だけ(先に 奥行きだけ 書いておく。重なって まっ白に ならない)
    gl.depthMask(true); gl.colorMask(false, false, false, false); nuru(P.cut, bossB, BM, (u) => { gl.uniform1f(u.uCut, cut); gl.uniform1f(u.uSen, 1); }); gl.colorMask(true, true, true, true); gl.depthMask(false);
    nuru(P.cut, bossB, BM, (u) => { gl.uniform1f(u.uCut, cut); gl.uniform1f(u.uSen, 0.9 * range(t, 0, 0.7) + 0.08 * Math.sin(t * 9) * live + 0.02); gl.uniform1f(u.uMe, me); });
    const sd = sprites(t); o = P.sp; tsukau(o, spb, 10, [["aP", 4, 0], ["aC", 4, 4], ["aU", 2, 8]]); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.DYNAMIC_DRAW);
    gl.uniformMatrix4fv(o.u.uP, false, Pm); gl.uniformMatrix4fv(o.u.uV, false, V); gl.drawArrays(gl.TRIANGLES, 0, sd.length / 10); gl.depthMask(true); gl.disable(gl.BLEND);
  }

  function frame(ts) {
    raf = 0; if (!alive || !shown) return;
    const s = ts / 1000; if (!t0) t0 = s - now;
    const dt = slow.prev ? s - slow.prev : 0; slow.prev = s;
    if (dt > 0.12) t0 += dt - 0.03;
    now = s - t0;
    if (dt > 0 && dt < 0.12 && now > 0.3) { slow.sum += dt; if (++slow.n === 24) { if (slow.sum / 24 > 0.028 && slow.cap > 1) { slow.cap = Math.max(1, Math.min(slow.cap, dpr) - 0.5); size(); } slow.n = 0; slow.sum = 0; } }
    tilt.x += (tilt.tx - tilt.x) * 0.14; tilt.y += (tilt.ty - tilt.y) * 0.14;
    const still = Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) < 0.003;
    if (now >= T_END) { now = T_END; ended = true; }
    draw(now);
    if (!ended || !still) raf = requestAnimationFrame(frame); else slow.prev = 0;
  }
  const kick = () => { if (!raf && alive && shown && started) { if (ended) t0 = 0; slow.prev = 0; raf = requestAnimationFrame(frame); } };
  return {
    start() { if (started || !size()) return; started = true; kick(); },
    still() { if (!size()) return; started = true; ended = true; now = T_END; draw(now); },
    again() { if (!started || !ended) return false; now = 0.5; ended = false; t0 = 0; kick(); return true; },
    tilt(x, y) { tilt.tx = clamp(x, -1, 1); tilt.ty = clamp(y, -1, 1); kick(); },
    show(v) { if (shown === v) return; shown = v; if (!v) { cancelAnimationFrame(raf); raf = 0; t0 = 0; slow.prev = 0; } else kick(); },
    resize() { if (started && size() && !raf) draw(now); },
    at(t, x = 0, y = 0) { if (!size()) return; started = true; shown = false; tilt.x = x; tilt.y = y; now = t; draw(t); },
    get end() { return T_END; },
    get busy() { return !!raf; },
    dispose() { alive = false; cancelAnimationFrame(raf); const l = gl.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); },
  };
}
