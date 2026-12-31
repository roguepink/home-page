// 居酒屋ノブ「プレオープン」のカードに下げる 立体の赤ちょうちん(2026-12-31)。
//   外の部品なし(WebGL1)・ごく軽い。動くのは 見えたときの 4秒と さわったときだけ。止まったら 何も計算しない。
//   おもては「ノブ」、うらは「今夜十時」。くるっと回って 明かりがつき、おもてを向いて止まる。
//   立体が使えない端末では null を返す(カードは ちょうちんなしで そのまま見られる)。
export type Chochin = { play: (full: boolean) => void; still: () => void; dark: () => void; dispose: () => void };

const VS = `
attribute vec3 aP; attribute vec3 aN; attribute vec2 aU; attribute float aK;
uniform mat4 uM; uniform mat4 uPV;
varying vec3 vN; varying vec2 vU; varying float vK; varying vec3 vW;
void main(){ vec4 w = uM * vec4(aP, 1.0); vW = w.xyz; vN = mat3(uM) * aN; vU = aU; vK = aK; gl_Position = uPV * w; }`;

const FS = `
precision mediump float;
uniform sampler2D uT; uniform float uOn; uniform vec3 uEye;
varying vec3 vN; varying vec2 vU; varying float vK; varying vec3 vW;
void main(){
  vec3 n = normalize(vN);
  vec3 v = normalize(uEye - vW);
  float ndv = max(dot(n, v), 0.0);
  vec3 L = normalize(vec3(-0.45, 0.6, 0.65));
  float dif = max(dot(n, L), 0.0);
  if (vK > 0.5) {
    float sp = pow(max(dot(reflect(-L, n), v), 0.0), 22.0);
    vec3 k = vec3(0.11, 0.08, 0.07) * (0.5 + 0.9 * dif) + vec3(0.95, 0.72, 0.42) * (sp * 0.6 + pow(1.0 - ndv, 2.0) * 0.16) + vec3(0.5, 0.17, 0.05) * uOn * 0.25;
    gl_FragColor = vec4(k, 1.0);
    return;
  }
  float ridge = pow(0.5 + 0.5 * cos(vU.y * 106.8), 6.0);
  float ink = texture2D(uT, vU).a;
  float yy = vU.y * 2.0 - 1.0;
  vec3 off = vec3(0.50, 0.085, 0.065) * (0.32 + 0.8 * dif);
  float glow = (0.6 + 0.4 * pow(ndv, 1.3)) * (1.0 - 0.32 * yy * yy);
  vec3 on = mix(vec3(0.78, 0.09, 0.05), vec3(1.0, 0.45, 0.17), glow * glow) * (0.5 + 0.66 * glow);
  vec3 c = mix(off, on, uOn);
  c *= 1.0 - 0.24 * ridge;
  c = mix(c, vec3(0.045, 0.02, 0.02) + 0.05 * c, ink * 0.95);
  c += vec3(1.0, 0.5, 0.2) * pow(1.0 - ndv, 3.0) * 0.22 * uOn;
  gl_FragColor = vec4(c, 1.0);
}`;

type M4 = Float32Array;
const ident = (): M4 => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function mul(a: M4, b: M4): M4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
const trans = (x: number, y: number, z: number): M4 => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
const rotY = (a: number): M4 => { const m = ident(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; };
const rotZ = (a: number): M4 => { const m = ident(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; };
function persp(fovy: number, asp: number, n: number, f: number): M4 {
  const t = 1 / Math.tan(fovy / 2), m = new Float32Array(16);
  m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = (2 * f * n) / (n - f);
  return m;
}

const VIEW_H = 3.6; // 画面の高さ(ちょうちんの本体は 高さ 2)
const DIST = 9;
const HANG = 2.12; // つるす点から ちょうちんの中心まで
const REST = -0.4; // 止まったときの向き(おもての「ノブ」が 少しだけ横を向く)
const A = 0.68, B = 1.02, Y1 = 0.86, RC = 0.375, YC = 0.99;

function build() {
  const v: number[] = [], idx: number[] = [];
  const NS = 48;
  // rings: [半径, 高さ, 法線の横, 法線の縦, 絵の縦の位置]
  const lathe = (rings: number[][], kind: number) => {
    const base = v.length / 9;
    rings.forEach(([r, y, nr, ny, tv]) => {
      for (let s = 0; s <= NS; s++) {
        const u = s / NS, a = (u - 0.5) * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a);
        v.push(r * sn, y, r * cs, nr * sn, ny, nr * cs, u, tv, kind);
      }
    });
    for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < NS; s++) {
      const p = base + i * (NS + 1) + s, q = p + NS + 1;
      idx.push(p, q, p + 1, p + 1, q, q + 1);
    }
  };
  const body: number[][] = [];
  const NY = 30;
  for (let i = 0; i <= NY; i++) {
    const y = Y1 - (2 * Y1 * i) / NY, k = Math.sqrt(1 - (y / B) * (y / B)), r = A * k, d = (A * y) / (B * B * k), l = Math.hypot(1, d);
    body.push([r, y, 1 / l, d / l, i / NY]);
  }
  lathe(body, 0);
  lathe([[RC, Y1 - 0.02, 1, 0, 0], [RC, YC, 1, 0, 0]], 1);
  lathe([[RC, YC, 0, 1, 0], [0.02, YC, 0, 1, 0]], 1);
  lathe([[RC, -Y1 + 0.02, 1, 0, 0], [RC, -YC, 1, 0, 0]], 1);
  lathe([[RC, -YC, 0, -1, 0], [0.02, -YC, 0, -1, 0]], 1);
  lathe([[0.016, YC, 1, 0, 0], [0.016, HANG + 0.1, 1, 0, 0]], 1);
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}

function moji(font: string) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const g = c.getContext("2d");
  if (!g) return c;
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000";
  const put = (t: string, x: number, y: number, px: number) => {
    g.save(); g.translate(x, y); g.scale(0.8, 1); // まわりの長さのほうが長いので、横を少しつめて描く
    g.font = `${px}px ${font}, serif`; g.fillText(t, 0, 0); g.restore();
  };
  put("ノ", 512, 158, 196); put("ブ", 512, 356, 196);
  [0, 1024].forEach((x) => ["今", "夜", "十", "時"].forEach((t, i) => put(t, x, 82 + i * 116, 108)));
  return c;
}

export function makeChochin(canvas: HTMLCanvasElement, font: string): Chochin | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pg = gl.createProgram()!;
  gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return null;
  gl.useProgram(pg);
  const geo = build();
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, geo.v, gl.STATIC_DRAW);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.idx, gl.STATIC_DRAW);
  const at = (name: string, n: number, off: number) => { const l = gl.getAttribLocation(pg, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 36, off); };
  at("aP", 3, 0); at("aN", 3, 12); at("aU", 2, 24); at("aK", 1, 32);
  const uM = gl.getUniformLocation(pg, "uM"), uPV = gl.getUniformLocation(pg, "uPV"), uOn = gl.getUniformLocation(pg, "uOn"), uEye = gl.getUniformLocation(pg, "uEye");
  const tex = gl.createTexture();
  const upload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, moji(font));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  upload();
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.uniform3f(uEye, 0, 0, DIST);

  let raf = 0, dead = false, t0 = 0, full = false, last = { spin: REST, swing: 0, on: 1 };
  const draw = (spin: number, swing: number, on: number) => {
    last = { spin, swing, on };
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(uPV, false, mul(persp(2 * Math.atan(VIEW_H / 2 / DIST), w / h, 1, 30), trans(0, 0, -DIST)));
    gl.uniformMatrix4fv(uM, false, mul(mul(mul(trans(0, VIEW_H / 2, 0), rotZ(swing)), trans(0, -HANG, 0)), rotY(spin)));
    gl.uniform1f(uOn, on);
    gl.drawElements(gl.TRIANGLES, geo.idx.length, gl.UNSIGNED_SHORT, 0);
  };
  const flick = (t: number) => (t < 0.25 ? 0 : t < 0.4 ? 0.7 : t < 0.55 ? 0.2 : t < 0.7 ? 0.9 : t < 0.8 ? 0.5 : Math.min(1, 0.5 + (t - 0.8) * 1.4));
  const frame = (now: number) => {
    if (dead) return;
    const t = (now - t0) / 1000, dur = full ? 4.2 : 2.8;
    if (t >= dur) { raf = 0; draw(REST, 0, 1); return; }
    const e = 1 - Math.pow(1 - Math.min(t / (dur - 0.7), 1), 3);
    draw(REST - (1 - e) * Math.PI * (full ? 3 : 2), (full ? 0.12 : 0.085) * Math.exp(-1.05 * t) * Math.sin(4.6 * t), full ? flick(t) : 1);
    raf = requestAnimationFrame(frame);
  };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  const onLost = (e: Event) => { e.preventDefault(); stop(); canvas.style.visibility = "hidden"; };
  canvas.addEventListener("webglcontextlost", onLost);
  const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { if (!raf && !dead) draw(last.spin, last.swing, last.on); });
  ro?.observe(canvas);
  // 筆の字が読みこめたら、字を描きなおす
  const fonts = document.fonts;
  if (fonts?.load) Promise.all([fonts.load(`100px ${font}`, "ノブ今夜十時")]).then(() => { if (dead || gl.isContextLost()) return; upload(); if (!raf) draw(last.spin, last.swing, last.on); }, () => {});

  return {
    play(f) { if (dead) return; stop(); full = f; t0 = performance.now(); raf = requestAnimationFrame(frame); },
    still() { stop(); draw(REST, 0, 1); },
    dark() { stop(); draw(REST - Math.PI * 3, 0, 0); },
    dispose() { dead = true; stop(); ro?.disconnect(); canvas.removeEventListener("webglcontextlost", onLost); },
  };
}
