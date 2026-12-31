// やさしいナンプレ 大型アップデートの 立体の舞台
//   2026-12-31 ノブさん「なんと! ナンプレのアプリが ものすごいアップデートをしました! という形で。新しい仕組みを表現して作りこむ。
//   見えた瞬間に動き始めて、でも激しくなく 順番に ふわっと。とにかくポップに、楽しさ満開に」
//   流れ: 平らな盤 → 数字が飛び出して色つきのサイコロ → 「ナ・ン・プ・レ」の ぷっくり札と ボタン(見た目を一新)
//     → ねこが ボタンに ぴょん(押すと はねる) → まん中の光るマスから たね → 庭に落ちて 芽 → 花(なかまの庭)
//     → 札が順に はねて 音符が出る(BGM) → 鬼が ぴょこっと出て、ねこが豆まき → 鬼が逃げて お多福(節分)
//     → 「大型アップデート!」の札と 紙ふぶき。さわると もう一度。
//   ・外の部品なし(WebGL1 だけ。古い iPhone でも動く)。字・札・花は ここで描く。ねこ・鬼・お多福は アプリの絵(1枚にまとめた webp)
//   ・動くのは 見えたとき・さわったとき・スクロールしたとき だけ。止まったら 何も計算しない
//   ・WebGL が使えない端末では null を返す → 呼ぶ側が 1枚の絵を出す

const PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const out3 = (t) => 1 - Math.pow(1 - t, 3);
const back = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
const arc = (t) => 4 * t * (1 - t);
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const boing = (e, a, f = 20, d = 7) => (e > 0 ? a * Math.exp(-e * d) * Math.cos(e * f) : 0); // 着地の ぷるん

// ---------------------------------------------------------------- 行列(たてに4つずつ)
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const big = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const chain = (...m) => m.reduce(mul);
const ell = (rx, ry, rz) => big(rx * 2, ry * 2, rz * 2); // 玉(直径1)を だ円に

// ---------------------------------------------------------------- 色(アプリの 新しい見た目と同じ)
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const PINK = hex("#ff5c8a"), KI = hex("#ffcf3a"), MINT = hex("#2fd08f"), MIZU = hex("#3fb6ff"), BUDOU = hex("#8b6cff"), AI = hex("#4a50d6"), JI = hex("#23277e"), SHIRO = [1, 1, 1];
const PAL = [PINK, KI, MINT, MIZU, BUDOU];
const KUSA = hex("#63d27a"), HA = hex("#36b45c"), TANE = hex("#a0703f"), MAME = hex("#f3d6a0"), HANA2 = hex("#ffa6c1");

// ---------------------------------------------------------------- 盤(アプリの 41面と同じ並び)。. は空き
const BAN = "9.....3.5" + "63..4...8" + "..7.62..." + ".95..3.8." + "8.3..7..." + ".16..8.4." + "..2.39..." + "15..8...4" + "3.....9.6";
const PITCH = 0.48, GAP = 0.06, CH = 0.215; // マスの間・3×3の間・マスの半分
const TAKARA = 4 * 9 + 4; // まん中の 光る宝さがしマス
const CELLS = [...BAN].map((ch, i) => {
  const r = Math.floor(i / 9), c = i % 9, x = (c - 4) * PITCH + (Math.floor(c / 3) - 1) * GAP, z = (r - 4) * PITCH + (Math.floor(r / 3) - 1) * GAP;
  return { x, z, d: ch === "." ? 0 : +ch, far: Math.hypot(r - 4, c - 4), blk: (Math.floor(r / 3) + Math.floor(c / 3)) % 2 };
});
const TX = [-1.62, -0.54, 0.54, 1.62], TZ = -1.55, TH = 0.5, TOP = CH * 2; // 札(盤の奥に立つ)
const TCOL = [PINK, KI, MINT, MIZU], TRZ = [0.07, -0.04, 0.05, -0.07], TRY = [0.14, 0.05, -0.05, -0.14];
const FLAT = CH * 0.24; // 平らなマスの上
const BTN = [0.2, FLAT, 1.98], NIWA = [-1.52, FLAT, 2.0], ONI = [1.6, FLAT, 2.08]; // 手前: ボタン(ねこ)・庭・鬼
const BP = [0, 2.3, -1.2]; // 「大型アップデート!」の札
const DICE = [{ p: [-2.4, 2.15, -1.2], h: 0.3, ry: 0.62 }, { p: [2.42, 2.4, -1.4], h: 0.25, ry: -0.7 }];
// 時刻(秒)。字幕の番号: 1 見た目 / 2 宝さがし / 3 庭 / 4 BGM / 5 節分 / 0 なし
const T = { land: TX.map((_, k) => 0.85 + k * 0.17), btn: 1.25, cat: 1.75, glow: 2.2, seed: 2.55, niwa: 3.1, bgm: 4.2, oni: 5.0, beans: [5.4, 5.75, 6.1], run: 6.5, fuku: 7.05, badge: 7.25, end: 8.9 };
const STEPS = [[0.85, 1], [2.3, 2], [3.15, 3], [4.15, 4], [4.95, 5], [7.25, 0]];
const stepAt = (t) => { let s = 0; for (const [a, n] of STEPS) if (t >= a) s = n; return s; };

// ---------------------------------------------------------------- 角の丸い箱(r = 半分なら 玉)。part = 面の番号(0 上 / 1 前 / 2 右 / 3 左 / 4 うしろ / 5 下)
function rbox(hx, hy, hz, r, m) {
  const H = [hx, hy, hz], o = [];
  const list = (h) => { const a = []; for (let k = 0; k <= m; k++) a.push(-(h - r) - r * Math.cos((k / m) * PI / 2)); for (let k = 0; k <= m; k++) a.push(h - r + r * Math.sin((k / m) * PI / 2)); return a; };
  for (const [n, s, u, v, id] of [[1, 1, 0, 2, 0], [2, 1, 0, 1, 1], [0, 1, 2, 1, 2], [0, -1, 2, 1, 3], [2, -1, 0, 1, 4], [1, -1, 0, 2, 5]]) {
    const U = list(H[u]), V = list(H[v]);
    const pt = (i, j) => {
      const p = [0, 0, 0]; p[n] = s * H[n]; p[u] = U[i]; p[v] = V[j];
      const q = p.map((x, k) => clamp(x, -(H[k] - r), H[k] - r)), d = p.map((x, k) => x - q[k]), l = Math.hypot(...d) || 1;
      return [...q.map((x, k) => x + (d[k] / l) * r), ...d.map((x) => x / l), id];
    };
    for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) o.push(...pt(a, b));
  }
  return new Float32Array(o);
}

// ---------------------------------------------------------------- 字の絵。赤 = 字 / 緑 = ふちどりと 下の影(面の色を こくする)
const FB = '"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP",sans-serif';
function letters(fonts, sheet) {
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); if (g) { g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; } return [c, g]; };
  const put = (g, ch, x, y, font, sz, maxW) => {
    g.font = `${sz}px ${font}`;
    const w = g.measureText(ch).width, k = maxW && w > maxW ? maxW / w : 1;
    g.save(); g.translate(x, y); g.scale(k, 1);
    g.globalCompositeOperation = "source-over"; g.strokeStyle = g.fillStyle = "#0f0"; g.lineWidth = sz * 0.17;
    g.strokeText(ch, 0, sz * 0.075); g.fillText(ch, 0, sz * 0.075); g.strokeText(ch, 0, 0);
    g.globalCompositeOperation = "lighter"; g.fillStyle = "#f00"; g.fillText(ch, 0, 0);
    g.restore();
  };
  const pop = `${fonts.pop || ""}${fonts.pop ? "," : ""}${FB}`, maru = `700 ${fonts.maru || ""}${fonts.maru ? "," : ""}${FB}`;
  const [A, a] = mk(1024, 1024); // 4×4: 0〜3 ナンプレ / 4〜12 数字の 1〜9
  if (a) {
    "ナンプレ".split("").forEach((ch, i) => put(a, ch, (i % 4) * 256 + 128, 136, pop, 168));
    for (let d = 1; d <= 9; d++) { const s = d + 3; put(a, String(d), (s % 4) * 256 + 128, Math.floor(s / 4) * 256 + 138, maru, 176); }
  }
  const [B, b] = mk(1024, 256);
  if (b) put(b, "大型アップデート!", 512, 134, pop, 132, 900);
  // 色つきの絵: 上の段 = ねこ・鬼・逃げる鬼・お多福(アプリの絵) / 下の段 = 音符
  const [C, c] = mk(1024, 512);
  if (c) {
    if (sheet) c.drawImage(sheet, 0, 0, 1024, 256);
    ["♪", "♫", "♪", "♫"].forEach((ch, i) => { c.font = `bold 190px "Hiragino Sans","Noto Sans JP",sans-serif`; c.strokeStyle = "#fff"; c.lineWidth = 26; c.strokeText(ch, i * 256 + 128, 390); c.fillStyle = ["#ff5c8a", "#3fb6ff", "#f5b800", "#22b877"][i]; c.fillText(ch, i * 256 + 128, 390); });
  }
  return [A, B, C];
}

// ---------------------------------------------------------------- 絵の具(シェーダー)
const PRE = "precision mediump float;\n";
const BOX_VS = PRE + `attribute vec3 aP; attribute vec3 aN; attribute float aF; uniform mat4 uM; uniform mat4 uP; varying vec3 vN; varying vec3 vW; varying vec3 vL; varying float vF;
void main(){ vec4 w = uM * vec4(aP, 1.0); vW = w.xyz; vN = mat3(uM[0].xyz, uM[1].xyz, uM[2].xyz) * aN; vL = aP; vF = aF; gl_Position = uP * w; }`;
const BOX_FS = PRE + `varying vec3 vN; varying vec3 vW; varying vec3 vL; varying float vF;
uniform vec3 uEye; uniform vec3 uCol[6]; uniform float uDig[6]; uniform vec3 uHalf; uniform sampler2D uT; uniform float uGrid; uniform vec3 uInk; uniform float uFlash; uniform float uGlow;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vW), L = normalize(vec3(-0.45, 0.85, 0.55)), q = vL / uHalf, b; float dg; vec2 uv;
  if (vF < 0.5) { b = uCol[0]; dg = uDig[0]; uv = q.xz; } else if (vF < 1.5) { b = uCol[1]; dg = uDig[1]; uv = vec2(q.x, -q.y); }
  else if (vF < 2.5) { b = uCol[2]; dg = uDig[2]; uv = vec2(-q.z, -q.y); } else if (vF < 3.5) { b = uCol[3]; dg = uDig[3]; uv = vec2(q.z, -q.y); }
  else if (vF < 4.5) { b = uCol[4]; dg = uDig[4]; uv = vec2(-q.x, -q.y); } else { b = uCol[5]; dg = uDig[5]; uv = vec2(q.x, -q.z); }
  uv = clamp(uv * 0.5 + 0.5, 0.0, 1.0); vec3 c = b;
  if (dg > -0.5) { vec2 s = uGrid > 1.5 ? (vec2(mod(dg, 4.0), floor(dg / 4.0)) + uv) / 4.0 : uv; vec4 t = texture2D(uT, s); c = mix(c, b * vec3(0.52, 0.46, 0.72), t.g * 0.8); c = mix(c, uInk, t.r); }
  float w = dot(N, L) * 0.5 + 0.5, down = smoothstep(0.25, -0.85, N.y);
  c *= 0.70 + 0.40 * w; c = mix(c, c * vec3(0.70, 0.64, 0.92), down * 0.62);
  float sp = pow(max(dot(N, normalize(L + V)), 0.0), 34.0), rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  c += sp * 0.55 + vec3(1.0, 0.96, 1.0) * rim * 0.2 + uFlash * 0.22 + uGlow * vec3(1.0, 0.85, 0.3);
  gl_FragColor = vec4(min(c, vec3(1.0)), 1.0);
}`;
// 絵(ねこ・鬼・音符)・紙ふぶき・きらきら・輪・影
const SP_VS = PRE + `attribute vec4 aP; attribute vec4 aC; attribute vec4 aU; uniform mat4 uP; uniform mat4 uV; varying vec4 vC; varying vec2 vU; varying float vT;
void main(){ float c = cos(aU.w), s = sin(aU.w); vec2 o = vec2(aU.x * aU.z, aU.y); o = vec2(o.x * c - o.y * s, o.x * s + o.y * c) * aC.w; vec4 p;
  if (aP.w > 2.5) p = uV * vec4(aP.xyz + vec3(o.x, 0.0, o.y), 1.0); else { p = uV * vec4(aP.xyz, 1.0); p.xy += o; }
  vC = aC; vU = aU.xy; vT = aP.w; gl_Position = uP * p; }`;
const SP_FS = PRE + `varying vec4 vC; varying vec2 vU; varying float vT; uniform sampler2D uE;
void main(){ float r = length(vU); vec4 o;
  if (vT < 0.5) { vec2 uv = vU * vec2(0.5, -0.5) + 0.5; o = texture2D(uE, (vec2(mod(vC.r, 4.0), floor(vC.r / 4.0)) + uv) * vec2(0.25, 0.5)) * vC.g; }
  else if (vT < 1.5) o = vec4(vC.rgb, 1.0);
  else if (vT < 2.5) { vec2 q = abs(vU); float a = max(0.0, 1.0 - q.x * 9.0 * (0.25 + q.y)) * (1.0 - q.y) + max(0.0, 1.0 - q.y * 9.0 * (0.25 + q.x)) * (1.0 - q.x) + exp(-r * r * 12.0) * 0.8; o = vec4(vC.rgb * a, 0.0); }
  else if (vT < 3.5) { float a = smoothstep(0.62, 0.8, r) * smoothstep(1.0, 0.86, r) * (vT - 3.0) * 1.8; o = vec4(vC.rgb, 1.0) * a; }
  else { float a = (1.0 - smoothstep(0.15, 1.0, r)) * vC.r; o = vec4(0.16, 0.12, 0.42, 1.0) * a; }
  gl_FragColor = o; }`;
// うしろ: アプリと同じ 淡い色のにじみ + 水玉。カードの四角の中だけ
const BG_VS = PRE + "attribute vec2 aP; void main(){ gl_Position = vec4(aP, 0.0, 1.0); }";
const BG_FS = PRE + `uniform vec4 uBox; uniform float uR; uniform float uK; uniform vec2 uTilt; uniform float uFlash;
vec3 blob(vec3 c, vec2 p, vec2 at, float r, vec3 col){ vec2 d = p - at; return mix(c, col, exp(-dot(d, d) / (r * r))); }
void main(){
  vec2 q = gl_FragCoord.xy - uBox.xy, hf = uBox.zw * 0.5, w = abs(q - hf) - hf + uR; float edge = length(max(w, 0.0)) + min(max(w.x, w.y), 0.0) - uR;
  float mask = 1.0 - smoothstep(-0.7, 0.7, edge); if (q.y < uR) mask = step(abs(q.x - hf.x), hf.x);
  if (mask <= 0.0) { gl_FragColor = vec4(0.0); return; }
  vec2 p = q / uK, t = uTilt * 0.04; float ww = uBox.z / uK;
  vec3 c = vec3(1.0, 0.976, 0.988);
  c = blob(c, p, vec2(0.0, 1.0) + t, 0.55, vec3(1.0, 0.80, 0.87));
  c = blob(c, p, vec2(ww, 0.78) - t, 0.5, vec3(0.80, 0.91, 1.0));
  c = blob(c, p, vec2(ww * 0.1, 0.2) - t, 0.42, vec3(1.0, 0.95, 0.74));
  c = blob(c, p, vec2(ww * 0.95, 0.12) + t, 0.42, vec3(0.80, 0.97, 0.88));
  c = blob(c, p, vec2(ww * 0.5, 1.12), 0.35, vec3(0.90, 0.86, 1.0));
  vec2 g = q / (uK * 0.045) + uTilt * 0.6; float px = 1.2 / (uK * 0.045), dot0 = 1.0 - smoothstep(0.09 - px, 0.09 + px, length(fract(g) - 0.5));
  c = mix(c, vec3(0.78, 0.74, 0.97), dot0 * 0.5);
  c += vec3(1.0, 0.96, 0.86) * exp(-dot(p - vec2(ww * 0.5, 0.55), p - vec2(ww * 0.5, 0.55)) * 5.0) * (0.12 + uFlash * 0.25);
  c = mix(vec3(1.0, 0.98, 0.965), c, smoothstep(0.0, 0.16, p.y));
  gl_FragColor = vec4(min(c, vec3(1.0)) * mask, mask);
}`;

/** 舞台をつくる。canvas = 透明のキャンバス / box() = カードの四角(キャンバスの左上から・CSS px)と 角の丸み
 *  fonts = 字の書体の名前 / sheet = ねこ・鬼・お多福の絵(無くても動く) / onStep(番号) = 字幕の切りかえ(0 = なし) */
export function createPop(canvas, box, fonts = {}, sheet = null, onStep = null) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: false });
  if (!gl) return null;
  const prog = (v, fr) => { const p = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, fr]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); } gl.linkProgram(p); return p; };
  const P = { box: prog(BOX_VS, BOX_FS), sp: prog(SP_VS, SP_FS), bg: prog(BG_VS, BG_FS) };
  for (const k in P) {
    const p = P[k];
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn("pop3d:", k, gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" ")); return null; }
    const u = {}, at = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name); }
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i); at[a.name] = gl.getAttribLocation(p, a.name); }
    P[k] = { p, u, at };
  }
  const buf = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return { b, n: data.length / 7 }; };
  const SIZE = { cell: [CH, CH, CH, 0.075, 2], tile: [TH, TH, TH, 0.17, 4], badge: [1.78, 0.4, 0.2, 0.19, 4], ban: [2.34, 0.13, 2.34, 0.12, 2], btn: [0.58, 0.15, 0.44, 0.14, 3], ball: [0.5, 0.5, 0.5, 0.5, 4] };
  const M = {}, HALF = {};
  for (const k in SIZE) { const [x, y, z, r, m] = SIZE[k]; M[k] = buf(rbox(x, y, z, r, m)); HALF[k] = [x, y, z]; }
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const spB = gl.createBuffer();
  const TEX = [0, 1, 2].map(() => gl.createTexture());
  const paint = () => letters(fonts, sheet).forEach((cv, i) => {
    gl.bindTexture(gl.TEXTURE_2D, TEX[i]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  paint(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  // 書体が あとから届いたら 字を描きなおす
  if (document.fonts && (fonts.pop || fonts.maru)) {
    Promise.all([fonts.pop && document.fonts.load(`100px ${fonts.pop}`, "大型アップデート!ナンプレ"), fonts.maru && document.fonts.load(`700 100px ${fonts.maru}`, "123456789")]).then(() => { if (!alive || gl.isContextLost()) return; paint(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (started && !raf) draw(now); }, () => {});
  }

  const tsukau = (o, b, stride, list) => {
    gl.useProgram(o.p); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
    for (const [name, size, off] of list) { const l = o.at[name]; if (l === undefined || l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); }
  };

  let t0 = 0, now = 0, raf = 0, alive = true, dpr = 1, W = 0, H = 0, bx = null, started = false, ended = false, shown = true, step = -1;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const slow = { n: 0, sum: 0, prev: 0, cap: 2 };
  function size() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return false;
    dpr = Math.min(window.devicePixelRatio || 1, slow.cap, r.width > 700 ? 1.5 : 2);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
    W = w; H = h; bx = box(); return true;
  }

  // ---- それぞれの動き
  const beat = (k) => T.bgm + k * 0.2; // BGM で 札が はねる時刻
  function cell(c, i, t) {
    const u = range(t, 0.05 + c.far * 0.07, 0.05 + c.far * 0.07 + 0.62);
    let sy = 0.12, j = 0, k = 0, rx = 0;
    T.land.forEach((L, n) => { const d = Math.hypot(c.x - TX[n], c.z - TZ), e = t - L - d * 0.08; if (e > 0 && e < 0.4) j += 0.1 * Math.exp(-d * 0.6) * Math.sin((PI * e) / 0.4); });
    if (c.d) {
      sy = lerp(0.12, 1, back(u)); k = smooth(range(u, 0.12, 0.5));
      if (u < 0.72) { j += 0.36 * Math.sin((PI * u) / 0.72); rx = (i % 2 ? 1 : -1) * 2 * PI * smooth(u / 0.72); }
    }
    return { m: chain(move(c.x, CH * sy + j, c.z), rotX(rx), big(1, sy, 1)), k, sy };
  }
  function tile(n, t) { // 札の 下の高さ・つぶれ・行列
    const L = T.land[n]; if (t < L - 0.45) return null;
    const u = range(t, L - 0.45, L); let y = TOP + 3 * (1 - u * u), sy = 1, ry = TRY[n] + (1 - u) * 0.8 * (n % 2 ? -1 : 1);
    sy -= boing(t - L, 0.22);
    const b = t - beat(n); if (b > 0 && b < 0.42) { y += 0.3 * Math.sin((PI * b) / 0.42); } sy -= boing(b - 0.42, 0.14, 22, 9);
    const sx = 1 + (1 - sy) * 0.55;
    return { y, sy, m: chain(move(TX[n], y + TH * sy, TZ), rotY(ry), rotZ(TRZ[n] * u), big(sx, sy, sx)) };
  }
  const hops = [T.cat + 0.45, T.bgm + 0.2, T.bgm + 0.6]; // ねこが ボタンに のる時刻
  function button(t) {
    const s = back(range(t, T.btn, T.btn + 0.45)); if (!s) return null;
    let sy = 1; for (const h of hops) sy -= h === hops[0] ? boing(t - h, 0.35, 18, 6) : boing(t - h, 0.22, 20, 8);
    return { top: FLAT + 0.3 * sy * s, m: chain(move(BTN[0], FLAT + 0.15 * sy * s, BTN[2]), rotY(-0.12), big(s, sy * s, s)) };
  }
  function cat(t) { // ねこの 足もと・のび・向き
    const B = button(t); if (!B || t < T.cat) return null;
    const home = [BTN[0], B.top, BTN[2] + 0.05], u = range(t, T.cat, hops[0]);
    let p = [lerp(-3.4, home[0], u), lerp(0.3, home[1], u) + 1.6 * arc(u), lerp(2.6, home[2], u)], sy = u < 1 ? 1.1 : 1;
    for (const h of [T.bgm, T.bgm + 0.4]) { const a = range(t, h, h + 0.2); p[1] += 0.35 * arc(a); }
    for (const h of hops) { const e = t - h; if (e > 0 && e < 0.5) sy = 1 - 0.22 * Math.exp(-e * 8) * Math.cos(e * 22); }
    const thr = T.beans.some((b) => t > b - 0.05 && t < b + 0.1); // 豆を投げるとき 少し のびる
    return { p, sy: sy * (thr ? 1.05 : 1), rot: thr ? -0.08 : 0 };
  }
  function seed(t) { // たね: 光るマスから 庭へ
    const tk = CELLS[TAKARA], u = range(t, T.seed, T.niwa); if (t < T.seed || t > T.niwa + 0.18) return null;
    const a = [tk.x, FLAT + 0.1, tk.z], b = [NIWA[0], 0.3, NIWA[2]], sink = range(t, T.niwa, T.niwa + 0.18);
    return chain(move(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 1.7 * arc(u) - sink * 0.12, lerp(a[2], b[2], u)), rotZ(t * 9), ell(0.09 * (1 - sink * 0.6), 0.12 * (1 - sink * 0.6), 0.09));
  }
  function oni(t) { // 鬼: 出る → 豆が当たる → 逃げる
    if (t < T.oni || t > T.run + 0.95) return null;
    const s = back(range(t, T.oni, T.oni + 0.4)), r = range(t, T.run, T.run + 0.9), hit = T.beans.reduce((v, b) => v + boing(t - b - 0.28, 0.12, 30, 10), 0);
    return { p: [ONI[0] + r * 0.5, ONI[1] + 0.28 * Math.abs(Math.sin(r * PI * 4)), ONI[2] - r * r * 3.0], s, run: t > T.run, sx: 1 + hit, a: 1 - range(r, 0.65, 1) }; // 奥へ 逃げて 消える
  }
  function badge(t) {
    const e = t - T.badge; if (e < 0) return null;
    const u = range(e, 0, 0.6), s = back(u), rz = Math.sin(e * 7) * Math.exp(-e * 3) * 0.12, bob = Math.sin(Math.min(t, T.end) * 2) * 0.04;
    return chain(move(BP[0], BP[1] + bob - (1 - out3(u)) * 0.6, BP[2]), rotZ(rz - 0.03), rotX(-(1 - out3(u)) * 1.3 - 0.1), big(s, s, s));
  }
  function dice(d, i, t) {
    const a0 = 1.35 + i * 0.2; if (t < a0) return null;
    const spin = 4 * PI * (1 - out3(range(t, a0, T.end))), s = back(range(t, a0, a0 + 0.5)), y = d.p[1] + Math.sin(Math.min(t, T.end) * 1.8 + i * 2) * 0.06, k = (s * d.h) / TH;
    return chain(move(d.p[0], y, d.p[2]), rotY(d.ry), rotX(0.5), rotY(spin), rotX(spin * 0.6), big(k, k, k));
  }
  const flower = (t, at, d, sz) => { // 芽 → 花。高さ・葉・花びらの ひらき
    const g = t - T.niwa - d; return { stem: out3(range(g, 0.15, 0.5)), leaf: back(range(g, 0.35, 0.65)), bloom: back(range(g, 0.6, 1.0)), at, sz };
  };

  const spData = [];
  function sprites(t, C, O) {
    const o = spData; o.length = 0;
    const q = (x, y, z, ty, r, g, b, s, sx = 1, rot = 0) => { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) o.push(x, y, z, ty, r, g, b, s, u, v, sx, rot); };
    const tt = Math.min(t, T.end);
    // 影
    TX.forEach((x, n) => { const Tl = tile(n, t); if (!Tl) return; const k = clamp(1 - (Tl.y - TOP) / 3); q(x, TOP + 0.012, TZ + 0.05, 4, 0.5 * k + 0.08, 0, 0, TH * (0.9 + 0.5 * k)); });
    if (C) q(C.p[0], C.p[1] + 0.01, C.p[2], 4, 0.55, 0, 0, 0.55);
    if (O) q(O.p[0], FLAT + 0.01, O.p[2], 4, 0.5 * O.s * O.a, 0, 0, 0.7);
    // 札が落ちた所の 輪
    T.land.forEach((L, n) => { const e = t - L; if (e < 0 || e > 0.7) return; const k = 1 - e / 0.7, col = TCOL[n]; q(TX[n], TOP + 0.02, TZ, 3 + 0.49 * k, col[0], col[1], col[2], 0.5 + 1.1 * out3(e / 0.7)); });
    // 宝さがしマスの 光と、たねが出るときの きらきら
    const tk = CELLS[TAKARA], gl0 = range(t, T.glow, T.glow + 0.3), pul = gl0 * (0.65 + 0.35 * Math.sin(tt * 5));
    if (gl0) { q(tk.x, FLAT + 0.2, tk.z, 2, pul, pul * 0.85, pul * 0.35, 0.45 + 0.15 * pul); q(tk.x, FLAT + 0.02, tk.z, 3.45, 1, 0.85, 0.3, 0.32 + 0.06 * Math.sin(tt * 5)); }
    const se = t - T.seed; if (se > 0 && se < 0.6) for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = 0.2 + out3(se / 0.6) * 0.7, k = 1 - se / 0.6; q(tk.x + Math.cos(a) * r, FLAT + 0.3 + se, tk.z + Math.sin(a) * r * 0.6, 2, k, k * 0.9, k * 0.5, 0.12); }
    // 花が ひらいたときの きらきら
    const fe = t - T.niwa - 0.75; if (fe > 0 && fe < 0.8) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.4, r = 0.3 + out3(fe / 0.8) * 0.5, k = 1 - fe / 0.8; q(NIWA[0] + Math.cos(a) * r, 1.5 + Math.sin(a) * r * 0.7, NIWA[2] + 0.2, 2, k, k * 0.7, k * 0.85, 0.12); }
    // 音符: BGM で 札から ふわっと上がる / 最後は 札のまわりに のこる
    TX.forEach((x, n) => { const e = t - beat(n) - 0.1; if (e < 0 || e > 1.4) return; const a = smooth(range(e, 0, 0.25)) * (1 - smooth(range(e, 1.0, 1.4))); q(x + Math.sin(e * 5 + n) * 0.18, TOP + 1.2 + e * 1.1, TZ + 0.5, 0, 4 + n, a, 0, 0.24 * back(range(e, 0, 0.35))); });
    const fin = t - T.badge - 0.35;
    if (fin > 0) [[-2.05, 0.35, 0, 4], [2.1, 0.3, 1.3, 5], [1.3, 0.62, 2.2, 6]].forEach(([x, y, d, s], i) => { const k = back(range(fin, i * 0.12, i * 0.12 + 0.4)); q(x, BP[1] + y + Math.sin(tt * 2.4 + d) * 0.06, BP[2] + 0.4, 0, s, 1, 0, 0.21 * k, 1, Math.sin(tt * 2 + d) * 0.15); });
    // 豆
    T.beans.forEach((b, i) => { const u = range(t, b, b + 0.3); if (t < b || u >= 1 || !C) return; const s = [C.p[0] + 0.35, C.p[1] + 0.75, C.p[2]], e = [ONI[0] - 0.25 + i * 0.1, FLAT + 0.75 + i * 0.15, ONI[2] + 0.15]; q(lerp(s[0], e[0], u), lerp(s[1], e[1], u) + 0.5 * arc(u), lerp(s[2], e[2], u), 1, MAME[0], MAME[1], MAME[2], 0.12, 1, t * 8); });
    // 鬼が逃げたあとの お多福と きらきら
    const fk = back(range(t, T.fuku, T.fuku + 0.45));
    if (fk) { q(ONI[0], FLAT + 0.01, ONI[2], 4, 0.45 * fk, 0, 0, 0.7); q(ONI[0], FLAT + 0.83 * fk, ONI[2], 0, 3, 1, 0, 0.85 * fk); }
    const fe2 = t - T.fuku; if (fe2 > 0) for (let i = 0; i < 4; i++) { const k = fe2 < 1 ? 1 - fe2 : Math.pow(Math.max(0, Math.sin(tt * 2.6 + i * 1.7)), 3) * 0.8; q(ONI[0] + (rnd(i) - 0.5) * 1.6, FLAT + 0.5 + rnd(i + 4) * 1.4, ONI[2] + 0.3, 2, k, k * 0.8, k * 0.9, 0.12 + 0.06 * rnd(i + 2)); }
    // 紙ふぶき(やさしめ)
    const e = t - T.badge - 0.1;
    if (e > 0 && e < 1.5) for (let i = 0; i < 44; i++) {
      const a = rnd(i) * PI * 2, v = 1.6 + 2.4 * rnd(i + 11), up = 1.8 + 2.6 * rnd(i + 23), dr = (1 - Math.exp(-e * 2.2)) / 2.2;
      const y = BP[1] + up * dr - 2.0 * e * e; if (y < -1) continue; const col = PAL[i % 5], sp = e * (5 + 6 * rnd(i + 5)) + i;
      q(BP[0] + Math.cos(a) * v * dr * 1.15 + Math.sin(e * 4 + i) * 0.1, y, BP[2] + 0.4 + Math.sin(a) * v * dr * 0.5, i % 7 ? 1 : 2, col[0], col[1], col[2], i % 7 ? 0.07 : 0.18, 0.55 + 0.45 * Math.cos(sp), sp * 0.7);
    }
    // 札の まわりの きらきら(止まっても のこる)
    if (t > T.badge + 0.3) for (let i = 0; i < 6; i++) { const k = Math.pow(Math.max(0, Math.sin(tt * 2.6 + i * 1.9)), 3) * 0.9 + 0.1; q(BP[0] + (rnd(i + 3) - 0.5) * 4.2, BP[1] + (rnd(i + 8) - 0.5) * 1.3, BP[2] + 0.3, 2, k, k * 0.9, k * 0.55, 0.1 + 0.1 * rnd(i)); }
    // 絵: ねこ・鬼(いちばん最後。手前に)
    if (O) q(O.p[0], O.p[1] + 0.8 * O.s, O.p[2], 0, O.run ? 2 : 1, O.a, 0, 0.8 * O.s, O.sx);
    if (C) q(C.p[0], C.p[1] + 0.78 * C.sy, C.p[2] + 0.02, 0, 0, 1, 0, 0.8 * C.sy, 1 / Math.max(0.75, C.sy * C.sy), C.rot);
    return new Float32Array(o);
  }

  function setBox(o, mesh, m, cols, digs, ink, glow = 0, tex = 0, grid = 4) {
    gl.uniformMatrix4fv(o.u.uM, false, m); gl.uniform3fv(o.u.uHalf, HALF[mesh]);
    gl.uniform3fv(o.u.uCol, new Float32Array(cols.flat())); gl.uniform1fv(o.u.uDig, new Float32Array(digs)); gl.uniform3fv(o.u.uInk, ink); gl.uniform1f(o.u.uGlow, glow);
    gl.uniform1f(o.u.uGrid, grid); gl.bindTexture(gl.TEXTURE_2D, TEX[tex]);
    tsukau(o, M[mesh].b, 7, [["aP", 3, 0], ["aN", 3, 3], ["aF", 1, 6]]); gl.drawArrays(gl.TRIANGLES, 0, M[mesh].n);
  }
  const six = (c) => [c, c, c, c, c, c];
  const none = [-1, -1, -1, -1, -1, -1];

  function draw(t) {
    if (!W || gl.isContextLost()) return;
    if (onStep) { const s = ended || t >= T.end ? 0 : stepAt(t); if (s !== step) { step = s; onStep(s); } }
    const asp = W / H, cam = smooth(range(t, 0, 1.6));
    let kick = 0, flash = 0;
    T.land.forEach((L) => { const e = t - L; if (e >= 0 && e < 0.5) { kick += 0.35 * Math.sin(e * 40) * Math.exp(-e * 10); flash = Math.max(flash, 0.25 * Math.exp(-e * 9)); } });
    { const e = t - T.badge - 0.2; if (e > 0 && e < 0.6) flash = Math.max(flash, 0.4 * Math.exp(-e * 6)); }
    const pitch = lerp(1.42, 0.66, cam) + tilt.y * 0.1, yaw = tilt.x * 0.3, D = 10;
    const tg = [0, lerp(0, 1.02, cam), lerp(-0.2, 0.3, cam)], hx = lerp(2.9, 2.78, cam), hy = lerp(2.9, 2.45, cam);
    const g = D / Math.max(hy, hx / asp), n0 = 2, fa = 30;
    const Pm = new Float32Array([g / asp, 0, 0, 0, 0, g, 0, 0, 0, 0, (fa + n0) / (n0 - fa), -1, 0, 0, (2 * fa * n0) / (n0 - fa), 0]);
    const sh = Math.max(0, hx / asp - hy) * 0.75 * cam; // 細い画面では 下の すき間が空かないよう 少し下げる
    const V = chain(move(kick * 0.05, kick * 0.06 - sh, -D), rotX(pitch), rotY(yaw), move(-tg[0], -tg[1], -tg[2]));
    const VP = mul(Pm, V), eye = [0, 1, 2].map((i) => -(V[i * 4] * V[12] + V[i * 4 + 1] * V[13] + V[i * 4 + 2] * V[14]));

    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    let o = P.bg; tsukau(o, quad, 2, [["aP", 2, 0]]);
    gl.uniform4f(o.u.uBox, bx.x * dpr, H - (bx.y + bx.h) * dpr, bx.w * dpr, bx.h * dpr); gl.uniform1f(o.u.uR, bx.r * dpr); gl.uniform1f(o.u.uK, bx.h * dpr);
    gl.uniform2f(o.u.uTilt, yaw * 3, -pitch + 0.66); gl.uniform1f(o.u.uFlash, flash);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    o = P.box; gl.useProgram(o.p); gl.uniformMatrix4fv(o.u.uP, false, VP); gl.uniform3fv(o.u.uEye, eye); gl.uniform1f(o.u.uFlash, flash * 0.4); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(o.u.uT, 0);
    setBox(o, "ban", move(0, -0.13, 0), six(AI), none, SHIRO);
    const tt = Math.min(t, T.end), gl0 = range(t, T.glow, T.glow + 0.3);
    CELLS.forEach((c, i) => {
      const s = cell(c, i, t), base = c.blk ? [0.95, 0.94, 1] : SHIRO;
      if (!c.d) { const tk = i === TAKARA ? gl0 : 0; return setBox(o, "cell", s.m, six(mix3(base, [1, 0.9, 0.5], tk)), none, JI, tk * (0.12 + 0.1 * Math.sin(tt * 5))); }
      const col = mix3(base, PAL[(c.d - 1) % 5], s.k), dg = c.d + 3;
      setBox(o, "cell", s.m, six(col), [dg, s.sy > 0.6 ? dg : -1, -1, -1, -1, -1], mix3(JI, SHIRO, s.k));
    });
    TX.forEach((_, n) => { const Tl = tile(n, t); if (Tl) setBox(o, "tile", Tl.m, six(TCOL[n]), [-1, n, -1, -1, -1, -1], SHIRO); });
    DICE.forEach((d, i) => { const m = dice(d, i, t); if (m) setBox(o, "tile", m, [BUDOU, PINK, KI, MINT, MIZU, MINT], [8, 4, 6, 7, 9, 5], SHIRO); });
    const B = button(t); if (B) setBox(o, "btn", B.m, [[0.55, 0.92, 0.74], MINT, MINT, MINT, MINT, MINT], none, SHIRO);
    // 庭: 土の山 → 芽 → 花(2つ)
    const ms = back(range(t, T.niwa - 0.35, T.niwa));
    if (ms) {
      setBox(o, "ball", chain(move(NIWA[0], FLAT, NIWA[2]), ell(0.88 * ms, 0.3 * ms, 0.6 * ms)), six(KUSA), none, SHIRO);
      for (const f of [flower(t, [-0.16, 0.08], 0, 1.62), flower(t, [0.42, -0.1], 0.25, 1.15)]) {
        if (!f.stem) continue;
        const x = NIWA[0] + f.at[0], z = NIWA[2] + f.at[1], y0 = FLAT + 0.18, len = 0.75 * f.sz * f.stem, sw = Math.sin(tt * 2 + f.at[0] * 9) * 0.05;
        setBox(o, "ball", chain(move(x, y0 + len / 2, z), rotZ(sw), ell(0.035, len / 2 + 0.02, 0.035)), six(HA), none, SHIRO);
        if (f.leaf) for (const s of [1, -1]) setBox(o, "ball", chain(move(x + s * 0.1 * f.sz, y0 + len * 0.45, z), rotZ(-s * 0.8), ell(0.06 * f.leaf * f.sz, 0.14 * f.leaf * f.sz, 0.03)), six(HA), none, SHIRO);
        const top = [x - sw * len, y0 + len, z], b = f.bloom, r = 0.13 * f.sz;
        if (b) for (let i = 0; i < 5; i++) setBox(o, "ball", chain(move(...top), rotX(-0.55), rotZ((i / 5) * PI * 2 + tt * 0.3), move(0, r * 1.25 * b, 0), ell(r * 0.75 * b, r * 1.05 * b, r * 0.35)), six(f.sz < 1.4 ? MIZU : HANA2), none, SHIRO);
        setBox(o, "ball", chain(move(...top), ell(r * (0.5 + 0.35 * b), r * (0.5 + 0.35 * b), r * (0.5 + 0.35 * b))), six(b ? KI : HA), none, SHIRO, b * 0.08);
      }
    }
    const sm = seed(t); if (sm) setBox(o, "ball", sm, six(TANE), none, SHIRO);
    const bm = badge(t); if (bm) setBox(o, "badge", bm, [SHIRO, PINK, PINK, PINK, PINK, PINK], [-1, 0, -1, -1, -1, -1], SHIRO, 0, 1, 1);

    const sd = sprites(t, cat(t), oni(t));
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    o = P.sp; tsukau(o, spB, 12, [["aP", 4, 0], ["aC", 4, 4], ["aU", 4, 8]]); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.DYNAMIC_DRAW);
    gl.uniformMatrix4fv(o.u.uP, false, Pm); gl.uniformMatrix4fv(o.u.uV, false, V); gl.bindTexture(gl.TEXTURE_2D, TEX[2]); gl.uniform1i(o.u.uE, 0);
    gl.drawArrays(gl.TRIANGLES, 0, sd.length / 12);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  function frame(ts) {
    raf = 0; if (!alive || !shown) return;
    const s = ts / 1000;
    if (!t0) t0 = s - now;
    const dt = slow.prev ? s - slow.prev : 0; slow.prev = s;
    if (dt > 0.12) t0 += dt - 0.03; // 引っかかったら 飛ばさずに 続きから
    now = s - t0;
    // 重い端末では 自分で 細かさを落とす
    if (dt > 0 && dt < 0.12 && now > 0.3) { slow.sum += dt; if (++slow.n === 24) { if (slow.sum / 24 > 0.028 && slow.cap > 1) { slow.cap = Math.max(1, Math.min(slow.cap, dpr) - 0.5); size(); } slow.n = 0; slow.sum = 0; } }
    tilt.x += (tilt.tx - tilt.x) * 0.14; tilt.y += (tilt.ty - tilt.y) * 0.14;
    const still = Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) < 0.003;
    if (now >= T.end) { now = T.end; ended = true; }
    draw(now);
    if (!ended || !still) raf = requestAnimationFrame(frame); else slow.prev = 0;
  }
  const kick = () => { if (!raf && alive && shown && started) { if (ended) t0 = 0; slow.prev = 0; raf = requestAnimationFrame(frame); } };

  return {
    /** はじめる */
    start() { if (started || !size()) return; started = true; kick(); },
    /** 動かさずに 最後の絵だけ(動きを減らす設定の人) */
    still() { if (!size()) return; started = true; ended = true; now = T.end; draw(now); },
    /** もう一度 はじめから */
    again() { if (!started || !ended) return false; now = 0; ended = false; t0 = 0; kick(); return true; },
    /** かたむき(-1〜1) */
    tilt(x, y) { tilt.tx = clamp(x, -1, 1); tilt.ty = clamp(y, -1, 1); kick(); },
    /** 画面の外に出たら 止める */
    show(v) { if (shown === v) return; shown = v; if (!v) { cancelAnimationFrame(raf); raf = 0; t0 = 0; slow.prev = 0; } else kick(); },
    resize() { if (started && size() && !raf) draw(now); },
    /** 確かめ用: 決まった時刻の絵 */
    at(t) { if (!size()) return; started = true; shown = false; ended = false; now = t; draw(t); },
    get end() { return T.end; },
    get busy() { return !!raf; },
    dispose() { alive = false; cancelAnimationFrame(raf); const l = gl.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); },
  };
}
