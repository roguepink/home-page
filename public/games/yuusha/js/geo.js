// 形づくりの道具: 箱・球・円柱に色をぬって、1つの形にまとめる(まとめると描く回数が減って軽い)
import * as THREE from '../vendor/three/build/three.module.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const _c = new THREE.Color();

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const sph = (r, ws = 8, hs = 6) => new THREE.SphereGeometry(r, ws, hs);
export const cyl = (rt, rb, h, seg = 8) => new THREE.CylinderGeometry(rt, rb, h, seg);
export const cone = (r, h, seg = 8) => new THREE.ConeGeometry(r, h, seg);
export const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);

// 1つの部品。color は '#rrggbb'。下が少し暗いグラデーション(立体に見える)。
//   o = { p:[x,y,z] 位置, r:[x,y,z] 回転, s:[x,y,z] か 数 のばす, shade: 下の暗さ(0〜1。小さいほど暗い) }
export function P(geo, color, o = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const p = o.p || [0, 0, 0], r = o.r || [0, 0, 0];
  const s = o.s == null ? [1, 1, 1] : (typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s);
  _m.compose(_p.set(p[0], p[1], p[2]), _q.setFromEuler(_e.set(r[0], r[1], r[2])), _s.set(s[0], s[1], s[2]));
  g.applyMatrix4(_m);
  const pos = g.attributes.position, n = pos.count;
  let y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) { const y = pos.getY(i); if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const col = new Float32Array(n * 3);
  _c.set(color);
  const shade = o.shade == null ? 0.72 : o.shade, span = Math.max(1e-5, y1 - y0);
  for (let i = 0; i < n; i++) {
    const k = shade + (1 - shade) * ((pos.getY(i) - y0) / span);
    col[i * 3] = _c.r * k; col[i * 3 + 1] = _c.g * k; col[i * 3 + 2] = _c.b * k;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.deleteAttribute('uv');
  return g;
}

// 部品をまとめて1つの形に
export function merge(parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  for (const g of parts) {
    pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); col.set(g.attributes.color.array, o);
    o += g.attributes.position.count * 3;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return out;
}

// よく使う材質(頂点の色・カクカクした面)
let _lam = null;
export function lambert() { return _lam || (_lam = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); }

// キャンバスで作るテクスチャ
export function canvasTex(w, h, draw, opt = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (opt.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
