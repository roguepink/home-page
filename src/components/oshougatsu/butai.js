// お正月版の「舞台」の絵の具(2026-12-27)。形と動きは いつものロゴ(intro/stage3d.js)のまま、色と柄と うしろの景色だけ差しかえる。
//   夜明け前の空 → 紅白金の R の枠のトンネル → 初日の出(富士山の上から) → 紅(麻の葉の柄)と 白(青海波の柄)の R・ふちは金・横は松の緑
//   止まった絵は、富士山と初日の出の前に立つ ロゴ。ページの地(和紙の色)に そのまま つながる
import { kit } from "@/components/intro/stage3d";
const { HEAD, SDF, f, sdfGLSL, OUTER, INNER, DEPTH, BEVEL, FLOOR, WT, range, smooth } = kit;

const KYOTSU = `
float hash(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 e = b - a, w = p - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0)); }
// 麻の葉: 三角の ます目 + まん中から角への線。線までの距離
float asanoha(vec2 p){
  vec2 q = vec2(p.x - p.y * 0.57735, p.y * 1.1547), fr = fract(q); vec2 a = vec2(0.0), b = vec2(1.0, 0.0), c = vec2(0.5, 0.8660);
  vec2 l = vec2(fr.x + fr.y * 0.5, fr.y * 0.8660); if (fr.x + fr.y > 1.0) a = vec2(1.5, 0.8660);
  vec2 m = (a + b + c) / 3.0;
  return min(min(min(seg(l, a, b), seg(l, b, c)), seg(l, c, a)), min(min(seg(l, m, a), seg(l, m, b)), seg(l, m, c)));
}
// 青海波: 重なった波の輪。線までの距離
float seigaiha(vec2 p){
  float r0 = floor(p.y * 2.0) - 1.0; 
  for (int i = 0; i < 4; i++) { float r = r0 + float(i) - 0.0; float ox = mod(r, 2.0); vec2 c = vec2(floor((p.x - ox) * 0.5 + 0.5) * 2.0 + ox, r * 0.5); float d = length(p - c);
    if (d < 1.0) return min(min(abs(d - 0.97), abs(d - 0.66)), abs(d - 0.35)); }
  return 1.0;
}
`;
// 写りこむ部屋: 朝の空。上は明るい障子の光、地平は金、下は朱
const ENV = KYOTSU + `
uniform float uLight; uniform float uFlash;
float bx(vec3 r, vec3 d, vec3 u, vec3 v, float a, float b, float s){
  float t = dot(r, d); if (t < 0.02) return 0.0; vec2 q = abs(vec2(dot(r, u), dot(r, v)) / t);
  return (1.0 - smoothstep(a - s, a + s, q.x)) * (1.0 - smoothstep(b - s, b + s, q.y)); }
vec3 room(vec3 r, float s){
  float c = cos(uLight), n = sin(uLight); r = vec3(c * r.x + n * r.z, r.y, -n * r.x + c * r.z);
  vec3 col = mix(vec3(0.16, 0.05, 0.03), vec3(0.62, 0.50, 0.36), smoothstep(-0.6, 0.9, r.y));
  col += vec3(1.0, 0.62, 0.22) * exp(-pow((r.y + 0.05) * 4.0, 2.0)) * 0.55;
  col += vec3(1.0, 0.97, 0.90) * 3.0 * bx(r, normalize(vec3(-0.30, 0.86, 0.42)), normalize(vec3(1.0, 0.35, 0.0)), normalize(vec3(0.0, -0.44, 0.9)), 0.95, 0.42, 0.06 + s);
  col += vec3(1.0, 0.92, 0.78) * 3.2 * bx(r, normalize(vec3(-0.92, 0.10, 0.38)), normalize(vec3(0.38, 0.0, 0.92)), vec3(0.0, 1.0, 0.0), 0.16, 1.1, 0.04 + s);
  col += vec3(0.86, 0.92, 1.0) * 2.0 * bx(r, normalize(vec3(0.94, 0.05, 0.34)), normalize(vec3(-0.34, 0.0, 0.94)), vec3(0.0, 1.0, 0.0), 0.10, 0.9, 0.04 + s);
  return col * (1.0 + uFlash);
}
// base = 色、k = 金属らしさ(金 1、漆 0)
vec3 nuri(vec3 N, vec3 V, vec3 P, vec3 base, float k){
  vec3 R = normalize(reflect(-V, N) + P * vec3(0.00125, 0.0011, 0.0));
  float fr = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0), li = max(dot(N, normalize(vec3(-0.35, 0.72, 0.60))), 0.0);
  vec3 metal = room(R, 0.06) * (base + (1.0 - base) * fr) + base * (0.10 + 0.20 * li);
  vec3 urushi = base * (0.50 + 0.68 * li) + room(R, 0.02) * (0.045 + 0.6 * fr);
  return mix(urushi, metal, k);
}
const vec3 KIN = vec3(1.0, 0.66, 0.24), BENI = vec3(0.70, 0.012, 0.030), SHIRO = vec3(1.0, 0.97, 0.92), MATSU = vec3(0.015, 0.20, 0.085);
vec3 tone(vec3 c){ c *= 0.95; c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }
`;

const band = HEAD + SDF + sdfGLSL("so", OUTER) + sdfGLSL("si", INNER) + ENV + `
in vec3 vN; in vec3 vP; in vec3 vO; out vec4 o;
uniform mat4 uM; uniform float uD; uniform int uWhich; uniform float uFill; uniform float uGain; uniform int uSS;
vec3 band(vec2 p){ return uWhich == 0 ? so(p) : si(p); }
vec3 face(vec2 xy, vec3 n0, vec3 V, float aa){
  vec3 m = band(xy); float d = sqrt(m.z), sg = sign(vO.z);
  vec2 g2 = -m.xy / max(d, 1e-3);
  float ok = smoothstep(0.1, 0.8, d), th = mix(1.0, 0.80, smoothstep(0.0, 1.6, d));
  vec3 n = normalize(mix(n0, mat3(uM) * vec3(g2 * sin(th), cos(th) * sg), ok));
  vec3 n2 = normalize(mat3(uM) * vec3(g2 * 0.15, 0.989 * sg));
  float roof = smoothstep(${f(BEVEL)} - 0.7 * aa, ${f(BEVEL)} + 0.7 * aa, d);
  vec3 edge = nuri(n, V, vP, KIN, 1.0);
  // 柄: 紅の帯は 麻の葉、白の帯は 青海波。金の線で入れる(蒔絵のように)
  float line, w;
  if (uWhich == 0) { line = asanoha(xy / 31.0) * 31.0; w = 0.75; } else { line = seigaiha(xy / 15.5) * 15.5; w = 0.62; }
  float kira = 1.0 - smoothstep(w - 0.6 * aa, w + 0.8 * aa + 0.12, line);
  vec3 base = uWhich == 0 ? BENI : SHIRO;
  vec3 top = mix(nuri(n2, V, vP, base, 0.0), nuri(n2, V, vP, uWhich == 0 ? KIN : vec3(0.05, 0.36, 0.16), uWhich == 0 ? 0.85 : 0.0), kira * (uWhich == 0 ? 0.92 : 0.46));
  vec3 c = mix(edge, top, roof);
  c += vec3(1.0, 0.85, 0.55) * exp(-pow((d - ${f(BEVEL)}) / (0.6 + 0.5 * aa), 2.0)) * 0.35;
  return c;
}
void main(){
  float d = sqrt(band(vO.xy).z), aa = max(fwidth(d), 0.05); vec2 ex = dFdx(vO.xy), ey = dFdy(vO.xy);
  if (d > uFill) discard;
  vec3 n = normalize(vN), V = normalize(vec3(0.0, 0.0, uD) - vP), c;
  float hz = ${f(DEPTH / 2)}, side = step(abs(vO.z), hz - ${f(BEVEL)} - 0.01);
  if (side > 0.5) { c = nuri(n, V, vP, MATSU, 0.0); float k = (vO.z + hz) / (2.0 * hz); c *= mix(0.55, 1.0, k); }
  else if (uSS < 2) c = face(vO.xy, n, V, aa);
  else {
    c = tone(face(vO.xy + ex * 0.125 + ey * 0.375, n, V, aa)) + tone(face(vO.xy - ex * 0.125 - ey * 0.375, n, V, aa)) + tone(face(vO.xy + ex * 0.375 - ey * 0.125, n, V, aa)) + tone(face(vO.xy - ex * 0.375 + ey * 0.125, n, V, aa));
    o = vec4(c * 0.25 * uGain, 1.0); return;
  }
  float hot = exp(-(uFill - d) * 0.42) * (1.0 - smoothstep(34.0, 42.0, uFill));
  c += vec3(1.0, 0.75, 0.30) * hot * 1.6;
  o = vec4(tone(c) * uGain, 1.0);
}`;

// トンネルの枠: 紅・白・金 が 順番に来る
const line = HEAD + `in vec3 vP; out vec4 o; uniform float uA; uniform float uD; uniform float uIro;
void main(){ float fog = exp(min(vP.z, 0.0) / 1500.0), near = smoothstep(uD - 20.0, uD - 160.0, vP.z), k = mod(uIro, 3.0);
  vec3 c = k < 0.5 ? vec3(1.0, 0.13, 0.12) : k < 1.5 ? vec3(1.0, 0.95, 0.88) : vec3(1.0, 0.70, 0.22); o = vec4(c * uA * fog * near, 0.0); }`;

// うしろの景色: 金の空・初日の出・富士山・すやり霞・しずかな水面
const bg = HEAD + KYOTSU + `
in vec2 uv; out vec4 o; uniform vec4 uV; uniform vec2 uRes; uniform float uFloor; uniform float uPulse; uniform float uAsa; uniform float uT; uniform sampler2D uRef;
const float FL = ${f(FLOOR)};
float noise1(float x){ float i = floor(x), t = fract(x); t = t * t * (3.0 - 2.0 * t); return mix(h21(vec2(i, 7.0)), h21(vec2(i + 1.0, 7.0)), t); }
float fujiY(float x){ float a = abs(x); return 330.0 + (noise1(x * 0.11) - 0.5) * 7.0 * smoothstep(60.0, 20.0, a) - 640.0 * (1.0 - exp(-max(a - 26.0, 0.0) / 570.0)); } // すそが ゆるく広がる
// 霞: 横に長い 丸い帯
float kasumi(vec2 p, vec2 c, float w, float h){ vec2 q = abs(p - c) - vec2(w - h, 0.0); return length(vec2(max(q.x, 0.0), q.y)) - h; }
vec3 sky(vec2 p, float aa){
  float y = clamp((p.y - FL) / 760.0, 0.0, 1.0);
  vec3 night = mix(vec3(0.13, 0.10, 0.26), vec3(0.030, 0.040, 0.120), smoothstep(0.0, 0.7, y));
  vec3 asayake = mix(vec3(0.98, 0.52, 0.30), vec3(0.42, 0.24, 0.46), smoothstep(0.0, 0.8, y));
  vec3 day = mix(vec3(1.0, 0.905, 0.72), vec3(0.984, 0.945, 0.862), smoothstep(0.25, 1.0, y));
  vec3 c = mix(night, asayake, smoothstep(0.0, 0.45, uAsa)); c = mix(c, day, smoothstep(0.40, 1.0, uAsa));
  // 星
  vec2 g = floor(p / 34.0), q = fract(p / 34.0) - 0.5; float r = h21(g);
  c += vec3(1.0, 0.95, 0.85) * step(0.80, r) * smoothstep(1.7 + aa, 0.4, length((q - (vec2(h21(g + 3.1), h21(g + 9.7)) - 0.5) * 0.7) * 34.0)) * (1.0 - smoothstep(0.0, 0.4, uAsa)) * 0.8;
  // 初日の出
  vec2 s = p - vec2(0.0, mix(150.0, 352.0, smoothstep(0.10, 0.95, uAsa))); float d = length(s), on = smoothstep(0.05, 0.3, uAsa);
  // ★ 放射状の光のすじは描かない(旭日旗に見えて、海外の人をふくめて いやな思いをさせることがある)。まるく にじむ光だけ
  c = mix(c, mix(vec3(1.0, 0.70, 0.36), vec3(1.0, 0.80, 0.50), smoothstep(0.3, 1.0, uAsa)), on * 0.62 * exp(-d / 210.0));
  c += vec3(1.0, 0.62, 0.30) * exp(-max(d - 104.0, 0.0) / 60.0) * 0.30 * on * (1.0 + uPulse);
  c = mix(c, mix(vec3(0.91, 0.20, 0.13), vec3(0.86, 0.13, 0.11), smoothstep(60.0, -90.0, s.y)), on * (1.0 - smoothstep(104.0 - aa, 104.0 + aa, d)));
  // 富士山
  float fy = fujiY(p.x), inF = smoothstep(-aa, aa, fy - p.y), dep = clamp((330.0 - p.y) / 560.0, 0.0, 1.0);
  vec3 ao = mix(vec3(0.20, 0.32, 0.56), vec3(0.42, 0.58, 0.76), smoothstep(0.1, 1.0, dep)); ao = mix(vec3(0.055, 0.065, 0.17), ao, smoothstep(0.15, 0.9, uAsa));
  float ridge = noise1(p.x * 0.055) * 0.55 + noise1(p.x * 0.16 + 4.0) * 0.45;   // 雪の すじ
  float yuki = smoothstep(-aa, aa, p.y - (248.0 - 74.0 * ridge));
  vec3 sn = mix(vec3(0.30, 0.30, 0.48), mix(vec3(0.90, 0.92, 0.97), vec3(1.0, 0.992, 0.97), smoothstep(-2.0, 2.0, -p.x + 8.0 + (noise1(p.y * 0.09) - 0.5) * 46.0)), smoothstep(0.2, 0.9, uAsa));
  c = mix(c, mix(ao, sn, yuki), inF);
  // 山すその もや
  c = mix(c, mix(asayake, vec3(1.0, 0.925, 0.79), smoothstep(0.4, 1.0, uAsa)), smoothstep(0.1, 0.7, uAsa) * 0.90 * exp(-pow(max(p.y - FL, 0.0) / 78.0, 2.0)));
  // すやり霞(金)
  float ks = smoothstep(0.45, 1.0, uAsa), sl = (1.0 - ks) * 130.0;
  float k = min(min(kasumi(p, vec2(-330.0 - sl, 150.0), 190.0, 17.0), kasumi(p, vec2(-420.0 - sl, 112.0), 210.0, 21.0)), min(min(kasumi(p, vec2(340.0 + sl, 60.0), 175.0, 17.0), kasumi(p, vec2(400.0 + sl, 20.0), 215.0, 21.0)), min(kasumi(p, vec2(-390.0 - sl, -96.0), 220.0, 18.0), kasumi(p, vec2(320.0 + sl, 392.0), 130.0, 15.0))));
  float kin = 0.5 + 0.5 * h21(floor(p / 9.0));
  vec3 kc = mix(vec3(0.93, 0.72, 0.33), vec3(0.985, 0.835, 0.50), kin * 0.55 + 0.45 * smoothstep(-20.0, 0.0, k));
  c = mix(c, kc, (1.0 - smoothstep(-aa, aa, k)) * ks * 0.92);
  c = mix(c, vec3(0.80, 0.55, 0.20), (1.0 - smoothstep(0.6, 0.6 + aa * 1.6, abs(k + 1.0))) * ks * 0.7);
  return c;
}
void main(){
  vec2 p = (gl_FragCoord.xy - uV.xy) / uV.z; float aa = 0.8 / uV.z;
  vec3 c;
  if (p.y > FL) c = sky(p, aa);
  else {
    float dy = FL - p.y, wob = sin(dy * 0.42 + sin(p.x * 0.03) * 1.5) * min(dy * 0.05, 3.0);
    c = sky(vec2(p.x + wob, 2.0 * FL - p.y + dy * 0.35), aa * 3.0);
    vec3 washi = vec3(0.984, 0.961, 0.910);                           // ページの地の色 #fbf5e8
    vec3 r = vec3(0.0); float al = 0.0, a0 = hash(gl_FragCoord.xy) * 6.2832, rad = (0.5 + dy * 0.05) * uV.z;
    for (int i = 0; i < 12; i++) { float fi = float(i) + 0.5, a = a0 + fi * 2.39996, q = sqrt(fi / 12.0) * rad; vec4 t = texture(uRef, (gl_FragCoord.xy + vec2(cos(a) * 0.7 * q + wob * uV.z, sin(a) * q)) / uRes); r += t.rgb; al += t.a; }
    r /= 12.0; al /= 12.0;
    c = mix(c, r / max(al, 0.01), al * 0.62 * exp(-dy / 70.0) * uFloor);
    c = mix(c, washi, smoothstep(0.35, 1.0, uAsa) * (1.0 - 0.72 * exp(-dy / 46.0)));
    float hik = smoothstep(0.80, 0.98, sin(dy * 0.9 + p.x * 0.01) * 0.5 + 0.5) * smoothstep(0.35, 0.65, noise1(p.x * 0.03 + dy * 0.7));
    c += vec3(1.0, 0.9, 0.7) * hik * 0.16 * exp(-dy / 60.0) * uAsa;
    c *= 1.0 - 0.38 * exp(-pow(dy / 6.0, 2.0)) * (1.0 - smoothstep(215.0, 250.0, abs(p.x))) * uFloor;
  }
  // 金ぱく: ひらひら落ちて、止まる
  float ha = smoothstep(0.35, 0.7, uAsa);
  if (ha > 0.0) for (int i = 0; i < 2; i++) { float sz = i == 0 ? 74.0 : 116.0; vec2 q = p + vec2(sin(uT * 1.3 + p.y * 0.01) * 10.0, uT * (i == 0 ? 60.0 : 84.0)); vec2 g = floor(q / sz); float r = h21(g + float(i) * 17.0);
    if (r > 0.72) { vec2 l = (fract(q / sz) - 0.5 - (vec2(h21(g + 5.0), h21(g + 11.0)) - 0.5) * 0.7) * sz; float t = r * 40.0 + uT * 2.2, cs = cos(t), sn = sin(t); l = mat2(cs, sn, -sn, cs) * l; l.y /= 0.35 + 0.65 * abs(sin(t * 1.7));
      float e = max(abs(l.x), abs(l.y)) - (i == 0 ? 3.0 : 4.4); c = mix(c, r > 0.86 ? vec3(0.87, 0.60, 0.20) : vec3(0.98, 0.80, 0.42), (1.0 - smoothstep(-aa, aa, e)) * ha * 0.95 * smoothstep(-330.0, -200.0, p.y)); } }
  o = vec4(c + (hash(gl_FragCoord.xy + 7.0) - 0.5) / 255.0, 1.0);
}`;

const word = HEAD + ENV + `
in vec2 uv; in vec2 q; out vec4 o; uniform sampler2D uT; uniform float uPx; uniform float uIn; uniform float uSweep;
void main(){
  vec2 e = 1.0 / vec2(${f(WT.w)}, ${f(WT.h)}); float d = texture(uT, uv).r, a = clamp(d * uPx + 0.5, 0.0, 1.0);
  vec2 g = vec2(texture(uT, uv + vec2(e.x, 0.0)).r - texture(uT, uv - vec2(e.x, 0.0)).r, texture(uT, uv - vec2(0.0, e.y)).r - texture(uT, uv + vec2(0.0, e.y)).r);
  vec2 gn = -g / max(length(g), 1e-3) * smoothstep(0.1, 0.8, clamp(length(g) * 0.5, 0.0, 1.0)); float px = 0.6 / uPx, roof = smoothstep(4.2 - px, 4.2 + px, d);
  vec3 P = vec3((uv - 0.5) * vec2(7.077, -1.0) * 150.0, 0.0), V = vec3(0.0, 0.0, 1.0);
  vec3 c = mix(nuri(normalize(vec3(gn * 0.717, 0.697)), V, P, KIN, 1.0), nuri(normalize(vec3(gn * 0.16, 0.985)), V, P, BENI, 0.0) * 1.15, roof);
  float x = (uv.x * ${f(WT.w)} - ${f(WT.padX)}) / ${f(WT.w - WT.padX * 2)} + (uv.y - 0.5) * 0.06;
  c += vec3(1.0, 0.85, 0.5) * exp(-pow((x - uSweep) * 13.0, 2.0)) * 1.6;
  float show = smoothstep(uIn, uIn - 0.12, x), sh = smoothstep(-9.0, 5.0, texture(uT, uv - vec2(0.0, 5.0) * e).r) * 0.26;
  o = vec4(tone(c) * a + vec3(0.30, 0.10, 0.04) * sh * (1.0 - a), max(a, sh)) * show;
}`;

const comp = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform sampler2D uB1; uniform sampler2D uB2; uniform float uBloom; uniform vec2 uFade; uniform float uFlash;
void main(){ vec3 c = texture(uT, uv).rgb, b = texture(uB1, uv).rgb * 0.55 + texture(uB2, uv).rgb * vec3(1.0, 0.86, 0.6) * 0.7;
  c = 1.0 - (1.0 - c) * (1.0 - clamp(b * uBloom, 0.0, 1.0)); c += vec3(1.0, 0.80, 0.45) * uFlash * 2.0 * exp(-dot(uv - 0.5, uv - 0.5) * 5.0);
  float a = smoothstep(uFade.x, uFade.y, uv.y); o = vec4(clamp(c, 0.0, 1.0) * a, a); }`;

export const skin = { band, line, bg, word, comp };
/** いつもの動きに「夜明け」を足す */
export function yoake(st) {
  const asa = smooth(range(st.e, 1.75, 4.1));
  return { ...st, asa, bloom: st.bloom * (1 - 0.97 * range(asa, 0.25, 0.8)) };
}
