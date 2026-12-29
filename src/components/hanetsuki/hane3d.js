// お正月の対戦はねつきの 立体の舞台(2026-12-30 ノブさん「今回は 3D を駆使して、かっこいい形で。あまり重くならない程度で」)
//   黒漆と朱漆の羽子板2枚が 飛びこんできて 羽根を打ち合い、最後は 初日の出の富士山の前で止まる。さわると また打ち合う。
//   ・外の部品なし(WebGL1 だけ。古い iPhone でも動く)。絵の読みこみも なし(羽子板の絵は ここで描く)
//   ・動くのは 見えたとき・さわったとき・スクロールしたとき だけ。止まったら 何も計算しない
//   ・朝日の放射の線は使わない(旭日旗に見えるため)
//   ・WebGL が使えない端末では null を返す → 呼ぶ側が 1枚の絵を出す
import { HARU, SHIN } from "./ji";

const PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const out3 = (t) => 1 - Math.pow(1 - t, 3);
const back = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- 行列(たてに4つずつ)
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };

// ---------------------------------------------------------------- 羽子板の形。持つ所のまん中が原点、板は上へ
const BX = 0.86, BY0 = -0.5, BY1 = 3.42; // 絵を貼る四角
function outline() {
  const p = [];
  const cv = (x0, y0, x1, y1, x2, y2, x3, y3, n) => { for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; p.push([u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]); } };
  p.push([0.0, -0.46]);
  cv(0, -0.46, 0.13, -0.46, 0.175, -0.42, 0.175, -0.3, 6); // 持つ所の おしり
  p.push([0.15, 0.25], [0.15, 0.78]);
  cv(0.15, 0.78, 0.16, 1.04, 0.43, 1.0, 0.485, 1.2, 9); // 肩
  p.push([0.6, 1.98], [0.735, 2.9]);
  cv(0.735, 2.9, 0.79, 3.24, 0.72, 3.32, 0.5, 3.335, 9); // 上の角
  cv(0.5, 3.335, 0.3, 3.36, 0.12, 3.365, 0, 3.365, 4);
  return p;
}
function boardMesh() {
  const R = outline(), n = R.length, o = [], H = 0.085, B = 0.05;
  const N = R.map((_, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(n - 1, i + 1)]; let x = b[1] - a[1], y = -(b[0] - a[0]); const l = Math.hypot(x, y) || 1; x /= l; y /= l; if (i === 0) { x = 0; y = -1; } if (i === n - 1) { x = 0; y = 1; } return [x, y]; });
  // どの点も 右(s=1)と 左(s=-1)で鏡うつし。part: 0 表 / 1 ふち / 2 横 / 3 うら
  const put = (x, y, z, nx, ny, nz, part) => o.push(x, y, z, nx, ny, nz, part);
  const ring = (i, s, k) => { // k: 0 横の表がわ 1 ふちの とちゅう 2 表のはし。inset と 高さ
    const a = k * PI / 4, ins = B * (1 - Math.cos(a)), up = B * Math.sin(a);
    return [s * (R[i][0] - N[i][0] * ins), R[i][1] - N[i][1] * ins, H - B + up, s * N[i][0] * Math.cos(a), N[i][1] * Math.cos(a), Math.sin(a)];
  };
  for (const zs of [1, -1]) {
    for (let i = 0; i < n - 1; i++) {
      const a = ring(i, 1, 2), b = ring(i + 1, 1, 2), c = ring(i + 1, -1, 2), d = ring(i, -1, 2), part = zs > 0 ? 0 : 3;
      for (const v of [a, b, c, a, c, d]) put(v[0], v[1], v[2] * zs, 0, 0, zs, part);
      for (const s of [1, -1]) for (let k = 0; k < 2; k++) {
        const A = ring(i, s, k), Bb = ring(i + 1, s, k), C = ring(i + 1, s, k + 1), D = ring(i, s, k + 1);
        for (const v of [A, Bb, C, A, C, D]) put(v[0], v[1], v[2] * zs, v[3], v[4], v[5] * zs, 1);
      }
    }
  }
  for (let i = 0; i < n - 1; i++) for (const s of [1, -1]) {
    const A = ring(i, s, 0), Bb = ring(i + 1, s, 0), z = H - B;
    for (const [v, q] of [[A, z], [Bb, z], [Bb, -z], [A, z], [Bb, -z], [A, -z]]) put(v[0], v[1], q, v[3], v[4], 0, 2);
  }
  return new Float32Array(o);
}

// ---------------------------------------------------------------- 羽子板の絵。色の絵と「金・高さ」の絵を 同じ手順で2枚描く
function paint(which) {
  const W = 512, HH = 1024, cvs = [0, 1].map(() => { const c = document.createElement("canvas"); c.width = W; c.height = HH; return c; });
  cvs.forEach((cv, mode) => {
    const g = cv.getContext("2d"); if (!g) return;
    const kuro = which === 0;
    // ink(色, 金 0〜1, 高さ 0〜1): 2枚のどちらに描いているかで 絵の具をかえる
    const ink = (col, kin, h) => (mode === 0 ? col : `rgb(${Math.round(kin * 255)},${Math.round(h * 255)},0)`);
    const KIN = "#ffcf6a";
    g.fillStyle = ink(kuro ? "#0c0a0e" : "#b3121c", 0, 0.3); g.fillRect(0, 0, W, HH);
    g.setTransform(W / (2 * BX), 0, 0, -HH / (BY1 - BY0), W / 2, (HH * BY1) / (BY1 - BY0)); // 羽子板の座標(上がプラス)で描く
    const disc = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, PI * 2); };
    if (mode === 0) { // うっすら 色の深み
      const q = g.createLinearGradient(0, 1, 0, 3.4); q.addColorStop(0, kuro ? "#1c0a10" : "#7d0712"); q.addColorStop(0.55, kuro ? "#0a090d" : "#c0141f"); q.addColorStop(1, kuro ? "#141222" : "#a80f1a"); g.fillStyle = q; g.fillRect(-1, 0.7, 2, 3);
    }
    // 地の柄: 黒は 麻の葉、朱は 青海波(金の細い線)。下から上へ うすくなる
    g.lineCap = "round"; g.lineJoin = "round";
    const line = (a, w, h) => { g.globalAlpha = a; g.strokeStyle = ink(KIN, 1, h); g.lineWidth = w; };
    if (kuro) {
      const s = 0.3, h = s * 0.866;
      for (let j = 0; j < 10; j++) for (let i = -5; i < 5; i++) {
        const y0 = 0.95 + j * h, x0 = i * s + (j % 2) * s * 0.5, a = 0.95 * (1 - range(y0, 1.3, 3.1)) + 0.1;
        for (const T of [[[x0, y0], [x0 + s, y0], [x0 + s / 2, y0 + h]], [[x0 + s, y0], [x0 + s * 1.5, y0 + h], [x0 + s / 2, y0 + h]]]) {
          const mx = (T[0][0] + T[1][0] + T[2][0]) / 3, my = (T[0][1] + T[1][1] + T[2][1]) / 3;
          line(a, 0.008, 0.42); g.beginPath(); g.moveTo(...T[0]); g.lineTo(...T[1]); g.lineTo(...T[2]); g.closePath(); for (const v of T) { g.moveTo(mx, my); g.lineTo(...v); } g.stroke();
        }
      }
    } else {
      const r = 0.17;
      for (let j = 14; j >= 0; j--) for (let i = -6; i <= 6; i++) {
        const y = 0.85 + j * r * 0.5, x = i * r * 2 + (j % 2) * r, a = 0.95 * (1 - range(y, 1.2, 2.1));
        if (a <= 0) continue;
        g.globalAlpha = 1; g.fillStyle = ink("#9c0c17", 0, 0.3); if (a > 0.6) { disc(x, y, r); g.fill(); }
        for (const k of [0.96, 0.66, 0.36]) { line(a, 0.009, 0.42); g.beginPath(); g.arc(x, y, r * k, 0, PI); g.stroke(); }
      }
    }
    g.globalAlpha = 1;
    // 金の粉(梨地)
    for (let i = 0; i < 420; i++) { const y = lerp(0.95, 3.4, Math.pow(rnd(i), 1.5)), x = (rnd(i + 900) - 0.5) * 1.7; g.globalAlpha = 0.25 + 0.7 * rnd(i + 70); g.fillStyle = ink(KIN, 1, 0.4); const s = 0.004 + 0.008 * rnd(i + 5); g.fillRect(x, y, s, s); }
    g.globalAlpha = 1;
    // すやり霞(金の雲): 丸いはしの帯を重ねる
    const kumo = (bars) => { for (const [lw, h] of [[0.03, 0.42], [0.012, 0.58], [0, 0.66]]) for (const [x0, x1, y, r] of bars) { g.strokeStyle = ink(KIN, 1, h); g.lineWidth = r * 2 + lw; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } };
    if (kuro) { kumo([[-0.9, -0.28, 1.42, 0.05], [-0.9, -0.08, 1.53, 0.05], [-0.9, -0.36, 1.64, 0.05]]); kumo([[0.34, 0.9, 3.0, 0.05], [0.14, 0.9, 3.11, 0.05], [0.42, 0.9, 3.22, 0.05]]); }
    else { kumo([[0.2, 0.9, 1.45, 0.05], [0.02, 0.9, 1.56, 0.05], [0.34, 0.9, 1.67, 0.05]]); }
    // まん中の丸と 字
    const cy = 2.3, R0 = 0.565;
    for (const [w, h] of [[0.055, 0.45], [0.04, 0.6], [0.026, 0.72]]) { g.fillStyle = ink(KIN, 1, h); disc(0, cy, R0 + w); g.fill(); }
    g.fillStyle = ink(kuro ? "#c3121d" : "#0d0b10", 0, 0.5); disc(0, cy, R0); g.fill();
    if (mode === 0) { const q = g.createRadialGradient(-0.15, cy + 0.2, 0.05, 0, cy, R0); q.addColorStop(0, kuro ? "rgba(255,80,60,.55)" : "rgba(90,70,110,.5)"); q.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = q; g.fill(); }
    // 梅(朱の板だけ)
    const ume = (x, y, s, a0) => {
      for (const [w, h] of [[0.02, 0.5], [0, 0.66]]) { g.fillStyle = w ? ink(KIN, 1, h) : ink("#fff4ec", 0, h); for (let k = 0; k < 5; k++) { const a = a0 + (k / 5) * PI * 2; disc(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.5 + w); g.fill(); } }
      g.fillStyle = ink("#fff4ec", 0, 0.66); disc(x, y, s * 0.5); g.fill();
      g.strokeStyle = ink(KIN, 1, 0.8); g.fillStyle = g.strokeStyle; g.lineWidth = 0.009; for (let k = 0; k < 10; k++) { const a = a0 + (k / 10) * PI * 2, r = s * 0.52; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); disc(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.014); g.fill(); }
      disc(x, y, s * 0.13); g.fill();
    };
    if (!kuro) { ume(-0.47, 3.02, 0.2, 0.3); ume(-0.12, 3.17, 0.12, 0.9); ume(0.5, 2.98, 0.14, 0.1); ume(-0.36, 1.56, 0.15, 0.6); }
    // 字(金の盛り上げ)
    if (typeof Path2D !== "undefined") {
      const s = 1.0 / 1000; g.save(); g.translate(-0.5 * s * 1000 - 0.008, cy - 0.355); g.scale(s, -s);
      const P = new Path2D(kuro ? SHIN : HARU);
      if (mode === 0) { g.strokeStyle = "rgba(20,0,4,.55)"; g.lineWidth = 60; g.stroke(P); }
      for (const [lw, h] of [[34, 0.6], [25, 0.74], [16, 0.87], [7, 0.97]]) { g.strokeStyle = ink(KIN, 1, h); g.fillStyle = g.strokeStyle; g.lineWidth = lw; g.stroke(P); }
      g.fill(P); g.restore();
    }
    // 持つ所: ひもを ななめに巻く
    g.save(); g.beginPath(); g.rect(-0.3, -0.5, 0.6, 1.36); g.clip();
    g.fillStyle = ink(kuro ? "#8f0d18" : "#121015", 0, 0.3); g.fillRect(-0.3, -0.5, 0.6, 1.4);
    for (let y = -0.8; y < 1.1; y += 0.125) for (const [w, h, c, k] of [[0.075, 0.45, kuro ? "#c9202b" : "#2a2530", 0], [0.045, 0.62, kuro ? "#d92d36" : "#38323f", 0], [0.012, 0.75, KIN, 1]]) { g.strokeStyle = ink(c, k, h); g.lineWidth = w; g.beginPath(); g.moveTo(-0.25, y); g.lineTo(0.25, y + 0.16); g.stroke(); }
    g.restore();
    for (const y of [0.86, -0.4]) for (const [w, h] of [[0.09, 0.5], [0.06, 0.7]]) { g.strokeStyle = ink(KIN, 1, h); g.lineWidth = w; g.beginPath(); g.moveTo(-0.3, y); g.lineTo(0.3, y); g.stroke(); }
  });
  return cvs;
}

// ---------------------------------------------------------------- 羽根の形。玉が原点、羽は +y へ
function haneMesh() {
  const o = [];
  const put = (p, n, c, m) => o.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], m);
  const ball = (cy, r, c, m, y0 = -1, y1 = 1) => {
    const U = 18, V = 12, at = (i, j) => { const a = (i / U) * PI * 2, b = lerp(Math.asin(y0), Math.asin(y1), j / V); return [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]; };
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) for (const [a, b] of [[i, j], [i + 1, j + 1], [i + 1, j], [i, j], [i, j + 1], [i + 1, j + 1]]) { const n = at(a, b); put([n[0] * r, cy + n[1] * r, n[2] * r], n, c, m); }
  };
  ball(0, 0.17, [0.02, 0.018, 0.02], 0);
  ball(0.05, 0.176, [1, 0.66, 0.24], 1, 0.45, 0.8);
  const COL = [[0.78, 0.02, 0.04], [1, 0.96, 0.9], [0.92, 0.42, 0.03], [0.78, 0.02, 0.04], [1, 0.96, 0.9]];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * PI * 2 + 0.3, ca = Math.cos(a), sa = Math.sin(a), L = 0.86, NN = 10, MM = 4, col = COL[k];
    const at = (u, v) => { // u 根もと→先 / v -1〜1 はば
      const w = 0.175 * Math.pow(Math.sin(PI * Math.min(1, u * 0.86 + 0.09)), 0.75) * (u > 0.97 ? 0.55 : 1), out = 0.05 + 0.40 * Math.pow(u, 1.5), y = 0.12 + L * u - 0.10 * u * u * u, cup = 0.10 * v * v * w * 4;
      const r = out - cup; return [ca * r - sa * v * w, y, sa * r + ca * v * w];
    };
    for (let i = 0; i < NN; i++) for (let j = 0; j < MM; j++) {
      const q = (ii, jj) => { const u = ii / NN, v = (jj / MM) * 2 - 1, p = at(u, v), e = 0.02, pu = at(Math.min(1, u + e), v), pv = at(u, v + e), dx = pu.map((x, z) => x - p[z]), dy = pv.map((x, z) => x - p[z]); let n = [dx[1] * dy[2] - dx[2] * dy[1], dx[2] * dy[0] - dx[0] * dy[2], dx[0] * dy[1] - dx[1] * dy[0]]; const l = Math.hypot(...n) || 1; n = n.map((x) => x / l); const tip = smooth(range(u, 0.74, 0.8)); const c = col.map((x, z) => lerp(x, [0.06, 0.05, 0.08][z], k % 2 ? tip : 0) * (Math.abs(v) < 0.1 ? 0.8 : 1)); return [p, n, c]; };
      for (const [ii, jj] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { const [p, n, c] = q(ii, jj); put(p, n, c, 2); }
    }
  }
  return new Float32Array(o);
}

// ---------------------------------------------------------------- 絵の具(シェーダー)
const PRE = "precision highp float;\n";
const ENV = `
float bx(vec3 r, vec3 d, vec3 u, vec3 v, float a, float b, float s){ float t = dot(r, d); if (t < 0.02) return 0.0; vec2 q = abs(vec2(dot(r, u), dot(r, v)) / t); return (1.0 - smoothstep(a - s, a + s, q.x)) * (1.0 - smoothstep(b - s, b + s, q.y)); }
uniform float uFlash;
vec3 room(vec3 r, float s){
  vec3 c = mix(vec3(0.10, 0.025, 0.03), vec3(0.36, 0.30, 0.34), smoothstep(-0.5, 0.9, r.y));
  c += vec3(1.0, 0.55, 0.20) * exp(-pow((r.y + 0.05) * 3.6, 2.0)) * 0.7;
  c += vec3(1.0, 0.95, 0.86) * 3.2 * bx(r, normalize(vec3(-0.35, 0.70, 0.62)), normalize(vec3(1.0, 0.5, 0.0)), normalize(vec3(-0.31, 0.62, -0.72)), 0.75, 0.20, 0.05 + s);
  c += vec3(1.0, 0.82, 0.55) * 3.0 * bx(r, normalize(vec3(0.62, 0.10, 0.78)), normalize(vec3(0.78, 0.0, -0.62)), vec3(0.0, 1.0, 0.0), 0.10, 0.9, 0.04 + s);
  c += vec3(1.0, 0.45, 0.28) * 2.0 * bx(r, normalize(vec3(-0.90, 0.0, 0.42)), normalize(vec3(0.42, 0.0, 0.90)), vec3(0.0, 1.0, 0.0), 0.16, 1.2, 0.05 + s);
  return c * (1.0 + uFlash); }
const vec3 KIN = vec3(1.0, 0.64, 0.22);
vec3 kin(vec3 N, vec3 V){ vec3 R = reflect(-V, N); float f = pow(1.0 - max(dot(N, V), 0.0), 5.0); return room(R, 0.10) * mix(KIN, vec3(1.0), f) + KIN * (0.10 + 0.26 * max(dot(N, normalize(vec3(-0.35, 0.72, 0.60))), 0.0)); }
vec3 urushi(vec3 N, vec3 V, vec3 b){ vec3 R = reflect(-V, N); float f = pow(1.0 - max(dot(N, V), 0.0), 5.0); return b * (0.42 + 0.75 * max(dot(N, normalize(vec3(-0.35, 0.72, 0.60))), 0.0)) + room(R, 0.02) * (0.034 + 0.6 * f); }
vec3 tone(vec3 c){ c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }
`;
const BOARD_VS = PRE + `attribute vec3 aP; attribute vec3 aN; attribute float aK; uniform mat4 uM; uniform mat4 uP; varying vec3 vN; varying vec3 vP; varying vec2 vU; varying float vK;
void main(){ vec4 p = uM * vec4(aP, 1.0); vP = p.xyz; vN = mat3(uM[0].xyz, uM[1].xyz, uM[2].xyz) * aN; vK = aK; vU = vec2(aP.x / ${(2 * BX).toFixed(3)} + 0.5, (${BY1.toFixed(3)} - aP.y) / ${(BY1 - BY0).toFixed(3)}); gl_Position = uP * p; }`;
const BOARD_FS = PRE + ENV + `varying vec3 vN; varying vec3 vP; varying vec2 vU; varying float vK; uniform sampler2D uC; uniform sampler2D uH; uniform mat4 uM; uniform vec3 uEye; uniform vec3 uYoko;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP), c;
  if (vK < 0.5) {
    vec2 e = vec2(1.0 / 512.0, 1.0 / 1024.0); vec4 m = texture2D(uH, vU);
    float hx = texture2D(uH, vU + vec2(e.x, 0.0)).g - texture2D(uH, vU - vec2(e.x, 0.0)).g, hy = texture2D(uH, vU - vec2(0.0, e.y)).g - texture2D(uH, vU + vec2(0.0, e.y)).g;
    vec3 n = normalize(N - (uM[0].xyz * hx + uM[1].xyz * hy) * 3.4);
    vec3 b = texture2D(uC, vU).rgb; b *= b;
    c = mix(urushi(n, V, b), kin(n, V), smoothstep(0.15, 0.85, m.r));
  } else if (vK < 1.5) c = kin(N, V);
  else if (vK < 2.5) c = urushi(N, V, uYoko);
  else c = urushi(N, V, vec3(0.02, 0.014, 0.02));
  gl_FragColor = vec4(tone(c), 1.0);
}`;
const HANE_VS = PRE + `attribute vec3 aP; attribute vec3 aN; attribute vec3 aC; attribute float aK; uniform mat4 uM; uniform mat4 uP; varying vec3 vN; varying vec3 vP; varying vec3 vC; varying float vK;
void main(){ vec4 p = uM * vec4(aP, 1.0); vP = p.xyz; vN = mat3(uM[0].xyz, uM[1].xyz, uM[2].xyz) * aN; vC = aC; vK = aK; gl_Position = uP * p; }`;
const HANE_FS = PRE + ENV + `varying vec3 vN; varying vec3 vP; varying vec3 vC; varying float vK; uniform vec3 uEye;
void main(){ vec3 N = normalize(vN), V = normalize(uEye - vP), c; if (dot(N, V) < 0.0) N = -N;
  if (vK < 0.5) c = urushi(N, V, vC) + room(reflect(-V, N), 0.0) * 0.06; else if (vK < 1.5) c = kin(N, V);
  else { float l = dot(N, normalize(vec3(-0.35, 0.72, 0.60))); c = vC * (0.42 + 0.62 * max(l, 0.0) + 0.22 * max(-l, 0.0)) + vec3(1.0, 0.7, 0.4) * pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.16; }
  gl_FragColor = vec4(tone(c), 1.0); }`;
// うしろの景色: 夜明けの空・初日の出・富士山・金の雲。カードの四角の中だけに描く(羽子板は 四角から はみ出す)
const BG_VS = PRE + "attribute vec2 aP; void main(){ gl_Position = vec4(aP, 0.0, 1.0); }";
const BG_FS = PRE + `uniform vec4 uBox; uniform float uR; uniform vec2 uTilt; uniform float uAsa; uniform float uFlash; uniform float uK;
float h1(float n){ return fract(sin(n * 91.7) * 43758.5453); }
float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
float bar(vec2 p, float a, float b, float r){ p.x -= clamp(p.x, a, b); return length(p) - r; }
vec4 kumo(vec2 p, float s){ // すやり霞: 帯3本。色と こさ
  float r = 0.034, d = bar(p, -s, 0.10, r); d = min(d, bar(p - vec2(0.0, 0.068), -s, 0.26, r)); d = min(d, bar(p - vec2(0.0, 0.136), -s, 0.02, r)); d = min(d, bar(p + vec2(0.0, 0.068), -s, -0.08, r));
  float px = 1.5 / uK, a = 1.0 - smoothstep(-px, px, d); float fuchi = 1.0 - smoothstep(0.004, 0.004 + px * 1.5, abs(d + 0.010));
  float y = fract(p.y / 0.068 + 0.5); vec3 c = mix(vec3(0.52, 0.27, 0.07), vec3(0.98, 0.76, 0.36), smoothstep(0.0, 1.0, y)); c = mix(c, vec3(1.0, 0.92, 0.66), fuchi * 0.8); return vec4(c, a); }
void main(){
  vec2 q = gl_FragCoord.xy - uBox.xy; vec2 hf = uBox.zw * 0.5, w = abs(q - hf) - hf + uR; float edge = length(max(w, 0.0)) + min(max(w.x, w.y), 0.0) - uR;
  float mask = 1.0 - smoothstep(-0.7, 0.7, edge); if (q.y < uR) mask = step(abs(q.x - hf.x), hf.x);
  if (mask <= 0.0) { gl_FragColor = vec4(0.0); return; }
  vec2 p = (gl_FragCoord.xy - vec2(uBox.x + hf.x, uBox.y)) / uK; float top = uBox.w / uK; // 1 = 舞台の基準の長さ。下が 0
  float asa = uAsa; vec2 s = p + uTilt * 0.03;
  float y = p.y / top;
  vec3 yoru = mix(vec3(0.10, 0.03, 0.07), vec3(0.012, 0.012, 0.045), smoothstep(0.25, 1.0, y));
  vec3 ake = mix(vec3(0.98, 0.42, 0.13), vec3(0.50, 0.055, 0.085), smoothstep(0.26, 0.62, y)); ake = mix(ake, vec3(0.085, 0.022, 0.075), smoothstep(0.52, 1.0, y));
  vec3 c = mix(yoru, ake, asa);
  vec2 sun = vec2(0.0, mix(0.38, 0.735, asa)); float ds = length(s - sun);
  c += vec3(1.0, 0.50, 0.16) * exp(-ds * 5.0) * 0.75 * asa * (1.0 + uFlash * 0.6);
  c = mix(c, mix(vec3(1.0, 0.95, 0.78), vec3(1.0, 0.70, 0.30), smoothstep(0.0, 0.165, ds)), (1.0 - smoothstep(0.162, 0.162 + 2.0 / uK, ds)) * smoothstep(0.05, 0.4, asa));
  // 富士山
  vec2 m = p + uTilt * 0.055; float ax = abs(m.x), kata = 0.640 - 0.62 * (1.0 - exp(-max(ax - 0.040, 0.0) * 2.7)) + (n1(m.x * 60.0) - 0.5) * 0.008 * smoothstep(0.05, 0.3, ax) + (ax < 0.044 ? (n1(m.x * 70.0 + 9.0) - 0.5) * 0.014 : 0.0);
  float dm = kata - m.y, am = smoothstep(0.0, 2.0 / uK, dm);
  float suji = n1(m.x / (0.10 + dm * 0.9) * 7.0 + 3.0), suji2 = n1(m.x / (0.08 + dm) * 19.0);
  float yuki = smoothstep(0.012, -0.012, dm - 0.105 - 0.15 * suji * suji - 0.03 * suji2);
  float kage = smoothstep(-0.10, 0.12, m.x / (0.10 + dm) * 0.35 + (suji - 0.5) * 0.5);
  vec3 yama = mix(vec3(0.17, 0.05, 0.13), vec3(0.055, 0.02, 0.07), kage), sn = mix(vec3(1.0, 0.86, 0.80), vec3(0.62, 0.42, 0.56), kage);
  yama = mix(yama, sn, yuki); yama = mix(yama * 0.35, yama, 0.25 + 0.75 * asa); yama = mix(yama, vec3(0.62, 0.17, 0.12), smoothstep(0.12, 0.46, dm) * 0.55 * asa);
  yama += vec3(1.0, 0.62, 0.25) * exp(-dm * 90.0) * 0.8 * asa;
  c = mix(c, yama, am);
  // 金の雲(3つの奥ゆき)。羽子板の うしろを 横切る
  float hw = hf.x / uK; vec4 k;
  k = kumo(vec2(-(p.x - hw * 0.62) + uTilt.x * -0.07, p.y - 0.33 + uTilt.y * 0.07), 2.0); c = mix(c, k.rgb * (0.20 + 0.55 * asa), k.a * 0.92);
  k = kumo(vec2((p.x + hw * 0.55) + uTilt.x * 0.10, p.y - 0.17 + uTilt.y * 0.10), 2.0); c = mix(c, k.rgb * (0.22 + 0.68 * asa), k.a);
  k = kumo(vec2(-(p.x - hw * 0.80) + uTilt.x * -0.05, p.y - top * 0.90 + uTilt.y * 0.05), 2.0); c = mix(c, k.rgb * (0.12 + 0.38 * asa), k.a * 0.85);
  // 下は カードの地の色へ とける
  c = mix(vec3(0.071, 0.039, 0.047), c, smoothstep(0.0, 0.24, p.y));
  c += vec3(1.0, 0.75, 0.4) * uFlash * 0.10;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0) * mask, mask);
}`;
// 金の火花・光の輪・尾。1枚の四角ずつ
const SP_VS = PRE + "attribute vec4 aP; attribute vec4 aC; attribute vec2 aU; uniform mat4 uP; uniform mat4 uV; varying vec4 vC; varying vec2 vU; varying float vT; void main(){ vec4 p = uV * vec4(aP.xyz, 1.0); p.xy += aU * aC.w; vC = vec4(aC.rgb, 1.0); vU = aU; vT = aP.w; gl_Position = uP * p; }";
const SP_FS = PRE + `varying vec4 vC; varying vec2 vU; varying float vT;
void main(){ float r = length(vU), a; if (vT < 0.5) a = exp(-r * r * 5.0) * 0.6 + smoothstep(0.42, 0.2, r); else if (vT < 1.5) a = smoothstep(0.78, 0.9, r) * smoothstep(1.0, 0.93, r); else if (vT < 2.5) { vec2 q = abs(vU); a = max(0.0, 1.0 - q.x * 14.0 * (0.2 + q.y)) * (1.0 - q.y) + max(0.0, 1.0 - q.y * 14.0 * (0.2 + q.x)) * (1.0 - q.x) + exp(-r * r * 9.0); } else a = exp(-r * r * 4.0) * (1.0 - smoothstep(0.7, 1.0, r));
  gl_FragColor = vec4(vC.rgb * a, 0.0); }`;

// ---------------------------------------------------------------- 打ち合いの筋書き
const POSE = { x: 0.34, y: -1.45, z: 0, rz: 0.285, ry: 0.30 };
const AT = [[-0.42, 1.08, 0.25], [0.42, 1.08, 0.25]]; // 打つ所(左・右)
const REST = [0, 0.92, 0.95]; // 羽根が 最後に浮かぶ所
function script(first) { // 羽根の道(区切り)と 打つ時刻
  const S = [], H = [];
  let t = first ? 1.25 : 0, side = 0, from = first ? [0.7, 4.4, 1.2] : REST;
  const add = (len, to, h, z) => { S.push({ a: t, b: t + len, from, to, h, z }); t += len; from = to; };
  if (first) add(0.5, AT[0], 0, 0.4); else { side = 1; add(0.34, AT[1], 0.25, 0); }
  const plan = first ? [[0.52, 0.75, 0.6], [0.5, 0.95, 0.9], [0.95, -0.95, 5.0], [0.42, 0.55, 0.5]] : [[0.5, 0.9, 0.7], [0.9, -0.95, 5.0], [0.42, 0.55, 0.5]];
  for (const [len, h, z] of plan) { H.push({ t, side, big: z > 3 }); side = 1 - side; add(len, AT[side], h, z); }
  H.push({ t, side, big: true });
  S.push({ a: t, b: t + 1.5, from, to: REST, h: 0.55, z: 0.4, last: true });
  return { S, H, end: t + 1.5 };
}
const along = (s, t) => {
  let k = clamp((t - s.a) / (s.b - s.a)); if (s.last) k = 1 - Math.pow(1 - k, 2.6); const q = 4 * k * (1 - k);
  return [lerp(s.from[0], s.to[0], k), lerp(s.from[1], s.to[1], k) + s.h * q, lerp(s.from[2], s.to[2], k) + s.z * q];
};

/** 舞台をつくる。canvas = 透明のキャンバス / box() = カードの四角(キャンバスの左上から・CSS px)と 角の丸み */
export function createHane(canvas, box) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: false });
  if (!gl) return null;
  const prog = (v, fr) => {
    const p = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, fr]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p); return p;
  };
  const P = { board: prog(BOARD_VS, BOARD_FS), hane: prog(HANE_VS, HANE_FS), bg: prog(BG_VS, BG_FS), sp: prog(SP_VS, SP_FS) };
  for (const k in P) {
    const p = P[k];
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const e = gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" "); if (!gl.isContextLost()) console.warn("hane3d:", k, e); return null; }
    const u = {}, at = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i); at[a.name] = gl.getAttribLocation(p, a.name); }
    P[k] = { p, u, at };
  }
  const buf = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const bm = boardMesh(), hm = haneMesh();
  const B = { board: buf(bm), hane: buf(hm), quad: buf(new Float32Array([-1, -1, 3, -1, -1, 3])), sp: gl.createBuffer() };
  const tex = (cv) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  };
  const T = [0, 1].map((w) => paint(w).map(tex));

  const tsukau = (o, b, stride, list) => {
    gl.useProgram(o.p); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
    for (const [name, size, off] of list) { const l = o.at[name]; if (l === undefined || l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); }
  };

  let first = true, sc = script(true), t0 = 0, now = 0, raf = 0, alive = true, dpr = 1, W = 0, H = 0, bx = null;
  let started = false, ended = false, shown = true;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const slow = { n: 0, sum: 0, prev: 0, cap: 2 };

  function size() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return false;
    dpr = Math.min(window.devicePixelRatio || 1, slow.cap, r.width > 700 ? 1.5 : 2);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
    W = w; H = h; bx = box(); return true;
  }

  const hits = (side, t) => { // 羽子板のふり: 引く → 打つ → もどる
    let k = 0;
    for (const h of sc.H) { if (h.side !== side) continue; const d = t - h.t; if (d < -0.34 || d > 0.55) continue; k += d < -0.10 ? -0.38 * smooth(range(d, -0.34, -0.10)) : d < 0.03 ? lerp(-0.38, 1, smooth(range(d, -0.10, 0.03))) : 1 - smooth(range(d, 0.03, 0.55)); if (h.big && d > -0.1) k *= 1.12; }
    return k;
  };
  function boardM(side, t) {
    const s = side ? 1 : -1, k = hits(side, t), a = first ? range(t, 0.12 + side * 0.16, 1.08 + side * 0.16) : 1, e = first ? back(a) : 1, far = 1 - out3(a);
    let M = move(s * (POSE.x + far * 3.6 - 0.10 * k), POSE.y - far * 1.6 + 0.10 * Math.max(0, k), POSE.z + far * 4.2 + 0.25 * Math.max(0, k));
    M = mul(M, rotZ(-s * (POSE.rz * e - 0.30 * k + far * 1.7)));
    return mul(mul(M, rotY(-s * (POSE.ry + 0.85 * k + far * 7.4))), rotX(-0.06 - 0.10 * k));
  }
  function hanePos(t) { const S = sc.S; if (t <= S[0].a) return S[0].from; for (const s of S) if (t < s.b) return along(s, t); return REST; }
  function haneM(t) {
    const p = hanePos(t), L = sc.S[sc.S.length - 1], e = 0.012;
    let d = null;
    if (t < sc.end) { const q = hanePos(t + e); d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; const l = Math.hypot(...d); d = l > 1e-5 ? d.map((v) => v / l) : null; }
    const goal = [-0.26, -0.93, 0.26], w = smooth(range(t, L.a + 0.25, L.b - 0.1)); // 最後は 玉を下に、少しかたむけて
    d = d ? d.map((v, i) => lerp(v, goal[i], w)) : goal;
    const l = Math.hypot(...d) || 1, Y = d.map((v) => -v / l);
    let X = [Y[1], -Y[0], 0]; const lx = Math.hypot(...X) || 1; X = lx > 1e-3 ? X.map((v) => v / lx) : [1, 0, 0];
    const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
    const M = new Float32Array([...X, 0, ...Y, 0, ...Z, 0, p[0], p[1], p[2], 1]), spin = 11 * (t - sc.end) * (1 - 0.0) * (t < sc.end ? Math.pow(range(sc.end - t, 0, 1.4), 0.6) : 0);
    return mul(M, rotY(spin + 0.35));
  }

  const spData = [];
  function sprites(t) {
    const o = spData; o.length = 0;
    const q = (x, y, z, ty, r, g, b, s) => { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) o.push(x, y, z, ty, r, g, b, s, u, v); };
    // ただよう金の粉(止まったら その場で止まる)
    const live = first ? range(t, 0.3, 1.5) : 1, tt = Math.min(t, sc.end) * 0.16 + (first ? 0 : 3);
    for (let i = 0; i < 30; i++) { const x = (rnd(i) - 0.5) * 4.6 + Math.sin(tt * 2 + i) * 0.12, y = ((rnd(i + 40) + tt * (0.12 + 0.2 * rnd(i + 9))) % 1) * 4.4 - 2.0, z = (rnd(i + 80) - 0.35) * 2.6, k = live * (0.25 + 0.75 * rnd(i + 3)); q(x, y, z, i % 5 ? 0 : 2, k, 0.70 * k, 0.30 * k, i % 5 ? 0.022 + 0.02 * rnd(i + 7) : 0.13); }
    // 羽根の尾
    if (t > sc.S[0].a && t < sc.end) { const f = 1 - range(t, sc.end - 1.1, sc.end - 0.3); for (let i = 1; i < 26; i++) { const u = t - i * 0.011; if (u < sc.S[0].a) break; const p = hanePos(u), k = f * Math.pow(1 - i / 26, 1.6) * 0.30; q(p[0], p[1], p[2], 3, k, 0.62 * k, 0.22 * k, 0.17 * (1 - i / 34)); } }
    // 打った所の 火花と 光の輪
    sc.H.forEach((h, n) => {
      const d = t - h.t; if (d < 0 || d > 1.1) return; const c = AT[h.side], pw = h.big ? 1.45 : 1;
      if (d < 0.42) { const e = out3(d / 0.42), k = (1 - d / 0.42) * 0.9; q(c[0], c[1], c[2] + 0.2, 1, k, 0.78 * k, 0.42 * k, (0.2 + 0.95 * e) * (h.big ? 1.2 : 1)); }
      if (d < 0.2) { const k = 1 - d / 0.2; q(c[0], c[1], c[2] + 0.3, 2, 1.2 * k, 1.0 * k, 0.7 * k, 0.95 * pw); }
      const m = h.big ? 34 : 18;
      for (let i = 0; i < m; i++) { const a = rnd(i + n * 50) * PI * 2, v = (0.9 + 2.6 * rnd(i + 7 + n * 31)) * pw, dr = 1 - Math.exp(-d * 3.2), life = 0.5 + 0.6 * rnd(i + n), k = Math.pow(clamp(1 - d / life), 1.4); if (!k) continue; q(c[0] + Math.cos(a) * v * dr * 0.62, c[1] + Math.sin(a) * v * dr * 0.62 - 1.5 * d * d, c[2] + (rnd(i + 90 + n) - 0.1) * v * dr * 0.9, i % 6 ? 0 : 2, k, (0.55 + 0.3 * rnd(i)) * k, 0.2 * k, (i % 6 ? 0.035 : 0.15) * (0.7 + 0.6 * rnd(i + 21))); }
    });
    return new Float32Array(o);
  }

  function draw(t) {
    if (!W || gl.isContextLost()) return;
    // カメラ: 羽子板2枚が 横幅にも高さにも おさまる遠さ
    const D = 9, asp = W / H, hy = Math.max(2.28, 2.16 / asp), n = 1.2, fa = 30, g = D / hy;
    const Pm = new Float32Array([g / asp, 0, 0, 0, 0, g, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0]);
    const sway = t < sc.end ? 1 - smooth(range(t, sc.end - 1.2, sc.end)) : 0;
    let kick = 0, flash = 0;
    for (const h of sc.H) { const d = t - h.t; if (d >= 0 && d < 0.5) { const p = h.big ? 1 : 0.5; kick += p * Math.sin(d * 46) * Math.exp(-d * 11); flash = Math.max(flash, p * Math.exp(-d * 9)); } }
    if (first) { const d = t - 1.05; if (d > 0 && d < 0.6) flash = Math.max(flash, 0.7 * Math.exp(-d * 6)); }
    const ry = tilt.x * 0.34 + Math.sin(t * 1.25) * 0.10 * sway, rx = tilt.y * 0.16 + kick * 0.010;
    const V = mul(move(0, -0.06 + kick * 0.03, -D), mul(rotX(rx), rotY(ry)));
    const VP = mul(Pm, V), VM = V;
    // 目の場所(世界の中)
    const eye = [0, 1, 2].map((i) => -(VM[i * 4] * VM[12] + VM[i * 4 + 1] * VM[13] + VM[i * 4 + 2] * VM[14]));

    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    let o = P.bg; tsukau(o, B.quad, 2, [["aP", 2, 0]]);
    gl.uniform4f(o.u.uBox, bx.x * dpr, H - (bx.y + bx.h) * dpr, bx.w * dpr, bx.h * dpr); gl.uniform1f(o.u.uR, bx.r * dpr);
    gl.uniform2f(o.u.uTilt, ry * 3, -rx * 3); gl.uniform1f(o.u.uAsa, first ? smooth(range(t, 0.1, 1.9)) : 1); gl.uniform1f(o.u.uFlash, flash); gl.uniform1f(o.u.uK, bx.h * dpr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    o = P.board; tsukau(o, B.board, 7, [["aP", 3, 0], ["aN", 3, 3], ["aK", 1, 6]]);
    gl.uniformMatrix4fv(o.u.uP, false, VP); gl.uniform3fv(o.u.uEye, eye); gl.uniform1f(o.u.uFlash, flash * 0.6); gl.uniform1i(o.u.uC, 0); gl.uniform1i(o.u.uH, 1);
    for (const side of [0, 1]) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[side][0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T[side][1]);
      if (side) gl.uniform3f(o.u.uYoko, 0.02, 0.014, 0.02); else gl.uniform3f(o.u.uYoko, 0.42, 0.008, 0.018);
      gl.uniformMatrix4fv(o.u.uM, false, boardM(side, t)); gl.drawArrays(gl.TRIANGLES, 0, bm.length / 7);
    }
    if (t > sc.S[0].a) {
      o = P.hane; tsukau(o, B.hane, 10, [["aP", 3, 0], ["aN", 3, 3], ["aC", 3, 6], ["aK", 1, 9]]);
      gl.uniformMatrix4fv(o.u.uP, false, VP); gl.uniform3fv(o.u.uEye, eye); gl.uniform1f(o.u.uFlash, flash * 0.6); gl.uniformMatrix4fv(o.u.uM, false, haneM(t)); gl.drawArrays(gl.TRIANGLES, 0, hm.length / 10);
    }
    const sd = sprites(t);
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    o = P.sp; tsukau(o, B.sp, 10, [["aP", 4, 0], ["aC", 4, 4], ["aU", 2, 8]]); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.DYNAMIC_DRAW);
    gl.uniformMatrix4fv(o.u.uP, false, Pm); gl.uniformMatrix4fv(o.u.uV, false, V); gl.drawArrays(gl.TRIANGLES, 0, sd.length / 10);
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
    /** もう一度 打ち合う */
    rally() { if (!started || !ended) return false; first = false; sc = script(false); now = 0; ended = false; t0 = 0; kick(); return true; },
    /** かたむき(-1〜1) */
    tilt(x, y) { tilt.tx = clamp(x, -1, 1); tilt.ty = clamp(y, -1, 1); kick(); },
    /** 画面の外に出たら 止める */
    show(v) { if (shown === v) return; shown = v; if (!v) { cancelAnimationFrame(raf); raf = 0; t0 = 0; slow.prev = 0; } else kick(); },
    resize() { if (started && size() && !raf) draw(now); },
    /** 確かめ用: 決まった時刻の絵 */
    at(t, x = 0, y = 0) { if (!size()) return; started = true; shown = false; tilt.x = x; tilt.y = y; now = t; draw(t); },
    get end() { return sc.end; },
    get busy() { return !!raf; },
    dispose() { alive = false; cancelAnimationFrame(raf); const l = gl.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); },
  };
}
