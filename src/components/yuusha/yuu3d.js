// 「ゆうしゃの たいれつ」の 立体の舞台(2026-12-30 ノブさん「伝説の あのアプリが 3D になって 帰ってきた、みたいな ちょっと大げさな形で。3D のイメージのカードに」)
//   むかしのゲームの ドット絵の4人(本物のデータ)が 行進 → 厚みがついて くるっと回る → はじけて 金の「3D」の字に組み上がる → 立体になった4人が カードの枠から 飛び出す。
//   ・外の部品なし(WebGL1 だけ。古い iPhone でも動く)。読みこむ絵は 空の1枚だけ(ゲームの背景)
//   ・動くのは 見えたとき・さわったとき・スクロールしたとき だけ。止まったら 何も計算しない(hanetsuki/hane3d.js と同じ決まり)
//   ・キャラクターの手は かならず2本
//   ・WebGL が使えない端末では null を返す → 呼ぶ側が 1枚の絵を出す
const PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const out3 = (t) => 1 - Math.pow(1 - t, 3);
const back = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- 行列(たてに4つずつ)
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const size3 = (s) => new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]);
const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const all = (...m) => m.reduce(mul);
const hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

// ---------------------------------------------------------------- むかしのゲームの ドット絵(roguepink/dorakue classic のデータそのまま)
const PAL = { k: "#141420", w: "#ffffff", W: "#c8c8dc", s: "#f4c8a0", S: "#d0946a", b: "#2f5fe0", B: "#78a8ff", d: "#1a2c78", r: "#d83030", g: "#b4b4c8", h: "#e8e8f4", q: "#3c3c54", y: "#f8d040", O: "#a87818", p: "#8a3ad0", P: "#c48aff", v: "#44187c", n: "#8a5a2a", N: "#48300f", e: "#3aa84a", L: "#8ce88c", c: "#78e4ff", t: "#1e8c8c" };
const DOT = [
  [".k....kkkk....k.", ".kgk.kggggk.kgk.", "..kgkgggggggkg..", "...kgggggggggk..", "...kgkkkkkkkgk..", "...kssssssssk...", "...kskssskssk...", "...ksssssssk....", "....kssSsssk....", "kkk.kggggggk.kk.", "knnkkghgggggkggk", "kNnkgggrrgggkgk.", "knnkgggrrggggk..", ".kk.kggggggggk..", "...k.kyyyyyyk...", ".....kqqqqqk....", ".....kqkkkqk....", ".....kqkkkqk....", "....kNNkkNNk....", "....kkkk.kkkk..."],
  [".....kkkkkk.....", "....kbbbbbbk....", "...kbBBbbbbbk...", "...kbyyyyyybk...", "...kbkkkkkkbk...", "...kssssssssk.h.", "...kskssskssk.h.", "...kssssssssk.h.", "....kssSSssk..h.", "..kkrkbbbbkrkkh.", ".krrkbBbbbbkryyy", ".krrkbbbbbbkr.O.", ".krrkbyyyybkr.O.", ".krrkkbbbbkkr...", "..kr.kyyyyk.r...", ".....kddddk.....", ".....kdkkdk.....", ".....kdkkdk.....", "....kNNkkNNk....", "....kkkk.kkkk..."],
  [".......kk.......", "......kppk......", ".....kpppPk.....", ".....kppppk...c.", "....kpyPpppk.kck", "....kpppppppk.k.", "..kkppppppppkkn.", ".kPPPPPPPPPPPPkn", "..kkssssssskk.n.", "....kskssksk..n.", "....ksssssk...n.", ".....kssSk....n.", "...kkpppppkk..n.", "..kpppyyppppk.n.", "..kpppppppppk...", "..kppPpppPppk...", "..kpppppppppk...", "..kvvvvvvvvvk...", "...kkkkkkkkk...."],
  ["......kkkk......", ".....keeeek.....", "....keeeeeek....", "...keLeeeeek....", "....keeeeeeek...", "....kssssssk..y.", "....kskssksk.kyk", "....kssssssk..y.", ".....kssSsk...n.", "...kkwwwwwwkk.n.", "..kwwwwttwwwwkn.", "..kwwwwttwwwwkn.", "..kwwtttttwwwkn.", "..kwwwwttwwwwkn.", "..kwwwwttwwwwk..", "..kwwwwwwwwwwk..", "..kwwwwwwwwwwk..", "..kWWWWWWWWWWk..", "...kkkkkkkkkk..."],
];
const JI = ["..XXXXXX....XXXXXXX...", ".XXXXXXXX...XXXXXXXX..", "XXX....XXX..XXX..XXXX.", "XX......XX..XXX...XXX.", "........XX..XXX....XXX", ".......XXX..XXX....XXX", "...XXXXXX...XXX....XXX", "...XXXXXX...XXX....XXX", ".......XXX..XXX....XXX", "........XX..XXX....XXX", "XX......XX..XXX...XXX.", "XXX....XXX..XXX..XXXX.", ".XXXXXXXX...XXXXXXXX..", "..XXXXXX....XXXXXXX..."];
// 点1つ = 小さな箱1つ。[中心3, かど3, 向き3, 色3, 乱数1]
function dotMesh(rows, color, dz = 1) {
  const o = [], w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  const FACE = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  const on = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== ".";
  for (let k = 0; k < dz; k++) rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) {
    if (r[i] === ".") continue;
    if (k > 0 && k < dz - 1 && on(i - 1, j) && on(i + 1, j) && on(i, j - 1) && on(i, j + 1)) continue; // 中の見えない箱は作らない
    const c = color(r[i], i, j, h), q = rnd(i * 7.3 + j * 31.7 + k * 3.1);
    for (const n of FACE) {
      const u = n[0] ? [0, 1, 0] : [1, 0, 0], v = n[2] ? [0, 1, 0] : [0, 0, 1];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) o.push(i - w / 2 + 0.5, h / 2 - j - 0.5, k - (dz - 1) / 2, (n[0] + u[0] * a + v[0] * b) / 2, (n[1] + u[1] * a + v[1] * b) / 2, (n[2] + u[2] * a + v[2] * b) / 2, n[0], n[1], n[2], c[0], c[1], c[2], q);
    }
  } });
  return new Float32Array(o);
}

// ---------------------------------------------------------------- 立体の4人。まるい部品を 組み合わせる。[場所3, 向き3, 色3, 種類1](種類 0 ふつう / 1 金属 / 2 光る玉 / 3〜 ゆれる布)
function katachi() {
  const o = [];
  const put = (pts, col, k, opt) => {
    const s = opt.s || [1, 1, 1], p = opt.p || [0, 0, 0]; let R = null;
    if (opt.d) { const l = Math.hypot(...opt.d), y = opt.d.map((v) => v / l), a = Math.abs(y[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]; let x = [y[1] * a[2] - y[2] * a[1], y[2] * a[0] - y[0] * a[2], y[0] * a[1] - y[1] * a[0]]; const m = Math.hypot(...x); x = x.map((v) => v / m); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; R = new Float32Array([...x, 0, ...y, 0, ...z, 0, 0, 0, 0, 1]); }
    else if (opt.r) R = all(rotY(opt.r[1]), rotX(opt.r[0]), rotZ(opt.r[2]));
    const go = (v) => (R ? [0, 1, 2].map((i) => R[i] * v[0] + R[4 + i] * v[1] + R[8 + i] * v[2]) : v), c = hex(col);
    for (const [v, n] of pts) {
      const a = go([v[0] * s[0], v[1] * s[1], v[2] * s[2]]); let b = go([n[0] / s[0], n[1] / s[1], n[2] / s[2]]); const l = Math.hypot(...b) || 1; b = b.map((e) => e / l);
      const y = a[1] + p[1]; o.push(a[0] + p[0], y, a[2] + p[2], b[0], b[1], b[2], c[0], c[1], c[2], k >= 3 ? 3 + Math.max(0, (opt.top || 1) - y) * 0.9 : k);
    }
  };
  const grid = (f, U, V) => { const t = []; for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) for (const [a, b] of [[i, j], [i + 1, j + 1], [i + 1, j], [i, j], [i, j + 1], [i + 1, j + 1]]) t.push(f(a / U, b / V)); return t; };
  const K = {
    ball: (r, col, opt = {}, k = 0) => put(grid((u, v) => { const a = u * PI * 2, b = (v - 0.5) * PI, n = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]; return [n.map((e) => e * r), n]; }, opt.n || 18, opt.n ? opt.n >> 1 : 12), col, k, opt),
    // 筒・とんがり(下の太さ・上の太さ・高さ)。まん中が原点
    tube: (r0, r1, h, col, opt = {}, k = 0) => {
      const sl = (r0 - r1) / h, U = opt.n || 18;
      put(grid((u, v) => { const a = u * PI * 2, r = lerp(r0, r1, v), l = Math.hypot(1, sl); return [[Math.cos(a) * r, (v - 0.5) * h, Math.sin(a) * r], [Math.cos(a) / l, sl / l, Math.sin(a) / l]]; }, U, 3), col, k, opt);
      for (const [r, y] of [[r0, -1], [r1, 1]]) if (r > 0.001) put(grid((u, v) => { const a = u * PI * 2; return [[Math.cos(a) * r * v, y * h / 2, Math.sin(a) * r * v], [0, y, 0]]; }, U, 1), col, k, opt);
    },
    ring: (R, r, col, opt = {}, k = 0) => put(grid((u, v) => { const a = u * PI * 2, b = v * PI * 2, n = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; return [[Math.cos(a) * (R + r * Math.cos(b)), r * Math.sin(b), Math.sin(a) * (R + r * Math.cos(b))], n]; }, 22, 8), col, k, opt),
    // うすい板(布・刃): 四角の格子を f で曲げる。表と裏
    sheet: (f, col, opt = {}, k = 0) => { const at = (u, v) => { const p = f(u, v), e = 0.01, a = f(u + e, v), b = f(u, v + e), x = a.map((q, i) => q - p[i]), y = b.map((q, i) => q - p[i]); return [p, [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]]; }; put(grid(at, 10, 10), col, k, opt); },
    box: (w, h, d, col, opt = {}, k = 0) => { const t = []; for (const n of [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]]) { const u = n[0] ? [0, 1, 0] : [1, 0, 0], v = n[2] ? [0, 1, 0] : [0, 0, 1]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) t.push([[(n[0] + u[0] * a + v[0] * b) * w / 2, (n[1] + u[1] * a + v[1] * b) * h / 2, (n[2] + u[2] * a + v[2] * b) * d / 2], n]); } put(t, col, k, opt); },
    done: () => { const a = new Float32Array(o); o.length = 0; return a; },
  };
  return K;
}
const KIN = "#ffc53d", HADA = "#ffbf8c", KAWA = "#6b4023";
const KATA = [0.33, 0.86, 0.02], MATA = [0.14, 0.42, 0]; // かた・あしの つけ根
// だれ = 0 戦士 / 1 勇者 / 2 魔法使い / 3 僧侶
function hito(who) {
  const K = katachi(), robe = who > 1, out = {};
  // 顔
  K.ball(0.47, HADA, { p: [0, 1.36, 0], s: [1, 0.95, 0.96], n: 26 });
  for (const s of [-1, 1]) {
    K.ball(0.1, "#2a1a30", { p: [s * 0.17, 1.35, 0.405], s: [0.72, 1.12, 0.45], r: [0, s * 0.36, 0], n: 14 });
    K.ball(0.034, "#ffffff", { p: [s * 0.17 - 0.024, 1.392, 0.452], s: [1, 1, 0.5], n: 8 }, 2);
    K.ball(0.075, "#ff8f7c", { p: [s * 0.295, 1.21, 0.335], s: [1, 0.62, 0.3], r: [0.1, s * 0.7, 0], n: 10 });
    K.ball(0.1, HADA, { p: [s * 0.46, 1.32, 0], n: 10 });
  }
  if (who !== 0) K.sheet((u, v) => { const x = Math.cos(PI * u) * 0.115 * v, y = 1.215 - Math.sin(PI * u) * 0.1 * v; return [x, y, 0.451 * Math.sqrt(1 - Math.pow((y - 1.36) / 0.4465, 2) - Math.pow(x / 0.47, 2)) + 0.012]; }, "#9c2030"); // にっこり
  const eri = (c) => K.ring(0.2, 0.07, c, { p: [0, 0.94, 0] });
  if (who === 1) { // 勇者
    K.tube(0.33, 0.21, 0.52, "#2f6df2", { p: [0, 0.68, 0] }); K.ring(0.285, 0.045, "#8a5a2a", { p: [0, 0.6, 0] }); K.box(0.14, 0.12, 0.06, KIN, { p: [0, 0.6, 0.31] }, 1); eri("#e2322f");
    K.ball(0.07, KIN, { p: [0, 0.9, 0.25], n: 12 }, 1);
    K.ball(0.5, "#ff9c0a", { p: [0, 1.44, -0.09], s: [1, 0.94, 0.95], n: 22 });
    const T = [[0, 1, 0.1, 0.46], [-0.6, 1, 0, 0.44], [0.6, 1, 0, 0.44], [-1, 0.45, 0, 0.42], [1, 0.45, 0, 0.42], [-0.35, 1, -0.7, 0.42], [0.4, 0.9, -0.7, 0.42], [-1, -0.1, -0.3, 0.36], [1, -0.1, -0.3, 0.36], [0, 0.3, -1, 0.4]];
    for (const [x, y, z, h] of T) { const l = Math.hypot(x, y, z); K.tube(0.2, 0.0, h, "#ffa412", { p: [(x / l) * 0.53, 1.46 + (y / l) * 0.5, -0.07 + (z / l) * 0.5], d: [x + 0.18, y + 0.12, z], n: 12 }); }
    for (const [x, d, h] of [[-0.31, -0.3, 0.3], [-0.13, -0.12, 0.34], [0.07, 0.2, 0.32], [0.27, 0.32, 0.3]]) K.tube(0.125, 0, h, "#ffae1c", { p: [x, 1.6, 0.375 - Math.abs(x) * 0.3], d: [d, -1, 0.12], n: 12 });
    K.sheet((u, v) => { const w = 0.3 + 0.42 * v; return [(u - 0.5) * 2 * w, 0.96 - 0.98 * v, -0.22 - 0.62 * v + 0.12 * Math.cos((u - 0.5) * 9) * v]; }, "#e2241f", { top: 0.96 }, 3);
  } else if (who === 0) { // 戦士
    K.tube(0.36, 0.29, 0.5, "#a9b6cf", { p: [0, 0.68, 0] }, 1); K.ring(0.34, 0.05, KAWA, { p: [0, 0.52, 0] }); K.box(0.16, 0.13, 0.07, KIN, { p: [0, 0.52, 0.37] }, 1);
    for (const s of [-1, 1]) K.ball(0.2, "#c3cde0", { p: [s * 0.38, 0.9, 0], s: [1, 0.85, 1] }, 1);
    K.ball(0.36, "#a5522a", { p: [0, 1.1, 0.14], s: [1.08, 0.62, 0.85], n: 18 }); K.ball(0.13, "#8e4422", { p: [-0.1, 1.17, 0.42], s: [1, 0.5, 0.6], r: [0, 0, 0.3], n: 12 }); K.ball(0.13, "#8e4422", { p: [0.1, 1.17, 0.42], s: [1, 0.5, 0.6], r: [0, 0, -0.3], n: 12 }); K.ball(0.07, "#f7b58c", { p: [0, 1.25, 0.46], n: 10 });
    K.ball(0.52, "#9aa8c4", { p: [0, 1.53, -0.03], s: [1, 0.82, 1], n: 24 }, 1); K.ring(0.5, 0.055, "#d9e1f0", { p: [0, 1.5, -0.03] }, 1); K.box(0.09, 0.5, 0.08, KIN, { p: [0, 1.72, 0.36], r: [-0.75, 0, 0] }, 1);
    for (const s of [-1, 1]) { K.tube(0.13, 0.095, 0.26, "#fff0cf", { p: [s * 0.57, 1.66, -0.02], d: [s * 1, 0.35, 0] }); K.tube(0.098, 0.06, 0.24, "#fff0cf", { p: [s * 0.72, 1.81, -0.02], d: [s * 0.45, 1, 0] }); K.tube(0.062, 0, 0.26, "#fffaf0", { p: [s * 0.74, 2.03, -0.02], d: [s * -0.12, 1, 0] }); }
  } else if (who === 2) { // 魔法使い
    K.tube(0.44, 0.2, 0.78, "#8b45e6", { p: [0, 0.56, 0], n: 24 }); K.ring(0.43, 0.045, KIN, { p: [0, 0.2, 0] }, 1); eri("#5b22b0"); K.ball(0.07, KIN, { p: [0, 0.88, 0.25], n: 12 }, 1);
    K.ball(0.5, "#ff8a3c", { p: [0, 1.36, -0.1], s: [1.04, 1, 0.92], n: 20 }); for (const s of [-1, 1]) { K.ball(0.2, "#ff8a3c", { p: [s * 0.4, 1.08, 0.08], s: [0.8, 1.5, 0.8] }); K.ball(0.2, "#ff9a4c", { p: [s * 0.2, 1.62, 0.34], s: [1.2, 0.55, 0.5], r: [0, s * 0.4, s * -0.35] }); }
    K.tube(0.86, 0.8, 0.06, "#6a29cf", { p: [0, 1.68, -0.04], r: [-0.12, 0, 0], n: 30 }); K.ring(0.83, 0.045, "#a868ff", { p: [0, 1.68, -0.04], r: [-0.12, 0, 0] });
    K.tube(0.5, 0.27, 0.5, "#7a35de", { p: [0, 1.92, -0.07], n: 24 }); K.tube(0.275, 0.13, 0.36, "#7a35de", { p: [0.06, 2.3, -0.1], d: [0.3, 1, -0.05] }); K.tube(0.135, 0, 0.34, "#7a35de", { p: [0.22, 2.55, -0.1], d: [1, 0.75, 0] }); K.ring(0.475, 0.06, KIN, { p: [0, 1.78, -0.05] }, 1);
  } else { // 僧侶
    K.tube(0.45, 0.21, 0.78, "#f6f4ff", { p: [0, 0.56, 0], n: 24 }); K.ring(0.44, 0.05, "#22a565", { p: [0, 0.2, 0] }); eri("#22a565"); K.box(0.15, 0.62, 0.04, "#22a565", { p: [0, 0.56, 0.335], r: [-0.3, 0, 0] });
    K.ball(0.5, "#b9bfd0", { p: [0, 1.36, -0.12], s: [1.02, 1, 0.9], n: 20 });
    K.tube(0.47, 0.52, 0.3, "#ffffff", { p: [0, 1.76, -0.03], n: 26 }); K.ball(0.52, "#ffffff", { p: [0, 1.91, -0.03], s: [1, 1.3, 0.82], n: 24 }); K.ring(0.485, 0.07, "#22a565", { p: [0, 1.66, -0.03] }); K.ball(0.13, KIN, { p: [0, 2.05, 0.42], s: [0.8, 1.25, 0.4], n: 12 }, 1);
  }
  out.core = K.done();
  // うで(かたが原点・下へのびる)。右手 = ぶき
  const sode = ["#a9b6cf", "#2f6df2", "#8b45e6", "#f6f4ff"][who], ude = () => { if (robe) K.tube(0.17, 0.09, 0.36, sode, { p: [0, -0.18, 0] }); else K.tube(0.1, 0.12, 0.3, sode, { p: [0, -0.15, 0] }, who === 0 ? 1 : 0); K.ball(0.125, who === 1 ? KAWA : HADA, { p: [0, -0.4, 0], n: 14 }); };
  ude(); if (who === 0) { K.ball(0.5, "#b8452f", { p: [-0.02, -0.38, 0.17], s: [1, 1, 0.24], n: 24 }); K.ring(0.48, 0.055, "#e3e9f5", { p: [-0.02, -0.38, 0.17], r: [PI / 2, 0, 0] }, 1); K.ball(0.16, KIN, { p: [-0.02, -0.38, 0.29], s: [1, 1, 0.6] }, 1); }
  out.armL = K.done();
  ude(); out.armR = K.done();
  // ぶき(手が まん中・長いほうが y)。手首の角度で 立てる
  const H = 0;
  if (who === 1) { K.box(0.17, 1.02, 0.05, "#eaf3ff", { p: [0, H + 0.74, 0] }, 1); K.box(0.06, 0.96, 0.075, "#ffffff", { p: [0, H + 0.72, 0] }, 1); K.tube(0.115, 0, 0.2, "#eaf3ff", { p: [0, H + 1.34, 0], s: [1, 1, 0.3], n: 4, r: [0, 0, 0] }, 1); K.box(0.46, 0.1, 0.13, KIN, { p: [0, H + 0.2, 0] }, 1); K.ball(0.085, KIN, { p: [0, H - 0.2, 0], n: 12 }, 1); }
  if (who === 0) { K.tube(0.05, 0.05, 1.35, KAWA, { p: [0, H + 0.36, 0] }); for (const s of [-1, 1]) K.sheet((u, v) => { const a = (v - 0.5) * 1.9, r = 0.08 + 0.42 * u; return [s * Math.cos(a) * r, H + 0.82 + Math.sin(a) * r * (0.6 + 0.4 * u), 0.05 * (1 - u)]; }, "#e4ecfa", {}, 1); K.ball(0.1, KIN, { p: [0, H + 0.82, 0], n: 12 }, 1); }
  if (who === 2) { K.tube(0.045, 0.045, 1.5, KAWA, { p: [0, H + 0.4, 0] }); K.ring(0.17, 0.04, KIN, { p: [0, H + 1.28, 0], r: [PI / 2, 0, 0] }, 1); K.ball(0.16, "#ff5ad0", { p: [0, H + 1.28, 0] }, 2); }
  if (who === 3) { K.tube(0.045, 0.045, 1.5, "#c99a4e", { p: [0, H + 0.4, 0] }); K.ring(0.2, 0.045, KIN, { p: [0, H + 1.32, 0], r: [PI / 2, 0, 0] }, 1); K.ball(0.13, "#57d8ff", { p: [0, H + 1.32, 0] }, 2); }
  out.buki = K.done();
  K.tube(0.12, 0.13, 0.26, ["#59637a", "#27407e", "#3a2060", "#5a6a60"][who], { p: [0, -0.12, 0] }); K.ball(0.15, KAWA, { p: [0, -0.3, 0.05], s: [0.95, 0.75, 1.35] });
  out.leg = K.done();
  return out;
}

// ---------------------------------------------------------------- 絵の具(シェーダー)
const PRE = "precision highp float;\n";
const TONE = "vec3 tone(vec3 c){ c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }\n";
const LIT = `uniform float uFlash; const vec3 L = vec3(-0.42, 0.66, 0.62);
vec3 lit(vec3 b, vec3 N, vec3 V, float metal){
  float d = dot(N, L), w = smoothstep(-0.55, 0.95, d), rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);
  vec3 c = b * (mix(vec3(0.30, 0.20, 0.44), vec3(1.42, 1.24, 1.04), w) + vec3(0.42, 0.20, 0.10) * max(-N.y, 0.0) * 0.8);
  vec3 R = reflect(-V, N); float sp = pow(max(dot(R, L), 0.0), 34.0);
  c += vec3(1.0, 0.86, 0.66) * sp * 0.16 + vec3(1.0, 0.50, 0.26) * rim * (0.16 + 0.26 * max(N.y + 0.3, 0.0));
  if (metal > 0.5) { float s = smoothstep(-0.12, 0.10, R.y), h = exp(-pow((R.y - 0.42) * 4.2, 2.0)); vec3 e = mix(vec3(0.34, 0.16, 0.22), vec3(0.95, 0.72, 0.72), s) + vec3(1.5, 1.32, 1.0) * h; c = mix(c, b * e * 1.35, 0.66) + vec3(1.0, 0.93, 0.8) * sp * 0.9; }
  return c * (1.0 + uFlash * 1.6); }
`;
const HITO_VS = PRE + `attribute vec3 aP; attribute vec3 aN; attribute vec3 aC; attribute float aK; uniform mat4 uM; uniform mat4 uP; uniform float uT; varying vec3 vN; varying vec3 vP; varying vec3 vC; varying float vK;
void main(){ vec3 q = aP; vec3 n = aN; if (aK >= 3.0) { float k = aK - 3.0; q.z -= (0.5 + 0.5 * sin(uT * 7.0 - k * 5.0 + q.x * 2.4)) * k * 0.20; q.x += sin(uT * 4.4 - k * 4.0) * k * 0.09; n.y += 0.28 * cos(uT * 7.0 - k * 5.0 + q.x * 2.4) * min(k, 1.0); }
  vec4 p = uM * vec4(q, 1.0); vP = p.xyz; vN = mat3(uM[0].xyz, uM[1].xyz, uM[2].xyz) * n; vC = aC; vK = aK; gl_Position = uP * p; }`;
const HITO_FS = PRE + TONE + LIT + `varying vec3 vN; varying vec3 vP; varying vec3 vC; varying float vK; uniform vec3 uEye;
void main(){ vec3 N = normalize(vN), V = normalize(uEye - vP); if (vK >= 2.5 && dot(N, V) < 0.0) N = -N; vec3 c;
  if (vK > 1.5 && vK < 2.5) c = vC * (1.1 + 0.9 * pow(max(dot(N, V), 0.0), 2.0)) + vec3(0.7) * pow(max(dot(reflect(-V, N), L), 0.0), 20.0); else c = lit(vC, N, V, vK > 0.5 && vK < 1.5 ? 1.0 : 0.0);
  gl_FragColor = vec4(tone(c), 1.0); }`;
// 点の箱: uB = はじけ方(0 組み上がっている 〜 1 ちらばって 見えない) / uD = 厚み
const DOT_VS = PRE + `attribute vec3 aC; attribute vec3 aO; attribute vec3 aN; attribute vec3 aK; attribute float aR; uniform mat4 uM; uniform mat4 uP; uniform float uB; uniform float uD; uniform float uGap; uniform vec3 uTobi; varying vec3 vN; varying vec3 vP; varying vec3 vC; varying vec3 vO;
void main(){ float r2 = fract(aR * 57.3), r3 = fract(aR * 131.9), b = clamp(uB * 1.5 - aR * 0.5, 0.0, 1.0);
  vec3 dir = vec3(aR - 0.5, r2 - 0.4, r3 - 0.25) * uTobi; float s = (1.0 - smoothstep(0.55, 1.0, b)) * uGap;
  vec3 o = aO * s, n = aN; o.z *= uD; float a = b * (4.0 + 7.0 * r2), c = cos(a), d = sin(a); o.xz = mat2(c, d, -d, c) * o.xz; n.xz = mat2(c, d, -d, c) * n.xz; a *= 0.7; c = cos(a); d = sin(a); o.xy = mat2(c, d, -d, c) * o.xy; n.xy = mat2(c, d, -d, c) * n.xy;
  vec3 q = vec3(aC.xy, aC.z * uD) + dir * b + o; vec4 p = uM * vec4(q, 1.0); vP = p.xyz; vN = mat3(uM[0].xyz, uM[1].xyz, uM[2].xyz) * n; vC = aK; vO = aO; gl_Position = uP * p; }`;
const DOT_FS = PRE + TONE + LIT + `varying vec3 vN; varying vec3 vP; varying vec3 vC; varying vec3 vO; uniform vec3 uEye; uniform float uNuri; uniform float uKin;
void main(){ vec3 N = normalize(vN), V = normalize(uEye - vP); vec3 e = abs(vO); float m = max(max(min(e.x, e.y), min(e.y, e.z)), min(e.x, e.z)); // 箱のふちを 少し明るく
  vec3 c = lit(vC, N, V, uKin) * (1.0 + 0.16 * smoothstep(0.40, 0.47, m)); gl_FragColor = vec4(mix(pow(vC, vec3(1.0 / 2.2)) * (1.0 + uFlash), tone(c), uNuri), 1.0); }`;
// うしろ: むかしの画面(ドットの夜空と丘) → 空の絵。カードの四角の中だけに描く
const BG_VS = PRE + "attribute vec2 aP; void main(){ gl_Position = vec4(aP, 0.0, 1.0); }";
const BG_FS = PRE + `uniform vec4 uBox; uniform float uR; uniform vec2 uTilt; uniform float uSora; uniform float uFlash; uniform float uDot; uniform float uT; uniform float uAsp; uniform sampler2D uE;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float h1(float n){ return fract(sin(n * 91.7) * 4375.85453); }
void main(){
  vec2 q = gl_FragCoord.xy - uBox.xy, hf = uBox.zw * 0.5, w = abs(q - hf) - hf + uR; float edge = length(max(w, 0.0)) + min(max(w.x, w.y), 0.0) - uR;
  float mask = 1.0 - smoothstep(-0.7, 0.7, edge); if (q.y < uR) mask = step(abs(q.x - hf.x), hf.x);
  if (mask <= 0.0) { gl_FragColor = vec4(0.0); return; }
  // むかし
  vec2 g = floor(q / uDot), G = floor(uBox.zw / uDot); float y = g.y / G.y; vec3 a = vec3(0.035, 0.045, 0.16) + vec3(0.03, 0.03, 0.12) * floor((1.0 - y) * 6.0) / 6.0;
  float st = h2(g); if (st > 0.985 && y > 0.4) a = mix(vec3(0.45, 0.5, 0.8), vec3(1.0), step(0.994, st)) * (0.55 + 0.45 * step(0.5, fract(uT * 1.2 + st * 90.0)));
  float hx = floor(g.x / 3.0), oka = 0.36 + 0.10 * h1(floor(hx / 3.0)) + 0.03 * h1(hx + 40.0); if (y < oka) a = vec3(0.06, 0.10, 0.26);
  float ground = floor(G.y * 0.27); if (g.y < ground) { vec2 t = floor(vec2(g.x + floor(uT * 7.0) * 1.0, g.y) / 4.0); a = mod(t.x + t.y, 2.0) < 0.5 ? vec3(0.11, 0.42, 0.20) : vec3(0.09, 0.35, 0.17); if (g.y > ground - 2.0) a = vec3(0.36, 0.74, 0.30); }
  a *= 0.90 + 0.10 * step(0.5, fract(q.y / uDot)); 
  // いま
  vec2 u = (q / uBox.zw - 0.5); float ka = uBox.z / uBox.w / uAsp; u *= ka < 1.0 ? vec2(ka, 1.0) : vec2(1.0, 1.0 / ka); u = u * mix(0.62, 0.90, smoothstep(0.0, 1.0, uSora)) + 0.5 + vec2(-0.02, 0.0) + uTilt * vec2(0.016, 0.012);
  vec3 c = texture2D(uE, vec2(u.x, 1.0 - u.y)).rgb; float yy = q.y / uBox.w;
  c = mix(c, c * vec3(0.55, 0.42, 0.78), smoothstep(0.55, 1.05, yy) * 0.75); c += vec3(1.0, 0.72, 0.35) * exp(-length((q / uBox.zw - vec2(0.5, 0.62)) * vec2(1.6, 1.9)) * 3.2) * 0.42;
  // 切りかわり: まん中から 丸く ひろがる
  float r = length((q - hf * vec2(1.0, 0.95)) / uBox.w), e = uSora * 1.25; c = mix(a, c, smoothstep(e, e - 0.10, r) * step(0.001, uSora)); c += vec3(1.0, 0.85, 0.5) * exp(-pow((r - e) * 14.0, 2.0)) * step(0.001, uSora) * (1.0 - smoothstep(0.7, 1.0, uSora));
  c = mix(vec3(0.078, 0.051, 0.180), c, smoothstep(0.0, 0.16, yy));
  c += vec3(1.0, 0.95, 0.85) * uFlash * 0.75; gl_FragColor = vec4(clamp(c, 0.0, 1.0) * mask, mask);
}`;
const SP_VS = PRE + "attribute vec4 aP; attribute vec4 aC; attribute vec2 aU; uniform mat4 uP; uniform mat4 uV; varying vec3 vC; varying vec2 vU; varying float vT; void main(){ vec4 p = uV * vec4(aP.xyz, 1.0); p.xy += aU * aC.w; vC = aC.rgb; vU = aU; vT = aP.w; gl_Position = uP * p; }";
const SP_FS = PRE + `varying vec3 vC; varying vec2 vU; varying float vT;
void main(){ float r = length(vU), a; if (vT < 0.5) a = exp(-r * r * 5.0) * smoothstep(1.0, 0.7, r); else if (vT < 1.5) a = smoothstep(0.76, 0.9, r) * smoothstep(1.0, 0.93, r); else { vec2 q = abs(vU); a = max(0.0, 1.0 - q.x * 14.0 * (0.2 + q.y)) * (1.0 - q.y) + max(0.0, 1.0 - q.y * 14.0 * (0.2 + q.x)) * (1.0 - q.x) + exp(-r * r * 9.0) * smoothstep(1.0, 0.7, r); }
  gl_FragColor = vec4(vC * a, 0.0); }`;

// ---------------------------------------------------------------- 筋書き(秒)
const T_POP = 1.75, T_BAN = 3.0, T_END = 6.6, T_AGAIN = 1.0;
// 最後にとまる所 [x, y, z, 大きさ, 左右の向き, かたむき] … 戦士・勇者・魔法使い・僧侶
const TOMARU = [[-1.20, -1.30, 0.3, 0.76, 0.30, 0.10], [-0.06, -1.72, 1.8, 0.86, 0.04, 0.0], [1.14, -1.62, 0.6, 0.74, -0.30, -0.10], [0.62, -0.50, -0.8, 0.72, -0.16, -0.04]];
const UDE = [ // 右うで(x, z)・左うで(x, z)・ぶきの手首(x, z)
  [[-2.3, 0.62], [-0.9, 0.30], [2.2, -0.25]], [[-2.55, 0.62], [0.35, 0.85], [2.5, -0.34]], [[-1.0, -0.55], [-0.4, 1.15], [0.95, 0.75]], [[-1.0, -0.5], [-0.5, 1.0], [0.95, 0.62]],
];

/** 舞台をつくる。canvas = 透明のキャンバス / box() = カードの四角(キャンバスの左上から・CSS px) / sora = 空の絵 / onKawaru = 場面が変わったとき */
export function createYuu(canvas, box, sora, onKawaru) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: false });
  if (!gl) return null;
  const P = {};
  for (const [k, v, f] of [["hito", HITO_VS, HITO_FS], ["dot", DOT_VS, DOT_FS], ["bg", BG_VS, BG_FS], ["sp", SP_VS, SP_FS]]) {
    const p = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const e = gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" "); if (!gl.isContextLost()) console.warn("yuu3d:", k, e); return null; }
    const u = {}, at = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const a = gl.getActiveAttrib(p, i); at[a.name] = gl.getAttribLocation(p, a.name); }
    P[k] = { p, u, at };
  }
  const buf = (data, n) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return { b, n: data.length / n }; };
  const quad = buf(new Float32Array([-1, -1, 3, -1, -1, 3]), 2), spb = gl.createBuffer();
  const dots = DOT.map((r) => buf(dotMesh(r, (c) => hex(PAL[c])), 13));
  const ji = buf(dotMesh(JI, (c, i, j, h) => { const a = hex("#ffc62e"), b = hex("#ff6a10"), k = j / (h - 1); return a.map((v, n) => lerp(v, b[n], k)); }, 4), 13);
  const nin = [0, 1, 2, 3].map((w) => { const h = hito(w), o = {}; for (const k in h) o[k] = buf(h[k], 10); return o; });
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sora);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  const tsukau = (o, b, stride, list) => {
    gl.useProgram(o.p); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i);
    for (const [name, size, off] of list) { const l = o.at[name]; if (l === undefined || l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); }
  };

  let t0 = 0, now = 0, raf = 0, alive = true, dpr = 1, W = 0, H = 0, bx = null, started = false, ended = false, shown = true, mukashi = null;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 }, slow = { n: 0, sum: 0, prev: 0, cap: 2 };
  function size() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return false;
    dpr = Math.min(window.devicePixelRatio || 1, slow.cap, r.width > 700 ? 1.5 : 2);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
    W = w; H = h; bx = box(); return true;
  }

  // 立体の人の 置き方: おくから 弧をえがいて 飛んでくる
  const hiro = () => clamp((W / H - 1) / 0.6); // 横に広い画面では 少し広がる
  function hitoM(i, t) {
    const g = TOMARU[i], a = range(t, T_BAN + 0.05 + i * 0.13, T_BAN + 1.25 + i * 0.13), e = out3(a), u = 1 - e, s = i === 1 ? 1 : g[0] < 0 ? -1 : 1, live = 1 - smooth(range(t, T_END - 1.3, T_END));
    const x = g[0] * (1 + 0.42 * hiro()), bob = Math.sin(t * 2.6 + i * 1.7) * 0.07 * live;
    return all(move(x * e + s * Math.sin(e * PI) * 0.9, g[1] + u * 1.4 + bob + Math.sin(e * PI) * 0.35, g[2] - u * 9), rotY(g[4] + u * s * 5.5), rotZ(g[5] + Math.sin(t * 1.9 + i) * 0.05 * live), rotX(0.20 + 0.5 * Math.sin(a * PI)), size3(g[3] * back(a)));
  }

  const spData = [];
  function sprites(t) {
    const o = spData; o.length = 0;
    const q = (x, y, z, ty, r, g, b, s) => { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) o.push(x, y, z, ty, r, g, b, s, u, v); };
    const live = range(t, T_BAN + 0.2, T_BAN + 1.2), tt = t * 0.14;
    if (live) for (let i = 0; i < 26; i++) { const k = live * (0.25 + 0.65 * rnd(i + 3)); q((rnd(i) - 0.5) * 4.8, ((rnd(i + 40) + tt * (0.15 + 0.2 * rnd(i + 9))) % 1) * 4.4 - 2, (rnd(i + 80) - 0.4) * 2.6, i % 4 ? 0 : 2, k, 0.74 * k, 0.36 * k, i % 4 ? 0.05 : 0.15); }
    // 厚みがついた しゅんかんの きらり
    for (let i = 0; i < 4; i++) { const d = t - (T_POP + i * 0.17); if (d > 0 && d < 0.45) { const k = 1 - d / 0.45; q(dotX(i), 0.35, 0.6, 1, k, 0.9 * k, 0.5 * k, 0.2 + 1.0 * out3(d / 0.45)); } }
    // はじけた所の 光の輪
    const d = t - T_BAN; if (d > 0 && d < 0.8) for (const m of [1, 0.6]) { const k = Math.pow(1 - d / 0.8, 1.5); q(0, -0.1, 0.4, 1, k, 0.75 * k, 0.4 * k, 3.6 * m * out3(d / 0.8)); }
    // 魔法の弾: 4人から 手前へ カードの外まで
    const COL = [[1, 0.62, 0.2], [1, 0.9, 0.4], [1, 0.36, 0.9], [0.35, 0.85, 1]];
    for (let n = 0; n < 8; n++) {
      const i = n % 4, a = T_BAN + 1.35 + n * 0.19, g = TOMARU[i], s = n < 4 ? (g[0] < 0 ? -1 : 1) : (g[0] < 0 ? 1 : -1), c = COL[i];
      for (let j = 0; j < 26; j++) { const u = (t - a - j * 0.012) / 0.95; if (u <= 0 || u >= 1) continue; const e = u * u * 0.6 + u * 0.4, k = Math.pow(1 - j / 26, 1.6) * (1 - range(u, 0.8, 1)) * (j ? 0.5 : 1.2); q(g[0] + s * Math.sin(u * 2.4) * 1.5, g[1] + 1.5 + Math.sin(u * PI) * 1.1 - u * 0.6, g[2] + 0.6 + e * 4.4, j ? 0 : 2, c[0] * k, c[1] * k, c[2] * k, j ? 0.17 * (1 - j / 32) : 0.36); }
    }
    return new Float32Array(o);
  }
  const dotX = (i) => (i - 1.5) * 0.94 * (1 + 0.45 * hiro());

  function draw(t) {
    if (!W || gl.isContextLost()) return;
    const m = t < T_BAN; if (m !== mukashi) { mukashi = m; onKawaru(m); }
    const D = 9, asp = W / H, hy = Math.max(2.28, 2.16 / asp), n = 1.2, fa = 30, g = D / hy;
    const Pm = new Float32Array([g / asp, 0, 0, 0, 0, g, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0]);
    const d = t - T_BAN, flash = d > 0 ? Math.exp(-d * 5) : 0.35 * Math.pow(range(t, T_BAN - 0.3, T_BAN), 2), kick = d > 0 ? Math.sin(d * 40) * Math.exp(-d * 7) : 0;
    const ry = (tilt.x * 0.30 + Math.sin(t * 1.1) * 0.06 * (1 - smooth(range(t, T_END - 1.3, T_END)))) * range(t, T_BAN, T_BAN + 1), rx = tilt.y * 0.14 * range(t, T_BAN, T_BAN + 1) + kick * 0.02;
    const V = all(move(0, -0.06 + kick * 0.06, -D), rotX(rx), rotY(ry)), VP = mul(Pm, V), eye = [0, 1, 2].map((i) => -(V[i * 4] * V[12] + V[i * 4 + 1] * V[13] + V[i * 4 + 2] * V[14]));

    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    let o = P.bg; tsukau(o, quad.b, 2, [["aP", 2, 0]]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(o.u.uE, 0);
    gl.uniform4f(o.u.uBox, bx.x * dpr, H - (bx.y + bx.h) * dpr, bx.w * dpr, bx.h * dpr); gl.uniform1f(o.u.uR, bx.r * dpr); gl.uniform1f(o.u.uDot, 4 * dpr); gl.uniform1f(o.u.uT, t); gl.uniform1f(o.u.uAsp, sora.width / sora.height);
    gl.uniform2f(o.u.uTilt, ry * 3, -rx * 3); gl.uniform1f(o.u.uSora, out3(range(t, T_BAN, T_BAN + 0.9))); gl.uniform1f(o.u.uFlash, flash); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    // 点の箱: 4人 と 金の「3D」
    o = P.dot; const LD = [["aC", 3, 0], ["aO", 3, 3], ["aN", 3, 6], ["aK", 3, 9], ["aR", 1, 12]];
    const box1 = (b, M, B, Dz, gap, nuri, kin, tobi) => { tsukau(o, b.b, 13, LD); gl.uniformMatrix4fv(o.u.uP, false, VP); gl.uniform3fv(o.u.uEye, eye); gl.uniform1f(o.u.uFlash, flash * 0.5); gl.uniformMatrix4fv(o.u.uM, false, M); gl.uniform1f(o.u.uB, B); gl.uniform1f(o.u.uD, Dz); gl.uniform1f(o.u.uGap, gap); gl.uniform1f(o.u.uNuri, nuri); gl.uniform1f(o.u.uKin, kin); gl.uniform3f(o.u.uTobi, ...tobi); gl.drawArrays(gl.TRIANGLES, 0, b.n); };
    if (t < T_BAN + 0.75) for (let i = 0; i < 4; i++) {
      const a = T_POP + i * 0.17, k = range(t, a, a + 0.85), step = Math.floor(t * 5 + i) % 2, jump = Math.sin(k * PI) * 0.55, y = t < a ? step * 0.055 : 0;
      box1(dots[i], all(move(dotX(i), -0.62 + y + jump, 0), rotY(smooth(k) * PI * 2 + 0.42 * smooth(range(t, a + 0.6, a + 1.1))), rotX(0.10 * k), size3(0.053 * (1 + 0.22 * Math.sin(k * PI)))), range(t, T_BAN, T_BAN + 0.7), 0.04 + 3.6 * back(range(k, 0, 0.5)) * (k > 0 ? 1 : 0), k > 0 ? 0.97 : 1.02, k > 0 ? 1 : 0, 0, [70, 60, 90]);
    }
    if (t > T_BAN + 0.15) { const k = range(t, T_BAN + 0.15, T_BAN + 1.35); box1(ji, all(move(0, 1.22 - 0.12 * hiro(), -1.5), rotX(-0.06), rotY(-0.16 + (1 - out3(k)) * -1.4), size3(0.188 * (1 + 0.06 * hiro()))), 1 - smooth(k), 1.25, 0.955, 1, 1, [46, 34, 60]); }
    // 立体の4人
    if (t > T_BAN) {
      o = P.hito; const live = 1 - smooth(range(t, T_END - 1.3, T_END));
      for (let i = 0; i < 4; i++) {
        const M = hitoM(i, t), [r, l, h] = UDE[i], w = Math.sin(t * 3 + i * 2) * 0.10 * live, f = Math.sin(t * 5 + i) * 0.16 * live;
        const parts = [["core", M], ["armR", all(M, move(-KATA[0], KATA[1], KATA[2]), rotZ(r[1] + w), rotX(r[0]))], ["buki", all(M, move(-KATA[0], KATA[1], KATA[2]), rotZ(r[1] + w), rotX(r[0]), move(0, -0.42, 0.02), rotX(h[0]), rotZ(h[1]))], ["armL", all(M, move(KATA[0], KATA[1], KATA[2]), rotZ(l[1] - w), rotX(l[0]))], ["leg", all(M, move(-MATA[0], MATA[1], 0), rotX(0.55 + f))], ["leg", all(M, move(MATA[0], MATA[1], 0), rotX(0.95 - f))]];
        for (const [k, Mt] of parts) { const b = nin[i][k]; tsukau(o, b.b, 10, [["aP", 3, 0], ["aN", 3, 3], ["aC", 3, 6], ["aK", 1, 9]]); gl.uniformMatrix4fv(o.u.uP, false, VP); gl.uniform3fv(o.u.uEye, eye); gl.uniform1f(o.u.uFlash, flash * 0.6); gl.uniform1f(o.u.uT, t); gl.uniformMatrix4fv(o.u.uM, false, Mt); gl.drawArrays(gl.TRIANGLES, 0, b.n); }
      }
    }
    const sd = sprites(t);
    if (sd.length) {
      gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      o = P.sp; tsukau(o, spb, 10, [["aP", 4, 0], ["aC", 4, 4], ["aU", 2, 8]]); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.DYNAMIC_DRAW);
      gl.uniformMatrix4fv(o.u.uP, false, Pm); gl.uniformMatrix4fv(o.u.uV, false, V); gl.drawArrays(gl.TRIANGLES, 0, sd.length / 10); gl.depthMask(true); gl.disable(gl.BLEND);
    }
  }

  function frame(ts) {
    raf = 0; if (!alive || !shown) return;
    const s = ts / 1000; if (!t0) t0 = s - now;
    const dt = slow.prev ? s - slow.prev : 0; slow.prev = s;
    if (dt > 0.12) t0 += dt - 0.03; // 引っかかったら 飛ばさずに 続きから
    now = s - t0;
    // 重い端末では 自分で 細かさを落とす
    if (dt > 0 && dt < 0.12 && now > 0.3) { slow.sum += dt; if (++slow.n === 24) { if (slow.sum / 24 > 0.028 && slow.cap > 1) { slow.cap = Math.max(1, Math.min(slow.cap, dpr) - 0.5); size(); } slow.n = 0; slow.sum = 0; } }
    tilt.x += (tilt.tx - tilt.x) * 0.14; tilt.y += (tilt.ty - tilt.y) * 0.14;
    const still = Math.abs(tilt.tx - tilt.x) + Math.abs(tilt.ty - tilt.y) < 0.003;
    if (now >= T_END) { now = T_END; ended = true; }
    draw(now);
    if (!ended || !still) raf = requestAnimationFrame(frame); else slow.prev = 0;
  }
  const kick = () => { if (!raf && alive && shown && started) { if (ended) t0 = 0; slow.prev = 0; raf = requestAnimationFrame(frame); } };
  return {
    /** はじめる */
    start() { if (started || !size()) return; started = true; kick(); },
    /** 動かさずに 最後の絵だけ(動きを減らす設定の人) */
    still() { if (!size()) return; started = true; ended = true; now = T_END; draw(now); },
    /** もう一度 ドット絵から */
    again() { if (!started || !ended) return false; now = T_AGAIN; ended = false; t0 = 0; kick(); return true; },
    /** かたむき(-1〜1) */
    tilt(x, y) { tilt.tx = clamp(x, -1, 1); tilt.ty = clamp(y, -1, 1); kick(); },
    /** 画面の外に出たら 止める */
    show(v) { if (shown === v) return; shown = v; if (!v) { cancelAnimationFrame(raf); raf = 0; t0 = 0; slow.prev = 0; } else kick(); },
    resize() { if (started && size() && !raf) draw(now); },
    /** 確かめ用: 決まった時刻の絵 */
    at(t, x = 0, y = 0) { if (!size()) return; started = true; shown = false; tilt.x = x; tilt.y = y; now = t; draw(t); },
    get end() { return T_END; },
    get busy() { return !!raf; },
    dispose() { alive = false; cancelAnimationFrame(raf); const l = gl.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); },
  };
}

// 作り込み中の舞台(kouji3d.js)でも 同じ部品を使う
export const BUHIN = { mul, move, size3, rotX, rotY, rotZ, all, hex, lerp, range, smooth, out3, back, rnd, clamp, katachi, hito, KATA, MATA, PRE, TONE, LIT, HITO_VS, HITO_FS, BG_VS, BG_FS, SP_VS, SP_FS };
