// こまごました道具(乱数・はさむ・アドレスの # の読み取り)
export const TAU = Math.PI * 2;
export const rnd = (a, b) => a + Math.random() * (b - a);
export const ri = (a, b) => Math.floor(rnd(a, b + 1));
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);   // なめらかに近づく
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// おもみつきで1つえらぶ: {a:3, b:1} → 'a' が出やすい
export function wpick(table) {
  let sum = 0; for (const k in table) sum += table[k];
  let r = Math.random() * sum;
  for (const k in table) { r -= table[k]; if (r <= 0) return k; }
  for (const k in table) return k;
}
// アドレスの # の中身: #play&ch=3&auto → hashFlag('auto') = true, hashValue('ch') = '3'
export function hashFlag(name) { return new RegExp('(^|[#&])' + name + '($|[&=])').test(location.hash); }
export function hashValue(name) { const m = new RegExp('(?:^|[#&])' + name + '=([^&]*)').exec(location.hash); return m ? decodeURIComponent(m[1]) : null; }
export function hashNum(name, def) { const v = parseFloat(hashValue(name)); return isFinite(v) ? v : def; }
