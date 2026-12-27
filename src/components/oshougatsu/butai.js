// お正月版のロゴの絵の具(2026-12-27)。紅(麻の葉の柄)と 白(青海波の柄)の R・ふちは金・横は松の緑。
//   形は いつものロゴ(intro/stage3d.js)と同じ。うしろの景色と動きは fuji.js
import { kit } from "@/components/intro/stage3d";
const { HEAD, SDF, f, sdfGLSL, OUTER, INNER, DEPTH, BEVEL, WT } = kit;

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

export const nuriE = { band, word, comp };
