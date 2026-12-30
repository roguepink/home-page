// やさしいナンプレ 大型アップデートの 立体の舞台(2026-12-31 ノブさん「いきなり3Dが現れて アップデートしました、という形で。
//   ほかのカードとは ひと味ちがう、面白さ・ポップ・3Dを織りまぜた 迫力のある形に」)
//   平らなナンプレの盤 → 数字のマスが いっせいに飛び出して 色つきのサイコロに → 「ナ・ン・プ・レ」の立体の札が 空から どーん
//   → ねこが ぴょんと乗る → 「大型アップデート!」の札が はね上がって 紙ふぶき。さわると もう一度 はねる。
//   ・外の部品なし(WebGL1 だけ。古い iPhone でも動く)。絵の読みこみも なし(字と ねこは ここで描く)
//   ・動くのは 見えたとき・さわったとき・スクロールしたとき だけ。止まったら 何も計算しない
//   ・WebGL が使えない端末では null を返す → 呼ぶ側が 1枚の絵を出す

const PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const out3 = (t) => 1 - Math.pow(1 - t, 3);
const back = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// ---------------------------------------------------------------- 行列(たてに4つずつ)
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const big = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const chain = (...m) => m.reduce(mul);

// ---------------------------------------------------------------- 色(アプリの 新しい見た目と同じ)
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const PINK = hex("#ff5c8a"), KI = hex("#ffcf3a"), MINT = hex("#2fd08f"), MIZU = hex("#3fb6ff"), BUDOU = hex("#8b6cff"), AI = hex("#4a50d6"), JI = hex("#23277e"), SHIRO = [1, 1, 1];
const PAL = [PINK, KI, MINT, MIZU, BUDOU];

// ---------------------------------------------------------------- 盤(アプリの 41面と同じ並び)。. は空き
const BAN = "9.....3.5" + "63..4...8" + "..7.62..." + ".95..3.8." + "8.3..7..." + ".16..8.4." + "..2.39..." + "15..8...4" + "3.....9.6";
const PITCH = 0.48, GAP = 0.06, CH = 0.215; // マスの間・3×3の間・マスの半分
const TAKARA = 6 * 9 + 6; // 光る 宝さがしマス
const CELLS = [...BAN].map((ch, i) => {
  const r = Math.floor(i / 9), c = i % 9, x = (c - 4) * PITCH + (Math.floor(c / 3) - 1) * GAP, z = (r - 4) * PITCH + (Math.floor(r / 3) - 1) * GAP;
  return { x, z, d: ch === "." ? 0 : +ch, far: Math.hypot(r - 4, c - 4), blk: (Math.floor(r / 3) + Math.floor(c / 3)) % 2 };
});
const TX = [-1.62, -0.54, 0.54, 1.62], TZ = 1.12, TH = 0.5, TOP = CH * 2; // 札の場所・札の半分・マスの上
const TCOL = [PINK, KI, MINT, MIZU], TRZ = [0.08, -0.05, 0.06, -0.08], TRY = [0.16, 0.05, -0.05, -0.16], TUP = [0.0, -0.06, 0.05, -0.03];
const CAT = 3; // ねこが乗る札(レ)
const BP = [0, 2.62, 0.35]; // 「大型アップデート!」の札
const DICE = [{ p: [-2.2, 1.95, -0.45], h: 0.34, at: 2.15, ry: 0.62 }, { p: [2.28, 2.2, -1.0], h: 0.26, at: 2.4, ry: -0.7 }];

// ---------------------------------------------------------------- 角の丸い箱。part = 面の番号(0 上 / 1 前 / 2 右 / 3 左 / 4 うしろ / 5 下)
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
function letters(fonts) {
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
  const [C, c] = mk(256, 256);
  if (c) { c.font = '196px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.fillText("🐱", 128, 140); }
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
// 紙ふぶき・きらきら・ねこ・影・輪
const SP_VS = PRE + `attribute vec4 aP; attribute vec4 aC; attribute vec4 aU; uniform mat4 uP; uniform mat4 uV; varying vec4 vC; varying vec2 vU; varying float vT;
void main(){ float c = cos(aU.w), s = sin(aU.w); vec2 o = vec2(aU.x * aU.z, aU.y); o = vec2(o.x * c - o.y * s, o.x * s + o.y * c) * aC.w; vec4 p;
  if (aP.w > 2.5) p = uV * vec4(aP.xyz + vec3(o.x, 0.0, o.y), 1.0); else { p = uV * vec4(aP.xyz, 1.0); p.xy += o; }
  vC = aC; vU = aU.xy; vT = aP.w; gl_Position = uP * p; }`;
const SP_FS = PRE + `varying vec4 vC; varying vec2 vU; varying float vT; uniform sampler2D uCat;
void main(){ float r = length(vU); vec4 o;
  if (vT < 0.5) { vec4 t = texture2D(uCat, vU * vec2(0.5, -0.5) + 0.5); o = vec4(t.rgb * t.a, t.a); }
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

// ---------------------------------------------------------------- 筋書き(はじめて / もう一度)
function script(first) {
  if (first) return { first, land: TX.map((_, k) => 1.62 + k * 0.15), cat: 2.42, badge: 2.98, burst: 3.08, end: 4.85 };
  return { first, hop: TX.map((_, k) => 0.12 + k * 0.11), land: TX.map((_, k) => 0.12 + k * 0.11 + 0.52), cat: 0.72, badge: 0.5, burst: 0.42, end: 2.5 };
}

/** 舞台をつくる。canvas = 透明のキャンバス / box() = カードの四角(キャンバスの左上から・CSS px)と 角の丸み / fonts = 字の書体の名前 */
export function createPop(canvas, box, fonts = {}) {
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
  const M = { cell: buf(rbox(CH, CH, CH, 0.075, 2)), tile: buf(rbox(TH, TH, TH, 0.17, 4)), badge: buf(rbox(1.78, 0.4, 0.2, 0.19, 4)), ban: buf(rbox(2.34, 0.13, 2.34, 0.12, 2)) };
  const HALF = { cell: [CH, CH, CH], tile: [TH, TH, TH], badge: [1.78, 0.4, 0.2], ban: [2.34, 0.13, 2.34] };
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const spB = gl.createBuffer();
  const TEX = [0, 1, 2].map(() => gl.createTexture());
  const paint = () => letters(fonts).forEach((cv, i) => {
    gl.bindTexture(gl.TEXTURE_2D, TEX[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  paint();
  // 書体が あとから届いたら 字を描きなおす
  if (document.fonts && (fonts.pop || fonts.maru)) {
    Promise.all([fonts.pop && document.fonts.load(`100px ${fonts.pop}`, "大型アップデート!ナンプレ"), fonts.maru && document.fonts.load(`700 100px ${fonts.maru}`, "123456789")]).then(() => { if (!alive || gl.isContextLost()) return; paint(); if (started && !raf) draw(now); }, () => {});
  }

  const tsukau = (o, b, stride, list) => {
    gl.useProgram(o.p); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
    for (const [name, size, off] of list) { const l = o.at[name]; if (l === undefined || l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); }
  };

  let sc = script(true), t0 = 0, now = 0, raf = 0, alive = true, dpr = 1, W = 0, H = 0, bx = null, started = false, ended = false, shown = true;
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
  const hits = (x, z, t) => { // 札が落ちた ゆれで マスが はねる
    let j = 0;
    sc.land.forEach((L, k) => { const d = Math.hypot(x - TX[k], z - TZ), e = t - L - d * 0.07; if (e > 0 && e < 0.42) j += (sc.first ? 0.26 : 0.14) * Math.exp(-d * 0.55) * Math.sin((PI * e) / 0.42); });
    return j;
  };
  function cell(c, i, t) {
    const u = sc.first ? range(t, 0.42 + c.far * 0.085, 0.42 + c.far * 0.085 + 0.62) : 1;
    let sy = 0.12, j = hits(c.x, c.z, t), k = 0, rx = 0;
    if (c.d) {
      sy = lerp(0.12, 1, back(u)); k = smooth(range(u, 0.12, 0.5));
      if (u < 0.72) { j += 0.62 * Math.sin((PI * u) / 0.72); rx = (i % 2 ? 1 : -1) * 2 * PI * smooth(u / 0.72); }
      if (!sc.first) { const e = t - 0.05 - c.far * 0.07; if (e > 0 && e < 0.42) j += 0.32 * Math.sin((PI * e) / 0.42); }
    }
    const y = CH * sy + j;
    return { m: chain(move(c.x, y, c.z), rotX(rx), big(1, sy, 1)), k, sy };
  }
  function tile(n, t) { // 札の 下のまん中の高さ・行列
    const L = sc.land[n]; let y = TOP + TUP[n], sy = 1, sx = 1, ry = TRY[n], rz = TRZ[n];
    if (sc.first) {
      if (t < L - 0.36) return null;
      const u = range(t, L - 0.36, L); y += 7.5 * (1 - u * u); rz += (n % 2 ? 1 : -1) * 0.5 * (1 - u); ry += (1 - u) * 1.2 * (n % 2 ? -1 : 1);
    } else {
      const a = range(t, sc.hop[n], L); y += 1.25 * 4 * a * (1 - a); ry += 2 * PI * smooth(a);
      const pre = sc.hop[n] - t; if (pre > 0 && pre < 0.12) { sy = 1 - 0.18 * Math.sin((PI * (0.12 - pre)) / 0.12); sx = 1 + 0.09 * (1 - sy) / 0.18; }
    }
    const e = t - L; if (e > 0) { const s = (sc.first ? 0.34 : 0.22) * Math.exp(-e * 6.5) * Math.cos(e * 21); sy = 1 - s; sx = 1 + s * 0.55; }
    return { y, sy, m: chain(move(TX[n], y + TH * sy, TZ), rotY(ry), rotZ(rz), big(sx, sy, sx)) };
  }
  function cat(t) { // ねこの 足もと・大きさ・回転
    const T = tile(CAT, t); if (!T) return null;
    const top = T.y + 2 * TH * T.sy, home = [TX[CAT] - 0.06, top + 0.02, TZ + 0.1];
    let p = home, sy = 1, rot = 0;
    if (sc.first) {
      const u = range(t, sc.cat, sc.cat + 0.5); if (t < sc.cat) return null;
      const from = [3.7, 0.3, 2.3]; p = [lerp(from[0], home[0], u), lerp(from[1], home[1], u) + 1.9 * 4 * u * (1 - u), lerp(from[2], home[2], u)];
      rot = -0.6 * (1 - u); sy = u < 1 ? 1.12 : 1;
      const h = range(t, 3.62, 3.95); p = [p[0], p[1] + 0.32 * 4 * h * (1 - h), p[2]];
    } else { const a = range(t, sc.cat, sc.cat + 0.62); p = [home[0], home[1] + 1.5 * 4 * a * (1 - a), home[2]]; rot = 2 * PI * smooth(a); if (a > 0 && a < 1) sy = 1.1; }
    for (const L of [sc.first ? sc.cat + 0.5 : sc.cat + 0.62, sc.first ? 3.95 : 99]) { const e = t - L; if (e > 0 && e < 0.5) sy = 1 - 0.3 * Math.exp(-e * 8) * Math.cos(e * 22); }
    return { p, sy, rot };
  }
  function badge(t) {
    let s = 1, rx = 0, rz = 0; const e = t - sc.badge;
    if (sc.first) { if (e < 0) return null; const u = range(e, 0, 0.55); s = back(u); rx = -(1 - out3(u)) * 1.5; rz = Math.sin(e * 9) * Math.exp(-e * 3.2) * 0.16; }
    else if (e > 0) { s = 1 + 0.2 * Math.sin(e * 13) * Math.exp(-e * 4.5); rz = Math.sin(e * 10) * Math.exp(-e * 3.5) * 0.12; }
    const bob = Math.sin(Math.min(t, sc.end) * 2.2) * 0.04;
    return chain(move(BP[0], BP[1] + bob, BP[2]), rotZ(rz - 0.035), rotX(rx - 0.12), big(s, s, s));
  }
  function dice(d, i, t) {
    const a0 = sc.first ? d.at : 0.25 + i * 0.1; if (t < a0) return null;
    const u = range(t, a0, sc.end), spin = (sc.first ? 5 : 2.5) * PI * (1 - out3(u)), s = sc.first ? back(range(t, a0, a0 + 0.5)) : 1;
    const y = d.p[1] + Math.sin(Math.min(t, sc.end) * 1.8 + i * 2) * 0.06 + (sc.first ? (1 - out3(range(t, a0, a0 + 0.6))) * 1.2 : 0);
    return chain(move(d.p[0], y, d.p[2]), rotY(d.ry), rotX(0.5), rotY(spin), rotX(spin * 0.6), big(s * d.h / TH, s * d.h / TH, s * d.h / TH));
  }

  const spData = [];
  function sprites(t, C) {
    const o = spData; o.length = 0;
    const q = (x, y, z, ty, r, g, b, s, sx = 1, rot = 0) => { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) o.push(x, y, z, ty, r, g, b, s, u, v, sx, rot); };
    // 影: 札(落ちてくるほど 小さく うすい)・サイコロ
    TX.forEach((x, n) => { const T = tile(n, t); if (!T) return; const hgt = T.y - TOP - TUP[n], k = clamp(1 - hgt / 7.5); q(x, TOP + 0.012, TZ + 0.06, 4, 0.55 * k + 0.1, 0, 0, TH * (0.9 + 0.6 * k)); });
    // 落ちた所の 輪と きらきら
    sc.land.forEach((L, n) => {
      const e = t - L; if (e < 0 || e > 0.7) return; const k = 1 - e / 0.7, col = TCOL[n];
      q(TX[n], TOP + 0.02, TZ, 3 + 0.49 * k, col[0], col[1], col[2], 0.5 + 1.6 * out3(e / 0.7) * (sc.first ? 1 : 0.7));
      if (sc.first) for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + n, r = 0.55 + 1.3 * out3(e / 0.7); q(TX[n] + Math.cos(a) * r, TOP + 0.35 + 0.6 * e - 1.2 * e * e, TZ + Math.sin(a) * r * 0.6, 2, k, k * 0.95, k * 0.7, 0.16 * k + 0.04); }
    });
    // 宝さがしマス の 光
    const tk = CELLS[TAKARA], pul = 0.6 + 0.4 * Math.sin(Math.min(t, sc.end) * 4.2);
    if (!sc.first || t > 1.1) q(tk.x, CH * 0.12 * 2 + 0.16, tk.z, 2, pul, pul * 0.85, pul * 0.4, 0.34);
    // 紙ふぶき
    const e = t - sc.burst;
    if (e > 0 && e < 1.8) for (let i = 0; i < 64; i++) {
      const a = rnd(i) * PI * 2, v = 2.2 + 3.2 * rnd(i + 11), up = 2.4 + 3.4 * rnd(i + 23), dr = (1 - Math.exp(-e * 2.2)) / 2.2;
      const x = BP[0] + Math.cos(a) * v * dr * 1.15, y = BP[1] + up * dr - 2.6 * e * e, z = BP[2] + 0.4 + Math.sin(a) * v * dr * 0.5;
      if (y < -1) continue; const col = PAL[i % 5], sp = e * (6 + 8 * rnd(i + 5)) + i;
      q(x + Math.sin(e * 5 + i) * 0.1, y, z, i % 7 ? 1 : 2, col[0], col[1], col[2], i % 7 ? 0.075 : 0.2, 0.55 + 0.45 * Math.cos(sp), sp * 0.7);
    }
    // 札の まわりの きらきら(止まっても のこる)
    const tt = Math.min(t, sc.end);
    if (!sc.first || t > sc.badge + 0.3) for (let i = 0; i < 7; i++) { const k = Math.pow(Math.max(0, Math.sin(tt * 2.6 + i * 1.9)), 3) * 0.9 + 0.1; q(BP[0] + (rnd(i + 3) - 0.5) * 4.4, BP[1] + (rnd(i + 8) - 0.5) * 1.5, BP[2] + 0.3, 2, k, k * 0.9, k * 0.55, 0.12 + 0.12 * rnd(i)); }
    // ねこ(いちばん最後。札より手前)
    if (C) { q(C.p[0], C.p[1] + 0.012, C.p[2], 4, 0.6, 0, 0, 0.5); q(C.p[0], C.p[1] + 0.56 * C.sy, C.p[2] + 0.02, 0, 1, 1, 1, 0.62 * C.sy, 1 / Math.max(0.7, C.sy * C.sy), C.rot); }
    return new Float32Array(o);
  }

  function setBox(o, mesh, m, cols, digs, ink, glow = 0, tex = 0, grid = 4) {
    gl.uniformMatrix4fv(o.u.uM, false, m); gl.uniform3fv(o.u.uHalf, HALF[mesh]);
    gl.uniform3fv(o.u.uCol, new Float32Array(cols.flat())); gl.uniform1fv(o.u.uDig, new Float32Array(digs)); gl.uniform3fv(o.u.uInk, ink); gl.uniform1f(o.u.uGlow, glow);
    gl.uniform1f(o.u.uGrid, grid); gl.bindTexture(gl.TEXTURE_2D, TEX[tex]);
    tsukau(o, M[mesh].b, 7, [["aP", 3, 0], ["aN", 3, 3], ["aF", 1, 6]]); gl.drawArrays(gl.TRIANGLES, 0, M[mesh].n);
  }
  const six = (c) => [c, c, c, c, c, c];

  function draw(t) {
    if (!W || gl.isContextLost()) return;
    const asp = W / H, cam = sc.first ? back(range(t, 0.3, 1.45)) : 1;
    let kick = 0, flash = 0;
    sc.land.forEach((L) => { const e = t - L; if (e >= 0 && e < 0.5) { const p = sc.first ? 1 : 0.4; kick += p * Math.sin(e * 44) * Math.exp(-e * 10); flash = Math.max(flash, p * 0.5 * Math.exp(-e * 9)); } });
    { const e = t - sc.badge - 0.2; if (e > 0 && e < 0.5) flash = Math.max(flash, 0.5 * Math.exp(-e * 7)); }
    const pitch = lerp(1.52, 0.64, cam) + tilt.y * 0.1, yaw = tilt.x * 0.3, D = 10;
    const tg = [0, lerp(0, 1.5, cam), lerp(-0.42, 0.3, cam)], hx = lerp(2.9, 2.72, cam), hy = lerp(2.9, 2.5, cam);
    const g = D / Math.max(hy, hx / asp), n0 = 2, fa = 30;
    const Pm = new Float32Array([g / asp, 0, 0, 0, 0, g, 0, 0, 0, 0, (fa + n0) / (n0 - fa), -1, 0, 0, (2 * fa * n0) / (n0 - fa), 0]);
    const V = chain(move(kick * 0.05, kick * 0.06, -D), rotX(pitch), rotY(yaw), move(-tg[0], -tg[1], -tg[2]));
    const VP = mul(Pm, V), eye = [0, 1, 2].map((i) => -(V[i * 4] * V[12] + V[i * 4 + 1] * V[13] + V[i * 4 + 2] * V[14]));

    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    let o = P.bg; tsukau(o, quad, 2, [["aP", 2, 0]]);
    gl.uniform4f(o.u.uBox, bx.x * dpr, H - (bx.y + bx.h) * dpr, bx.w * dpr, bx.h * dpr); gl.uniform1f(o.u.uR, bx.r * dpr); gl.uniform1f(o.u.uK, bx.h * dpr);
    gl.uniform2f(o.u.uTilt, yaw * 3, -pitch + 0.64); gl.uniform1f(o.u.uFlash, flash);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    o = P.box; gl.useProgram(o.p); gl.uniformMatrix4fv(o.u.uP, false, VP); gl.uniform3fv(o.u.uEye, eye); gl.uniform1f(o.u.uFlash, flash * 0.4); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(o.u.uT, 0);
    const none = [-1, -1, -1, -1, -1, -1];
    setBox(o, "ban", move(0, -0.13, 0), six(AI), none, SHIRO);
    const pul = 0.5 + 0.5 * Math.sin(Math.min(t, sc.end) * 4.2);
    CELLS.forEach((c, i) => {
      const s = cell(c, i, t), base = c.blk ? [0.95, 0.94, 1] : SHIRO;
      if (!c.d) { const tk = i === TAKARA && (!sc.first || t > 1.1); return setBox(o, "cell", s.m, six(tk ? [1, 0.93, 0.62] : base), none, JI, tk ? 0.12 * pul : 0); }
      const col = mix3(base, PAL[(c.d - 1) % 5], s.k), dg = c.d + 3;
      setBox(o, "cell", s.m, six(col), [dg, s.sy > 0.6 ? dg : -1, -1, -1, -1, -1], mix3(JI, SHIRO, s.k));
    });
    TX.forEach((_, n) => { const T = tile(n, t); if (T) setBox(o, "tile", T.m, six(TCOL[n]), [-1, n, -1, -1, -1, -1], SHIRO); });
    DICE.forEach((d, i) => { const m = dice(d, i, t); if (m) setBox(o, "tile", m, [BUDOU, PINK, KI, MINT, MIZU, MINT], [8, 4, 6, 7, 9, 5], SHIRO); });
    const bm = badge(t); if (bm) setBox(o, "badge", bm, [SHIRO, PINK, PINK, PINK, PINK, PINK], [-1, 0, -1, -1, -1, -1], SHIRO, 0, 1, 1);

    const sd = sprites(t, cat(t));
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    o = P.sp; tsukau(o, spB, 12, [["aP", 4, 0], ["aC", 4, 4], ["aU", 4, 8]]); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.DYNAMIC_DRAW);
    gl.uniformMatrix4fv(o.u.uP, false, Pm); gl.uniformMatrix4fv(o.u.uV, false, V); gl.bindTexture(gl.TEXTURE_2D, TEX[2]); gl.uniform1i(o.u.uCat, 0);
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
    if (now >= sc.end) { now = sc.end; ended = true; }
    draw(now);
    if (!ended || !still) raf = requestAnimationFrame(frame); else slow.prev = 0;
  }
  const kick = () => { if (!raf && alive && shown && started) { if (ended) t0 = 0; slow.prev = 0; raf = requestAnimationFrame(frame); } };

  return {
    /** はじめる */
    start() { if (started || !size()) return; started = true; kick(); },
    /** 動かさずに 最後の絵だけ(動きを減らす設定の人) */
    still() { if (!size()) return; started = true; ended = true; now = sc.end; draw(now); },
    /** もう一度 はねる */
    again() { if (!started || !ended) return false; sc = script(false); now = 0; ended = false; t0 = 0; kick(); return true; },
    /** かたむき(-1〜1) */
    tilt(x, y) { tilt.tx = clamp(x, -1, 1); tilt.ty = clamp(y, -1, 1); kick(); },
    /** 画面の外に出たら 止める */
    show(v) { if (shown === v) return; shown = v; if (!v) { cancelAnimationFrame(raf); raf = 0; t0 = 0; slow.prev = 0; } else kick(); },
    resize() { if (started && size() && !raf) draw(now); },
    /** 確かめ用: 決まった時刻の絵(again = もう一度の筋書き) */
    at(t, again = false) { if (!size()) return; started = true; shown = false; sc = script(!again); now = t; draw(t); },
    get end() { return sc.end; },
    get busy() { return !!raf; },
    dispose() { alive = false; cancelAnimationFrame(raf); const l = gl.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); },
  };
}
