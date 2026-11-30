// ロゴ(R の2本の帯)を、本物の立体(WebGL)で描く。外の部品(three.js など)は使わない。
// 2026-11-30 ノブさん「形は今のままで、出方を3Dに。完全に3D。細かく」
//
//   ・帯は、線の形(rMark.ts の OUTER / INNER)に 厚みと面取りをつけた立体
//   ・糸は 立体の管。6つの形(書く・音楽・映像・ゲーム・アプリ・旅)を 一筆でなぞって 一周する
//   ・最後のコマは、ページに置く「止まった立体のロゴ」(renderStill)と 1ピクセルも ずれない
//     (同じ式・同じ大きさ・同じ向きで描くため)
//   ・立体が出せない端末では null / false を返す → 呼ぶ側が 平面の動き(IntroCanvas)に切りかえる
//
// この1枚は ふつうの JavaScript。_check/logo3d.html(試し用)からも そのまま読みこんで確かめる。

const PI = Math.PI;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (v, a, b) => clamp01((v - a) / (b - a));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

export const DEPTH = 86; // 厚み(ロゴの座標で)
const BEVEL = 13; // 面取りの幅(正面から見ても 光と影で 立体に見えるように 太め)
export const FOCAL = 1500; // 目からロゴまでの距離(小さいほど 遠近がきつい)
export const REST = { yaw: 0, pitch: 0 }; // 止まったときの向き。2026-11-30 ノブさん「最後は正面から」→ 立体感は 面取り・光・影で出す
export const STILL_PAD = { x: 0.24, y: 0.22 }; // 止まったロゴの絵の、まわりの余白(ロゴの幅・高さに対して。影とにじむ光のぶん)
const RING = 430;
const ICON = 64;
const TUBE = 8; // 糸の太さ(半径)

// ---------------------------------------------------------------- 行列(4x4・縦並び)
const ident = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function mul(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
const rotX = (t) => { const c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
const rotY = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
const rotZ = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
const trans = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const scale = (s) => [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1];

// ---------------------------------------------------------------- 線の形 → 点の並び
function outlineOf(d, box) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  svg.appendChild(path);
  const L = path.getTotalLength();
  const n = Math.ceil(L / 2);
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  let pts = [];
  for (let i = 0; i < n; i++) {
    const p = path.getPointAtLength((i / n) * L);
    pts.push([p.x - cx, -(p.y - cy)]); // ロゴのまん中を 0,0 に。上をプラスに
  }
  pts = simplify(pts, 0.16);
  pts = despike(pts);
  pts = weld(pts);
  pts = tipClean(pts);
  pts = cornerFix(pts);
  pts = weld(pts);
  if (area(pts) < 0) pts.reverse(); // 左回りにそろえる
  return pts;
}
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
// 点を間引く(形はほぼ変えない)
function simplify(pts, tol) {
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let best = -1, bd = tol;
    const ax = pts[a][0], ay = pts[a][1], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / len;
      if (d > bd) { bd = d; best = i; }
    }
    if (best > 0) { keep[best] = 1; stack.push([a, best], [best, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
// なぞった線に残っている 小さなトゲ(行って戻るだけの点)と、近すぎる点を取る
function despike(pts) {
  let changed = true;
  while (changed && pts.length > 8) {
    changed = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
      const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
      const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
      if (lu < 0.4 || (Math.min(lu, lv) < 9 && (ux * vx + uy * vy) / (lu * lv || 1) < -0.5)) { pts.splice(i, 1); changed = true; break; }
    }
  }
  return pts;
}
// とても短い辺(なぞった線のゆがみ。とがった先に多い)を、前後の長い辺の交わる点 1つにまとめる
function weld(pts) {
  let guard = 0;
  for (let i = 0; i < pts.length && pts.length > 8 && guard < 400; i++) {
    const n = pts.length, b = pts[i], c = pts[(i + 1) % n];
    if (Math.hypot(c[0] - b[0], c[1] - b[1]) >= 4) continue;
    const a = pts[(i + n - 1) % n], d = pts[(i + 2) % n];
    const ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], den = ux * vy - uy * vx;
    let x = (b[0] + c[0]) / 2, y = (b[1] + c[1]) / 2;
    if (Math.abs(den) > 1e-6) {
      const t = ((c[0] - a[0]) * vy - (c[1] - a[1]) * vx) / den, ix = a[0] + ux * t, iy = a[1] + uy * t;
      if (Math.hypot(ix - x, iy - y) < 12) { x = ix; y = iy; }
    }
    pts.splice(i, 1, [x, y]);
    pts.splice((i + 1) % pts.length, 1);
    i = -1; guard++;
  }
  return pts;
}
// とがった角の すぐとなりにある「まっすぐな線の途中の点」を取る。
// 残っていると、面取りの線が その点で折り返して、先っぽの面がゆがむ(2026-11-30 正面にして見つけた)
function tipClean(pts) {
  const turn = (a, b, c) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
    const l = Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1;
    return Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy));
  };
  let changed = true, guard = 0;
  while (changed && guard++ < 50) {
    changed = false;
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
      if (turn(a, b, c) > 0.06) continue; // まっすぐ(3.4度より ゆるい)の点だけ
      const sharpBefore = turn(pts[(i + n - 2) % n], a, b) > 0.6, sharpAfter = turn(b, c, pts[(i + 2) % n]) > 0.6;
      if (sharpBefore || sharpAfter) { pts.splice(i, 1); changed = true; break; }
    }
  }
  return pts;
}
// 角のまわりに 短い線(元の線のゆがみ)が 2〜3本 続いているときは、
// 前後の長い線を のばして 交わる点 1つにまとめる(足の先・とがった先が くっきりする)
function cornerFix(pts) {
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const meet = (a, b, c, d) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], den = ux * vy - uy * vx;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((c[0] - a[0]) * vy - (c[1] - a[1]) * vx) / den;
    return [a[0] + ux * t, a[1] + uy * t];
  };
  // 1点ずつ見る: その点の前後が 短い線で、さらにその外が 長い線なら、長い線どうしの 交わる点に 置きかえる
  const out = pts.slice();
  for (let i = 0; i < out.length; i++) {
    const n = out.length, A = out[(i + n - 2) % n], B = out[(i + n - 1) % n], P = out[i], C = out[(i + 1) % n], D = out[(i + 2) % n];
    if (len(A, B) < 20 || len(C, D) < 14 || len(B, P) >= 14 || len(P, C) >= 14) continue;
    const x = meet(A, B, C, D);
    if (!x || len(x, P) > 12) continue;
    out[i] = x;
  }
  return out;
}
// 多角形を三角に分ける(耳を1つずつ切る)
function earclip(P) {
  const n = P.length, idx = [], out = [];
  for (let i = 0; i < n; i++) idx.push(i);
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = 0;
  while (idx.length > 3 && guard++ < n * 4) {
    let done = false;
    const m = idx.length;
    for (let k = 0; k < m; k++) {
      const i0 = idx[(k + m - 1) % m], i1 = idx[k], i2 = idx[(k + 1) % m];
      const a = P[i0], b = P[i1], c = P[i2];
      if (cross(a, b, c) <= 1e-9) continue;
      let ok = true;
      for (let j = 0; j < m; j++) {
        const q = idx[j];
        if (q === i0 || q === i1 || q === i2) continue;
        const p = P[q];
        if (cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0) { ok = false; break; }
      }
      if (ok) { out.push(i0, i1, i2); idx.splice(k, 1); done = true; break; }
    }
    if (!done) { // 見つからないとき(線のゆがみ): いちばん平らな角を落として進む
      let best = 0, bv = 1e18;
      for (let k = 0; k < m; k++) { const v = Math.abs(cross(P[idx[(k + m - 1) % m]], P[idx[k]], P[idx[(k + 1) % m]])); if (v < bv) { bv = v; best = k; } }
      out.push(idx[(best + m - 1) % m], idx[best], idx[(best + 1) % m]);
      idx.splice(best, 1);
    }
  }
  if (idx.length === 3) out.push(idx[0], idx[1], idx[2]);
  return out;
}

// ---------------------------------------------------------------- 帯の立体(厚み + 面取り)
// 返すのは [x,y,z, nx,ny,nz, t] を並べた数の列(三角形ごとに3点)
function buildBand(pts) {
  const n = pts.length, h = DEPTH / 2, hb = h - BEVEL;
  const en = [], vn = [], sharp = [], q = [];
  for (let i = 0; i < n; i++) { // 辺の外向き
    const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    en.push([dy / l, -dx / l]);
  }
  for (let i = 0; i < n; i++) { // 角の外向き(前後の辺の平均)
    const a = en[(i + n - 1) % n], b = en[i];
    let x = a[0] + b[0], y = a[1] + b[1];
    const l = Math.hypot(x, y) || 1;
    x /= l; y /= l;
    const miter = 1 / Math.max(0.3, x * a[0] + y * a[1]); // とがった角でも 面取りの線が まっすぐ通るように(上限 約3.3倍)
    vn.push([x, y]);
    sharp.push(a[0] * b[0] + a[1] * b[1] < 0.82); // 35度より きつい角は、なめらかにしない(切り口をくっきり)
    q.push([pts[i][0] - x * miter * BEVEL, pts[i][1] - y * miter * BEVEL]);
  }
  const out = [];
  const push = (p, z, nx, ny, nz) => { const l = Math.hypot(nx, ny, nz) || 1; out.push(p[0], p[1], z, nx / l, ny / l, nz / l, 0); };
  const tris = earclip(q);
  for (const sg of [1, -1]) {
    // 正面(うら面)
    for (let k = 0; k < tris.length; k += 3) {
      const a = tris[k], b = tris[k + (sg > 0 ? 1 : 2)], c = tris[k + (sg > 0 ? 2 : 1)];
      push(q[a], sg * h, 0, 0, sg); push(q[b], sg * h, 0, 0, sg); push(q[c], sg * h, 0, 0, sg);
    }
    // 面取り(丸く光るように、外側と内側で向きを変える)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const ni = sharp[i] ? en[i] : vn[i], nj = sharp[j] ? en[i] : vn[j];
      const A = [pts[i], sg * hb, ni[0] * 0.86, ni[1] * 0.86, sg * 0.5], B = [pts[j], sg * hb, nj[0] * 0.86, nj[1] * 0.86, sg * 0.5];
      const C = [q[j], sg * h, nj[0] * 0.32, nj[1] * 0.32, sg * 0.95], D = [q[i], sg * h, ni[0] * 0.32, ni[1] * 0.32, sg * 0.95];
      for (const v of sg > 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]) push(v[0], v[1], v[2], v[3], v[4]);
    }
  }
  // 側面
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ni = sharp[i] ? en[i] : vn[i], nj = sharp[j] ? en[i] : vn[j];
    const A = [pts[i], hb, ni], B = [pts[j], hb, nj], C = [pts[j], -hb, nj], D = [pts[i], -hb, ni];
    for (const v of [A, C, B, A, D, C]) push(v[0], v[1], v[2][0], v[2][1], 0);
  }
  return new Float32Array(out);
}

// ---------------------------------------------------------------- 糸の道すじ(立体)
function arc(cx, cy, r, a0, a1, n) { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
// 6つの形。点を順に結んだ一筆書き(形の中心が 0,0、上がマイナス = 画面の向き)
const GLYPHS = [
  [[-62, 0], [-28, -6], [-20, -56], [20, -56], [28, -6], [0, 58], [-28, -6], [0, 58], [0, 10], [62, 0]], // 書く
  [[-62, 0], [-6, 30], ...arc(-22, 34, 17, 0, PI * 2, 14), [-5, 34], [-5, -54], [30, -34], [36, -14], [62, 0]], // 音楽
  [[-62, 0], [-50, 0], [-50, -38], [50, -38], [50, 38], [-50, 38], [-50, 0], [-14, 0], [-14, -20], [20, 0], [-14, 20], [-14, 0], [62, 0]], // 映像
  [[-62, 0], [-46, 0], [-46, -15], [-15, -15], [-15, -46], [15, -46], [15, -15], [46, -15], [46, 15], [15, 15], [15, 46], [-15, 46], [-15, 15], [-46, 15], [-46, 0], [62, 0]], // ゲーム
  [[-62, 0], [-22, -34], [-56, 0], [-22, 34], [-8, 40], [8, -40], [22, -34], [56, 0], [22, 34], [62, 0]], // アプリ
  [[-62, 0], [-56, 12], [56, -42], [12, 46], [-4, 12], [56, -42], [-56, 12], [-4, 12], [-4, 36], [62, 0]], // 旅
];
function threadPath() {
  const raw = []; // 画面の向き(下がプラス)で作って、最後に上下を返す
  const onRing = (a) => [Math.cos(a) * RING, Math.sin(a) * RING];
  const ringTo = (a0, a1) => { const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * RING) / 10)); for (let i = 0; i <= n; i++) raw.push(onRing(lerp(a0, a1, i / n))); };
  const deg = PI / 180, gap = (ICON * 1.15) / RING;
  let a = -120 * deg;
  const icons = [-60, 0, 60, 120, 180, 240].map((d) => d * deg);
  for (let k = 0; k < icons.length; k++) {
    ringTo(a, icons[k] - gap);
    const c = onRing(icons[k]);
    const g = Math.sin(icons[k]) > 0.2 ? [...GLYPHS[k]].reverse() : GLYPHS[k];
    for (const p of g) raw.push([c[0] + p[0], c[1] + p[1]]);
    a = icons[k] + gap;
  }
  ringTo(a, 270 * deg);
  const ringEnd = raw.length;
  // てっぺんから、うずを巻いて まん中へ
  for (let i = 1; i <= 60; i++) { const t = i / 60, r = RING * (1 - t) * (1 - t), an = 270 * deg + t * 2.4; raw.push([Math.cos(an) * r, Math.sin(an) * r]); }
  // 細かく刻む(少しずつ伸ばして描けるように)。奥行きは、輪の上でゆるく波うつ
  const pts = [], cum = [];
  let ringLen = 0, total = 0;
  const add = (x, y) => {
    const r = Math.hypot(x, y), an = Math.atan2(y, x);
    const p = [x, -y, Math.sin(an * 3 + 0.6) * 85 * Math.min(1, r / RING)];
    if (pts.length) { const b = pts[pts.length - 1]; total += Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]); }
    pts.push(p); cum.push(total);
  };
  for (let i = 0; i < raw.length; i++) {
    if (i === 0) { add(raw[0][0], raw[0][1]); continue; }
    const a0 = raw[i - 1], b0 = raw[i], l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]), n = Math.max(1, Math.ceil(l / 9));
    for (let k = 1; k <= n; k++) add(lerp(a0[0], b0[0], k / n), lerp(a0[1], b0[1], k / n));
    if (i === ringEnd - 1) ringLen = total;
  }
  return { pts, cum, total, ringLen };
}
function buildTube(th) {
  const { pts, cum } = th, n = pts.length, SIDES = 6, out = [];
  const rings = [];
  let px = 0, py = 0, pz = 1; // 前の輪の向き(ねじれないように引きつぐ)
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
    const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    // 前の向きから、進む向きの成分を引く
    let d = px * tx + py * ty + pz * tz, ux = px - tx * d, uy = py - ty * d, uz = pz - tz * d;
    let ul = Math.hypot(ux, uy, uz);
    if (ul < 1e-4) { ux = -ty; uy = tx; uz = 0; ul = Math.hypot(ux, uy, uz) || 1; }
    ux /= ul; uy /= ul; uz /= ul; px = ux; py = uy; pz = uz;
    const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
    const ring = [];
    for (let k = 0; k < SIDES; k++) { const an = (k / SIDES) * PI * 2, c = Math.cos(an), s = Math.sin(an); const nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s; ring.push([pts[i][0] + nx * TUBE, pts[i][1] + ny * TUBE, pts[i][2] + nz * TUBE, nx, ny, nz, cum[i]]); }
    rings.push(ring);
  }
  for (let i = 0; i < n - 1; i++)
    for (let k = 0; k < SIDES; k++) {
      const a = rings[i][k], b = rings[i][(k + 1) % SIDES], c = rings[i + 1][(k + 1) % SIDES], e = rings[i + 1][k];
      for (const v of [a, b, c, a, c, e]) out.push(v[0], v[1], v[2], v[3], v[4], v[5], v[6]);
    }
  return { data: new Float32Array(out), perSeg: SIDES * 6 };
}

// ---------------------------------------------------------------- 色ぬり(金属っぽいピンク)
const VS = `
attribute vec3 aPos; attribute vec3 aNor; attribute float aT;
uniform mat4 uModel; uniform mat4 uView; uniform vec4 uCam; uniform float uD; uniform vec2 uNF; uniform float uZS;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying float vT;
void main(){
  vec4 vp = uView * (uModel * vec4(aPos.xy, aPos.z * uZS, 1.0));
  vN = mat3(uView) * (mat3(uModel) * aNor);
  vP = vp.xyz; vO = aPos; vT = aT;
  float ze = vp.z - uD;
  float w = -ze / uD;
  float zc = (-(uNF.y + uNF.x) / (uNF.y - uNF.x) * ze - 2.0 * uNF.y * uNF.x / (uNF.y - uNF.x)) / uD;
  gl_Position = vec4(uCam.z * w + vp.x * uCam.x, uCam.w * w + vp.y * uCam.y, zc, w);
}`;
const FS = `
precision highp float;
varying vec3 vN; varying vec3 vP; varying vec3 vO; varying float vT;
uniform vec3 uTop; uniform vec3 uBot; uniform vec2 uYR; uniform float uD; uniform float uAlpha; uniform float uSweep; uniform float uFlat; uniform float uHead;
vec3 env(vec3 r){
  float t = r.y * 0.5 + 0.5;
  vec3 c = mix(vec3(0.16, 0.07, 0.16), vec3(1.0, 0.82, 0.93), smoothstep(0.05, 0.95, t));
  c += vec3(1.0, 0.97, 1.0) * smoothstep(0.72, 0.97, r.y) * 1.1;
  c += vec3(1.0, 0.85, 0.93) * smoothstep(0.86, 0.99, dot(r, normalize(vec3(-0.75, 0.25, 0.6)))) * 1.3;
  c += vec3(0.7, 0.78, 1.0) * smoothstep(0.84, 0.99, dot(r, normalize(vec3(0.8, -0.15, 0.55)))) * 0.55;
  return c;
}
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(vec3(0.0, 0.0, uD) - vP);
  if (dot(N, V) < 0.0) N = -N;
  // 正面の平らな面は、ほんの少し丸みがあるように光らせる(平らだと 一色に見えて 立体に見えない)
  float face = smoothstep(0.97, 0.995, abs(vN.z));
  N = normalize(N + face * vec3(-vO.x / 1500.0, -vO.y / 1300.0, 0.0));
  float g = clamp((vO.y - uYR.x) / (uYR.y - uYR.x), 0.0, 1.0);
  vec3 base = mix(uBot, uTop, g);
  vec3 L1 = normalize(vec3(-0.5, 0.72, 0.62));
  vec3 L2 = normalize(vec3(0.72, 0.12, 0.6));
  float d1 = max(dot(N, L1), 0.0), d2 = max(dot(N, L2), 0.0);
  // 下・右を向いた面取りは しっかり暗く(光が上の左から当たっている)
  float under = clamp(-dot(N, normalize(vec3(-0.45, 0.8, 0.0))), 0.0, 1.0) * (1.0 - face);
  vec3 col = base * (0.24 + 0.84 * d1 + 0.2 * d2) * (1.0 - 0.45 * under);
  vec3 R = reflect(-V, N);
  float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 e = env(R);
  col = mix(col, base * e * 1.35 + e * 0.10, 0.30 + 0.45 * fr);
  col += vec3(1.0, 0.92, 0.96) * pow(max(dot(N, normalize(L1 + V)), 0.0), 70.0) * 0.85;
  // 上・左を向いた面取りの きわに 細い光(ふちが 立っているように見える)
  col += vec3(1.0, 0.9, 0.96) * pow(max(dot(N, normalize(vec3(-0.55, 0.8, 0.25))), 0.0), 12.0) * 0.55 * (1.0 - face);
  float sw = 1.0 - smoothstep(0.0, 0.16, abs((vO.x * 0.72 - vO.y * 0.5) / 460.0 - uSweep));
  col += vec3(1.0, 0.96, 0.98) * sw * 0.55 * max(N.z, 0.15);
  float a = uAlpha;
  if (uFlat > 0.0) { // 糸: 自分で光る。通り過ぎた所は うすく、先のほうだけ こく
    col = mix(col, base * (0.86 + 0.34 * d1) + vec3(0.12) * fr, uFlat);
    a *= mix(0.3, 1.0, smoothstep(uHead - 620.0, uHead - 120.0, vT));
  }
  // 色は 0〜1 におさめてから 透明さをかける(はみ出したままだと iPhone で 水色の点になる)
  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}`;
const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

// 形を作るのは 少し時間がかかるので、1回作ったら覚えておく(動きと 止まった絵で 同じものを使う)
let GEO = null;
function geometry(data) {
  if (GEO) return GEO;
  const thread = threadPath();
  GEO = { bands: [buildBand(outlineOf(data.OUTER, data.BOX)), buildBand(outlineOf(data.INNER, data.BOX))], thread, tube: buildTube(thread) };
  return GEO;
}

/** 立体を描く道具を作る。出せない端末では null */
export function createLogo3D(canvas, data) {
  let gl = null;
  try { gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); } catch { gl = null; }
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const U = {};
  for (const n of ["uModel", "uView", "uCam", "uD", "uNF", "uZS", "uTop", "uBot", "uYR", "uAlpha", "uSweep", "uFlat", "uHead"]) U[n] = gl.getUniformLocation(prog, n);
  const A = { pos: gl.getAttribLocation(prog, "aPos"), nor: gl.getAttribLocation(prog, "aNor"), t: gl.getAttribLocation(prog, "aT") };
  let geo;
  try { geo = geometry(data); } catch { return null; }
  const { bands, tube, thread } = geo;
  const mk = (arr) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return { b, n: arr.length / 7 }; };
  const bufs = bands.map(mk), tbuf = mk(tube.data);
  const top = hex(data.TOP), bot = hex(data.BOTTOM);
  const bind = (buf) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.b);
    gl.enableVertexAttribArray(A.pos); gl.vertexAttribPointer(A.pos, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(A.nor); gl.vertexAttribPointer(A.nor, 3, gl.FLOAT, false, 28, 12);
    if (A.t >= 0) { gl.enableVertexAttribArray(A.t); gl.vertexAttribPointer(A.t, 1, gl.FLOAT, false, 28, 24); }
  };
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  /** 1コマ描く。st = frameState / restState が返すもの */
  function draw(st) {
    const W = canvas.width, H = canvas.height;
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const view = mul(rotX(st.pitch), mul(rotY(st.yaw), trans(-st.focus[0], -st.focus[1], -st.focus[2])));
    gl.uniformMatrix4fv(U.uView, false, new Float32Array(view));
    gl.uniform4f(U.uCam, (st.s * 2) / W, (st.s * 2) / H, (st.cx / W) * 2 - 1, 1 - (st.cy / H) * 2);
    gl.uniform1f(U.uD, FOCAL); gl.uniform2f(U.uNF, 40, FOCAL + 7000);
    gl.uniform2f(U.uYR, -data.BOX.h / 2, data.BOX.h / 2);
    gl.uniform1f(U.uSweep, st.sweep);
    // 帯
    gl.uniform3fv(U.uTop, top); gl.uniform3fv(U.uBot, bot); gl.uniform1f(U.uFlat, 0); gl.uniform1f(U.uHead, 0);
    for (let i = 0; i < 2; i++) {
      const b = st.bands[i];
      if (b.alpha <= 0.002) continue;
      gl.uniformMatrix4fv(U.uModel, false, new Float32Array(b.m)); gl.uniform1f(U.uZS, b.zs); gl.uniform1f(U.uAlpha, b.alpha);
      bind(bufs[i]); gl.drawArrays(gl.TRIANGLES, 0, bufs[i].n);
    }
    // 糸
    if (st.thread && st.thread.alpha > 0.002) {
      gl.uniformMatrix4fv(U.uModel, false, new Float32Array(ident())); gl.uniform1f(U.uZS, 1); gl.uniform1f(U.uAlpha, st.thread.alpha);
      gl.uniform3fv(U.uTop, top); gl.uniform3fv(U.uBot, top); gl.uniform1f(U.uFlat, 0.8); gl.uniform1f(U.uHead, st.thread.head);
      let seg = 0; // 糸の先まで
      const cum = thread.cum;
      let lo = 0, hi = cum.length - 1;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] < st.thread.head) lo = mid; else hi = mid; }
      seg = st.thread.head >= thread.total ? cum.length - 1 : lo;
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); // 管の内側は描かない(すけたときに はしご模様が出ないように)
      bind(tbuf); gl.drawArrays(gl.TRIANGLES, 0, Math.max(0, seg) * tube.perSeg);
      gl.disable(gl.CULL_FACE);
    }
  }
  const pointAt = (d) => {
    const cum = thread.cum, pts = thread.pts;
    d = Math.min(Math.max(d, 0), thread.total);
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] < d) lo = mid; else hi = mid; }
    const t = (d - cum[lo]) / Math.max(1e-6, cum[hi] - cum[lo]);
    return [lerp(pts[lo][0], pts[hi][0], t), lerp(pts[lo][1], pts[hi][1], t), lerp(pts[lo][2], pts[hi][2], t)];
  };
  function dispose() { const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); }
  return { draw, dispose, pointAt, total: thread.total, ringLen: thread.ringLen };
}

// ---------------------------------------------------------------- 止まったときの形
const restModel = () => mul(rotX(REST.pitch), rotY(REST.yaw));
/** 止まったロゴ。cx,cy = ロゴのまん中を置く場所(px)、s = 1 あたり何 px か */
export function restState(s, cx, cy) {
  const m = restModel();
  return { s, cx, cy, yaw: 0, pitch: 0, focus: [0, 0, 0], sweep: 9, thread: null, bands: [{ m, zs: 1, alpha: 1 }, { m, zs: 1, alpha: 1 }] };
}

// ---------------------------------------------------------------- 出てくる動き(時間 → 1コマの形)
export const DURATION = { long: 5.9, short: 1.65 };
/**
 * el 秒目の形を返す。
 *   tg = { s, cx, cy }(最後にロゴが収まる大きさと場所・px)、vw/vh = 画面の大きさ(px)
 *   mem = コマをまたいで覚えておく入れ物({} を渡し続ける)
 */
export function frameState(L, el, short, vw, vh, tg, mem) {
  const sMin = Math.min(vw, vh);
  const rest = restModel();
  if (short) {
    // その日の2回目から: 輪はさっと消え、2本の帯が ひと回りして おさまる
    const lin = clamp01(el / DURATION.short);
    const k = easeOut(range(lin, 0, 0.86));
    const sWide = Math.min(tg.s, (0.9 * sMin) / (RING * 2 + ICON * 2));
    const z = easeInOut(range(lin, 0.1, 0.9));
    const spin = (1 - k) * PI * 2;
    return {
      s: lerp(sWide, tg.s, z), cx: lerp(vw / 2, tg.cx, z), cy: lerp(vh / 2, tg.cy, z), yaw: lerp(-0.5, 0, z), pitch: lerp(0.35, 0, z), focus: [0, 0, 0],
      sweep: lerp(-1.3, 1.3, range(lin, 0.62, 1)),
      thread: { head: L.total, alpha: 0.9 * (1 - range(lin, 0.25, 0.75)) },
      bands: [
        { m: mul(rest, mul(rotY(spin), scale(lerp(0.2, 1, easeOutBack(k))))), zs: lerp(0.1, 1, k), alpha: range(lin, 0, 0.15) },
        { m: mul(rest, mul(trans(0, 0, (1 - k) * 260), mul(rotX(-spin), scale(lerp(0.2, 1, easeOutBack(k)))))), zs: lerp(0.1, 1, k), alpha: range(lin, 0.05, 0.2) },
      ],
    };
  }
  const HOLD = 0.3;
  // 糸の先: 一定の速さで。最初だけ そっと動き出す
  const drawT = range(el, HOLD, HOLD + 4.0);
  const eased = drawT < 0.08 ? (drawT * drawT) / 0.16 : drawT - 0.04;
  const head = 60 + (eased / 0.96) * (L.total - 60);
  // カメラ: はじめは糸のすぐそば(画面いっぱいのピンク)→ 斜めから輪を追う → 正面へ
  const s0 = (1.7 * Math.max(vw, vh)) / (TUBE * 2);
  const sFollow = sMin / (RING * 0.92);
  const zIn = easeInOut(range(el, HOLD, HOLD + 1.8));
  const zOut = easeInOut(range(el, HOLD + 3.4, HOLD + 5.5));
  const s = zOut > 0 ? sFollow * Math.pow(tg.s / sFollow, zOut) : s0 * Math.pow(sFollow / s0, zIn);
  const behind = L.pointAt(Math.min(head, L.ringLen) - 30);
  let ang = Math.atan2(behind[1], behind[0]);
  if (mem.ang === undefined) mem.ang = ang;
  while (ang - mem.ang > PI) ang -= PI * 2;
  while (ang - mem.ang < -PI) ang += PI * 2;
  mem.ang = lerp(mem.ang, ang, 0.12);
  const orbit = [Math.cos(mem.ang) * RING * 0.8, Math.sin(mem.ang) * RING * 0.8, 0];
  const wIn = zOut > 0 ? 1 : clamp01((s0 / s - 1) / (s0 / sFollow - 1));
  // 糸が うずを巻いて まん中へ入るときは、カメラも 糸の先について まん中へ
  const inward = easeInOut(range(head, L.ringLen, L.total));
  const tip = L.pointAt(head - 30);
  const focus = [0, 1, 2].map((i) => lerp(lerp(lerp(behind[i], orbit[i], wIn), tip[i], inward), 0, zOut));
  const swing = easeInOut(range(el, HOLD + 0.6, HOLD + 3.6));
  const yaw = lerp(lerp(-0.2, -0.62, zIn), 0.5, swing) * (1 - zOut);
  const pitch = lerp(lerp(0.1, 0.42, zIn), 0.3, swing) * (1 - zOut);
  // 帯: 糸が まん中に着くころ、回りながら ふくらんで 組み上がる
  const k = easeOut(range(el, HOLD + 3.7, HOLD + 5.35));
  const grow = easeOutBack(range(el, HOLD + 3.7, HOLD + 5.0));
  const thick = easeInOut(range(el, HOLD + 4.0, HOLD + 5.2));
  const a = range(el, HOLD + 3.7, HOLD + 4.0);
  return {
    s, cx: lerp(vw / 2, tg.cx, zOut), cy: lerp(vh / 2, tg.cy, zOut), yaw, pitch, focus,
    sweep: lerp(-1.3, 1.3, range(el, HOLD + 4.9, DURATION.long)),
    thread: { head, alpha: 1 - range(el, HOLD + 4.5, HOLD + 5.4) },
    bands: [
      { m: mul(rest, mul(rotY((1 - k) * PI * 3), scale(lerp(0.06, 1, grow)))), zs: lerp(0.06, 1, thick), alpha: a },
      { m: mul(rest, mul(trans(0, 0, (1 - k) * 320), mul(rotZ((1 - k) * 1.2), mul(rotX(-(1 - k) * PI * 2.5), scale(lerp(0.06, 1, grow)))))), zs: lerp(0.06, 1, thick), alpha: a },
    ],
  };
}

/**
 * 止まった立体のロゴを、渡されたキャンバスに描く(ページに置いておく絵)。
 *   cssW, cssH = ロゴそのもの(余白なし)の 画面上の大きさ。キャンバスは 余白ぶん大きい
 *   shadowTarget(なくてもよい)= 影と にじむ光を描くキャンバス。ロゴの うしろに 同じ大きさで重ねる
 * 描けたら true。立体が出せない端末では false(呼ぶ側が 平らなロゴを出す)
 */
export function renderStill(target, data, cssW, cssH, dpr, shadowTarget) {
  if (!cssW || !cssH) return false;
  const gc = document.createElement("canvas");
  const W = Math.round(cssW * (1 + STILL_PAD.x * 2) * dpr), H = Math.round(cssH * (1 + STILL_PAD.y * 2) * dpr);
  gc.width = W; gc.height = H;
  const L = createLogo3D(gc, data);
  if (!L) return false;
  L.draw(restState((cssH / data.BOX.h) * dpr, W / 2, H / 2));
  target.width = W; target.height = H;
  const ctx = target.getContext("2d");
  if (!ctx) { L.dispose(); return false; }
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(gc, 0, 0);
  // 影(右下へ落ちる やわらかい影)と、うしろに にじむ ピンクの光。ロゴの絵の 形のまま
  const sctx = shadowTarget && shadowTarget.getContext("2d");
  if (sctx) {
    shadowTarget.width = W; shadowTarget.height = H;
    const lh = cssH * dpr, far = W * 4; // 絵は 画面の外に置き、影だけを 中に落とす
    sctx.clearRect(0, 0, W, H);
    sctx.shadowColor = "rgba(255, 46, 136, 0.42)"; sctx.shadowBlur = lh * 0.16; sctx.shadowOffsetX = far; sctx.shadowOffsetY = 0;
    sctx.drawImage(gc, -far, 0);
    sctx.shadowColor = "rgba(0, 0, 0, 0.62)"; sctx.shadowBlur = lh * 0.05; sctx.shadowOffsetX = far + lh * 0.022; sctx.shadowOffsetY = lh * 0.045;
    sctx.drawImage(gc, -far, 0);
  }
  L.dispose();
  return true;
}

/**
 * 出てくる動きを 画面いっぱいのキャンバスで流す。止める関数を返す。
 *   opt = { data, short, getTarget(): {left, top, width, height} | null, onDone(), onFail() }
 */
export function runIntro3D(canvas, opt) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let vw = 0, vh = 0;
  const resize = () => { vw = window.innerWidth; vh = window.innerHeight; canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr); };
  resize();
  const L = createLogo3D(canvas, opt.data);
  if (!L) { opt.onFail(); return () => {}; }
  window.addEventListener("resize", resize);
  const total = opt.short ? DURATION.short : DURATION.long;
  const mem = {};
  let raf = 0, t0 = 0, cancelled = false, first = true;
  const target = () => {
    const r = opt.getTarget();
    if (!r || !r.width) { const h = Math.min(vh * 0.2, 128); return { s: (h / opt.data.BOX.h) * dpr, cx: (vw / 2) * dpr, cy: vh * 0.34 * dpr }; }
    return { s: (r.height / opt.data.BOX.h) * dpr, cx: (r.left + r.width / 2) * dpr, cy: (r.top + r.height / 2) * dpr };
  };
  const frame = (now) => {
    const el = Math.min((now - t0) / 1000, total);
    L.draw(frameState(L, el, opt.short, canvas.width, canvas.height, target(), mem));
    if (first) { first = false; canvas.style.background = "transparent"; }
    if (el >= total) { opt.onDone(); return; }
    raf = requestAnimationFrame(frame);
  };
  const ready = (document.fonts && document.fonts.ready) || Promise.resolve();
  Promise.race([ready, new Promise((r) => setTimeout(r, 600))]).then(() => {
    if (cancelled) return;
    t0 = performance.now();
    raf = requestAnimationFrame(frame);
  });
  return () => { cancelled = true; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); L.dispose(); };
}
