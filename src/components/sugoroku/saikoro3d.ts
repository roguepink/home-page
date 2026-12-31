// お正月すごろくのカードの「動画を見る」ボタン(2027-01-01 ノブさん「動画を見るボタンを 3D で表現して。もう少し分かりやすく」)。
//   赤い塗りの台(正面に「動画を見る」)へ サイコロが転がってきて、赤い目の ▶ を こちらに向けて止まる。
//   外の部品なし(WebGL1)。動くのは 見えたときの2秒ほどと、さわったときだけ。止まったら 何も計算しない。
//   立体が使えない端末では null を返す(カードの側で 平らなボタンを出す)。
export type Saikoro = { play: () => void; hop: () => void; still: () => void; press: (on: boolean) => void; dispose: () => void };

const VS = `
attribute vec3 aP; attribute vec3 aN;
uniform mat4 uM; uniform mat4 uPV;
varying vec3 vN; varying vec3 vW; varying vec3 vP; varying vec3 vL;
void main(){ vec4 w = uM * vec4(aP, 1.0); vW = w.xyz; vN = mat3(uM) * aN; vP = aP; vL = aN; gl_Position = uPV * w; }`;

const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uT; uniform mat4 uM; uniform float uK; uniform vec3 uEye; uniform vec3 uH; uniform vec3 uDie;
varying vec3 vN; varying vec3 vW; varying vec3 vP; varying vec3 vL;
const vec3 KEY = vec3(-0.42, 0.72, 0.55);
vec3 env(vec3 r){
  vec3 c = mix(vec3(0.30, 0.13, 0.14), vec3(1.0, 0.86, 0.70), smoothstep(-0.35, 0.75, r.y));
  c += vec3(1.0, 0.95, 0.85) * smoothstep(0.86, 0.97, dot(r, normalize(KEY))) * 1.5;
  c += vec3(1.0, 0.75, 0.5) * smoothstep(0.80, 0.98, dot(r, normalize(vec3(0.8, 0.25, 0.5)))) * 0.5;
  return c;
}
float rr(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
// 角のまるい右向きの三角
float tri(vec2 p){ p.x += 0.045; p.y = abs(p.y); return max(-p.x - 0.17, dot(p - vec2(0.33, 0.0), normalize(vec2(0.56, 1.0)))) - 0.035; }
vec2 pip(vec2 p, float a){ return abs(p) - a; }
void main(){
  if (uK > 2.5) { // 地面の影
    float d = rr(vP.xz, vec2(1.42, 0.42), 0.3);
    gl_FragColor = vec4(0.08, 0.02, 0.05, 1.0) * 0.62 * (1.0 - smoothstep(-0.30, 0.42, d));
    return;
  }
  vec3 n = normalize(vN), v = normalize(uEye - vW), L = normalize(KEY);
  vec3 base; float gloss; float metal = 0.0; float occ = 1.0;
  if (uK < 0.5) { // 塗りの台
    base = vec3(0.80, 0.075, 0.10); gloss = 0.30;
    float front = step(0.75, vL.z), top = step(0.75, vL.y);
    float d = front > 0.5 ? rr(vP.xy, uH.xy, 0.12) : top > 0.5 ? rr(vP.xz, uH.xz, 0.12) : -1.0;
    float gold = smoothstep(-0.105, -0.095, d) * (1.0 - smoothstep(-0.062, -0.052, d));
    base = mix(base, vec3(1.0, 0.74, 0.26), gold); metal = gold;
    if (front > 0.5) {
      vec2 u = vec2(vP.x / 3.0 + 0.5, 0.5 - vP.y / 0.75);
      vec2 e = vec2(1.5 / 1024.0, 1.5 / 256.0);
      float ink = texture2D(uT, u).r;
      float gx = texture2D(uT, u + vec2(e.x, 0.0)).g - texture2D(uT, u - vec2(e.x, 0.0)).g;
      float gy = texture2D(uT, u + vec2(0.0, e.y)).g - texture2D(uT, u - vec2(0.0, e.y)).g;
      n = normalize(n + mat3(uM) * vec3(-gx, gy, 0.0) * 5.0);
      float sh = texture2D(uT, u + vec2(-0.006, -0.03)).g; // 字の落とす影
      base *= 1.0 - 0.55 * sh * (1.0 - ink);
      base = mix(base, vec3(1.0, 0.985, 0.94), ink); gloss = mix(gloss, 0.10, ink);
    }
    if (top > 0.5) { // サイコロの影
      float h = clamp(uDie.y, 0.0, 2.0);
      float s = rr(vP.xz - uDie.xz, vec2(0.40), 0.12);
      occ = 1.0 - (0.68 / (1.0 + h * 2.6)) * (1.0 - smoothstep(-0.10, 0.12 + h * 0.5, s));
    }
  } else { // サイコロ
    base = vec3(1.0, 0.975, 0.93); gloss = 0.14;
    vec3 q = vP / uH.x, a = abs(q); vec2 p; vec3 U, V; float f;
    if (a.z >= a.x && a.z >= a.y) { f = q.z > 0.0 ? 1.0 : 6.0; p = vec2(q.x * sign(q.z), q.y); U = vec3(sign(q.z), 0.0, 0.0); V = vec3(0.0, 1.0, 0.0); }
    else if (a.y >= a.x) { f = q.y > 0.0 ? 2.0 : 5.0; p = q.xz; U = vec3(1.0, 0.0, 0.0); V = vec3(0.0, 0.0, 1.0); }
    else { f = q.x > 0.0 ? 3.0 : 4.0; p = q.zy; U = vec3(0.0, 0.0, 1.0); V = vec3(0.0, 1.0, 0.0); }
    vec2 o = p; float r = 0.17; vec3 ink = vec3(0.10, 0.08, 0.13);
    if (f < 1.5) { r = 0.70; ink = vec3(0.90, 0.07, 0.11); }
    else {
      vec2 dg = p.x + p.y > 0.0 ? p - 0.46 : p + 0.46;
      vec2 four = vec2(p.x > 0.0 ? p.x - 0.46 : p.x + 0.46, p.y > 0.0 ? p.y - 0.46 : p.y + 0.46);
      if (f < 2.5) o = dg;
      else if (f < 3.5) o = dot(dg, dg) < dot(p, p) ? dg : p;
      else if (f < 4.5) o = four;
      else if (f < 5.5) o = dot(four, four) < dot(p, p) ? four : p;
      else { vec2 m = vec2(four.x, p.y); o = dot(four, four) < dot(m, m) ? four : m; }
    }
    float d = length(o), w = f < 1.5 ? 0.012 : 0.02;
    float in0 = 1.0 - smoothstep(r - w, r + w, d);
    vec3 dir = mat3(uM) * (U * o.x + V * o.y) / max(d, 0.001);
    float k = f < 1.5 ? 0.55 * smoothstep(0.80, 1.0, d / r) : 0.75 * d / r;
    n = normalize(n - dir * k * in0);
    base = mix(base, ink, in0); gloss = mix(gloss, 0.22, in0);
    if (f < 1.5) { float t = 1.0 - smoothstep(-0.012, 0.012, tri(p)); base = mix(base, vec3(1.0), t); gloss = mix(gloss, 0.06, t); }
    occ = 0.72 + 0.28 * smoothstep(-0.9, 0.2, (vW.y - uDie.x) / uH.x);
  }
  float dif = max(dot(n, L), 0.0), fre = pow(1.0 - max(dot(n, v), 0.0), 4.0);
  vec3 amb = mix(vec3(0.46, 0.34, 0.36), vec3(0.80, 0.74, 0.72), n.y * 0.5 + 0.5);
  vec3 e = env(reflect(-v, n));
  vec3 c = base * (amb * 0.72 + vec3(1.0, 0.93, 0.84) * dif * 0.62);
  c += e * (gloss * 0.42 + fre * 0.5) * (1.0 - metal);
  c = mix(c, base * e * 1.12 + base * 0.16, metal);
  gl_FragColor = vec4(min(c * occ, 1.0), 1.0);
}`;

type M4 = Float32Array;
const ident = (): M4 => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function mul(a: M4, b: M4): M4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
const chain = (...m: M4[]) => m.reduce(mul);
const trans = (x: number, y: number, z: number): M4 => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
const rotX = (a: number): M4 => { const m = ident(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; };
const rotY = (a: number): M4 => { const m = ident(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; };
const rotZ = (a: number): M4 => { const m = ident(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; };
function persp(fovy: number, asp: number, n: number, f: number): M4 {
  const t = 1 / Math.tan(fovy / 2), m = new Float32Array(16);
  m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = (2 * f * n) / (n - f);
  return m;
}

const BOX = [1.5, 0.4, 0.52]; // 台の大きさ(半分)
const D = 0.5; // サイコロの大きさ(半分)
const DR = 0.13; // サイコロの角のまるみ
const VIEW_W = 3.62; // 画面の横幅に入る広さ
const DIST = 11, PITCH = 0.3;
const BOX_AT = 0.875; // 台のまんなかの高さ(絵の上から何割か)
const YAW_BOX = -0.1, YAW_DIE = 0.3; // 止まったときの向き

// 角のまるい箱
function rbox(h: number[], r: number, seg: number) {
  const v: number[] = [], idx: number[] = [];
  const axis = (H: number) => {
    const a: number[] = [];
    for (let i = 0; i <= seg; i++) a.push(H - r + r * Math.tan((i / seg) * (Math.PI / 4)));
    return [...a.map((x) => -x).reverse(), ...a];
  };
  for (let f = 0; f < 6; f++) {
    const w = f >> 1, s = f & 1 ? -1 : 1, a = (w + 1) % 3, b = (w + 2) % 3;
    const A = axis(h[a]), B = axis(h[b]), base = v.length / 6;
    A.forEach((x) => B.forEach((y) => {
      const p = [0, 0, 0]; p[w] = h[w] * s; p[a] = x; p[b] = y;
      const q = p.map((c, i) => Math.max(-(h[i] - r), Math.min(h[i] - r, c)));
      const n = p.map((c, i) => c - q[i]), l = Math.hypot(n[0], n[1], n[2]);
      v.push(...q.map((c, i) => c + (n[i] / l) * r), ...n.map((c) => c / l));
    }));
    for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) {
      const k = base + i * B.length + j, m = k + B.length;
      idx.push(k, m, k + 1, k + 1, m, m + 1);
    }
  }
  return { v, idx };
}

// 「動画を見る」の字。赤 = 字の形、緑 = ぼかした字(ふくらみと影に使う)
function moji(font: string) {
  const W = 1024, H = 256, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#fff";
  g.font = `158px ${font}, sans-serif`;
  const m = g.measureText("動画を見る"), up = m.actualBoundingBoxAscent || 130, dn = m.actualBoundingBoxDescent || 20;
  g.fillText("動画を見る", W / 2, H / 2 + (up - dn) / 2, 860);
  const im = g.getImageData(0, 0, W, H), n = W * H;
  let a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = im.data[i * 4 + 3];
  const R = 4;
  const pass = (step: number, len: number, lines: number, jump: number) => {
    for (let y = 0; y < lines; y++) {
      const o = y * jump; let s = 0;
      for (let i = -R; i < len; i++) {
        if (i + R < len) s += a[o + (i + R) * step];
        if (i - R - 1 >= 0) s -= a[o + (i - R - 1) * step];
        if (i >= 0) b[o + i * step] = s / (2 * R + 1);
      }
    }
    [a, b] = [b, a];
  };
  for (let k = 0; k < 2; k++) { pass(1, W, H, W); pass(W, H, W, 1); }
  const out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { out[i * 4] = im.data[i * 4 + 3]; out[i * 4 + 1] = a[i]; out[i * 4 + 3] = 255; }
  return { W, H, out };
}

type Pose = { x: number; h: number; rx: number; ry: number; rz: number; dip: number; tilt: number };
const REST: Pose = { x: 0, h: 0, rx: 0, ry: 0, rz: 0, dip: 0, tilt: 0 };

export function makeSaikoro(canvas: HTMLCanvasElement, font: string): Saikoro | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pg = gl.createProgram()!;
  gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return null;
  gl.useProgram(pg);
  // 3つの形を 1つにまとめる: 台・サイコロ・地面の影
  const g1 = rbox(BOX, 0.07, 5), g2 = rbox([D, D, D], DR, 7);
  const g3 = { v: [-2.2, 0, -1.2, 0, 1, 0, 2.2, 0, -1.2, 0, 1, 0, -2.2, 0, 1.2, 0, 1, 0, 2.2, 0, 1.2, 0, 1, 0], idx: [0, 2, 1, 1, 2, 3] };
  const vs: number[] = [], ix: number[] = [];
  const part = [g1, g2, g3].map((g) => { const base = vs.length / 6, off = ix.length; g.v.forEach((x) => vs.push(x)); g.idx.forEach((i) => ix.push(i + base)); return { off, n: g.idx.length }; });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vs), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  ["aP", "aN"].forEach((name, i) => { const l = gl.getAttribLocation(pg, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, i * 12); });
  const u = (n: string) => gl.getUniformLocation(pg, n);
  const uM = u("uM"), uPV = u("uPV"), uK = u("uK"), uEye = u("uEye"), uH = u("uH"), uDie = u("uDie");
  const tex = gl.createTexture();
  const upload = () => {
    const m = moji(font);
    if (!m) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, m.W, m.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, m.out);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  upload();
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let raf = 0, dead = false, t0 = 0, mode: "roll" | "hop" | "" = "", pose = REST, push = 0, want = 0, before = 0;
  const draw = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const VH = (VIEW_W * h) / w, up = (0.5 - BOX_AT) * VH;
    gl.uniformMatrix4fv(uPV, false, chain(persp(2 * Math.atan(VH / 2 / DIST), w / h, 1, 40), trans(0, up, -DIST), rotX(PITCH)));
    const ey = -up * Math.cos(PITCH) + DIST * Math.sin(PITCH), ez = up * Math.sin(PITCH) + DIST * Math.cos(PITCH);
    gl.uniform3f(uEye, 0, ey, ez);
    const p = pose, y = p.dip - push * 0.13;
    const put = (k: number, m: M4) => { gl.uniform1f(uK, k); gl.uniformMatrix4fv(uM, false, m); gl.drawElements(gl.TRIANGLES, part[k > 2 ? 2 : k].n, gl.UNSIGNED_SHORT, part[k > 2 ? 2 : k].off * 2); };
    // 地面の影 → 台 → サイコロ
    gl.enable(gl.BLEND); gl.depthMask(false);
    put(3, chain(trans(0.05, -BOX[1] - 0.2, 0.1), rotY(YAW_BOX)));
    gl.disable(gl.BLEND); gl.depthMask(true);
    const box = chain(trans(0, y, 0), rotY(YAW_BOX), rotZ(p.tilt));
    gl.uniform3f(uH, BOX[0], BOX[1], BOX[2]); gl.uniform3f(uDie, p.x, p.h, 0);
    put(0, box);
    // 転がっている間も 角が台にめりこまないように、向きに合わせて高さを決める
    const R = chain(rotY(YAW_DIE + p.ry), rotZ(p.rz), rotX(p.rx));
    const ext = (D - DR) * (Math.abs(R[1]) + Math.abs(R[5]) + Math.abs(R[9])) + DR;
    const cy = BOX[1] + ext + p.h;
    const die = chain(box, trans(p.x, cy, 0), R);
    gl.uniform3f(uH, D, D, D); gl.uniform3f(uDie, die[13], 0, 0);
    put(1, die);
  };
  // はずみ: [はじまり, 長さ, 高さ]。落ちてくる → 3回はずむ
  const HITS = [[0.62, 0.46, 0.85], [1.08, 0.28, 0.26], [1.36, 0.16, 0.07]];
  const yure = (t: number, a: number) => (t < 0 ? 0 : -a * Math.exp(-7 * t) * Math.sin(19 * t));
  const roll = (t: number): Pose => {
    let h = 0;
    if (t < 0.62) h = 5.6 * (1 - (t / 0.62) ** 2);
    else HITS.forEach(([s, d, H]) => { const q = (t - s) / d; if (q >= 0 && q < 1) h = 4 * H * q * (1 - q); });
    const k = Math.min(t / 1.36, 1), e = 1 - (1 - k) ** 1.7; // 1.36秒で 向きがそろう
    const dip = yure(t - 0.62, 0.13) + yure(t - 1.08, 0.05);
    return { x: -1.05 * (1 - e), h, rx: -(1 - e) * Math.PI * 4, ry: -(1 - e) * 1.2, rz: (1 - e) * Math.PI * 2, dip, tilt: -yure(t - 0.62, 0.05) };
  };
  const hop = (t: number): Pose => {
    const q = Math.min(t / 0.62, 1), e = q * q * (3 - 2 * q), q2 = (t - 0.62) / 0.24;
    return { ...REST, h: q < 1 ? 4 * 0.95 * q * (1 - q) : q2 < 1 ? 4 * 0.09 * q2 * (1 - q2) : 0, rx: (1 - e) * -Math.PI * 2, dip: yure(t, 0.05) + yure(t - 0.62, 0.09), tilt: 0 };
  };
  const frame = (now: number) => {
    raf = 0;
    if (dead) return;
    const dt = Math.min((now - before) / 1000, 0.05); before = now;
    if (mode) {
      const t = (now - t0) / 1000;
      if (t > (mode === "roll" ? 2 : 1.4)) { mode = ""; pose = REST; } else pose = mode === "roll" ? roll(Math.max(t, 0)) : hop(Math.max(t, 0));
    }
    push += (want - push) * Math.min(1, dt * 26);
    if (Math.abs(want - push) < 0.01) push = want;
    draw();
    if (mode || push !== want) raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf && !dead) { before = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  const onLost = (e: Event) => { e.preventDefault(); dead = true; stop(); canvas.dispatchEvent(new Event("saikoro-lost")); };
  canvas.addEventListener("webglcontextlost", onLost);
  const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { if (!raf && !dead) draw(); });
  ro?.observe(canvas);
  if (document.fonts?.load) document.fonts.load(`100px ${font}`, "動画を見る").then(() => { if (dead) return; upload(); if (!raf) draw(); }, () => {});

  return {
    play() { mode = "roll"; t0 = performance.now(); go(); },
    hop() { if (!mode) { mode = "hop"; t0 = performance.now(); go(); } },
    still() { mode = ""; pose = REST; stop(); if (!dead) draw(); },
    press(on) { want = on ? 1 : 0; go(); },
    dispose() { dead = true; stop(); ro?.disconnect(); canvas.removeEventListener("webglcontextlost", onLost); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
