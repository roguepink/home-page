// 3D の土台: 描く人(renderer)・場面・カメラ・光・画面ゆれ・一瞬の止め・ゆっくり・まとめて描く入れ物(Batch)
import * as THREE from '../vendor/three/build/three.module.js';
import { CONFIG } from './config.js';
import { clamp, damp, smooth } from './util.js';

export const Engine = {
  renderer: null, scene: null, camera: null, hemi: null, sun: null, torch: null,
  w: 375, h: 667, x0: 0, quality: 'normal', fontMul: 1, fov: 70, pitch: 0.3, fps: 60, calls: 0, tris: 0,
  timeScale: 1, hitStopT: 0, slowT: 0, slowTo: 1,
  shakeAmt: 0, shakeOn: true,
  camX: 0, pull: 0, pullTo: 0, pullT: 0, push: 0, tilt: 0,
  cine: null,            // { pos, look, t, dur }(ボスの登場などで一度そちらを映す)
  _base: new THREE.Vector3(), _look: new THREE.Vector3(), _v: new THREE.Vector3(),
  _fpsT: 0, _fpsN: 0,

  // 3D が作れなければ false(main が代わりの画面へ)
  init(container) {
    let r;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return false;
      r = new THREE.WebGLRenderer({ antialias: (window.devicePixelRatio || 1) < 2, powerPreference: 'high-performance', stencil: false, alpha: false });
    } catch (e) { console.warn('3D を作れませんでした', e); return false; }
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = false;
    r.domElement.id = 'game';
    container.appendChild(r.domElement);
    this.renderer = r;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x101830);
    this.scene.fog = new THREE.Fog(0x9fd0ff, 40, 110);
    this.camera = new THREE.PerspectiveCamera(70, 0.56, 0.3, 400);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x6a7a5a, 1.5);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.6);
    this.sun.position.set(-4, 10, 6);
    this.torch = new THREE.PointLight(0xffb060, 0, 22, 1.4);   // どうくつの たいまつ(ふだんは消してある)
    this.torch.position.set(0, 2.2, -1);
    this.scene.add(this.hemi, this.sun, this.torch);
    addEventListener('resize', () => this.resize());
    this.resize();
    return true;
  },

  // がしつ('low' = かるい / 'normal' = ふつう)と 字の大きさ(1 = ふつう)。せってい から呼ぶ
  setOptions(quality, fontMul) { this.quality = quality === 'low' ? 'low' : 'normal'; this.fontMul = fontMul || 1; this.resize(); },

  resize() {
    const W = innerWidth, h = innerHeight;
    // 横長(PC・横向き)のときは、まん中に 縦長の画面を置く(スマホと同じ見え方で遊べる)
    let w = W, x = 0;
    if (W > h * 0.7) { w = Math.round(h * 0.6); x = Math.round((W - w) / 2); }
    this.w = w; this.h = h; this.x0 = x;
    const de = document.documentElement;
    de.style.setProperty('--sx', x + 'px'); de.style.setProperty('--sw', w + 'px');
    de.classList.toggle('wide', x > 0);
    // 字の大きさの元(375×667 を 16px として、画面に合わせる)
    const s = clamp(Math.min(w / 375, h / 667), 0.6, 1.5);
    de.style.fontSize = (16 * s * (this.fontMul || 1)).toFixed(2) + 'px';
    if (!this.renderer) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.quality === 'low' ? 1 : 2));
    this.renderer.setSize(w, h, false);
    const cam = this.camera, C = CONFIG.CAMERA;
    cam.aspect = w / h;
    // 縦長でも道の幅(10)が入るように、縦の視野を決める
    const dist = Math.hypot(C.y - 0.5, C.back);
    const fov = clamp(2 * Math.atan(C.needHalf / dist / cam.aspect) * 180 / Math.PI, C.fovMin, C.fovMax);
    this.fov = fov; cam.fov = fov; cam.updateProjectionMatrix();
    // 隊が 画面の下から partyScreenY の高さに来るよう、カメラの下向きの角度を決める(指でかくれないように)
    const half = Math.tan(fov * Math.PI / 360);
    const alpha = Math.atan((C.y - 0.5) / C.back);
    this.pitch = alpha - Math.atan((1 - 2 * C.partyScreenY) * half);
  },

  shake(a) { if (this.shakeOn) this.shakeAmt = Math.min(1.2, Math.max(this.shakeAmt, a)); },
  hitStop(t) { this.hitStopT = Math.max(this.hitStopT, t); },
  slow(scale, t) { this.slowTo = scale; this.slowT = Math.max(this.slowT, t); },
  pullBack(amount, t) { this.pullTo = amount; this.pullT = t; },   // じゅもん・ひっさつで少し引く
  pushIn(a) { this.push = a; },                                    // 門をくぐる瞬間ほんの少し前へ
  focus(x, y, z, lx, ly, lz, dur) { this.cine = { pos: new THREE.Vector3(x, y, z), look: new THREE.Vector3(lx, ly, lz), t: 0, dur }; },

  // いまの時間の速さ(止め・ゆっくり を合わせた物)
  step(dtReal) {
    if (this.hitStopT > 0) { this.hitStopT -= dtReal; return 0; }
    let ts = this.timeScale;
    if (this.slowT > 0) { this.slowT -= dtReal; ts *= this.slowTo; }
    return dtReal * ts;
  },

  // カメラを置く(partyX = 隊のまん中の x)
  updateCamera(dtReal, partyX, vx) {
    const C = CONFIG.CAMERA, cam = this.camera;
    this.camX = damp(this.camX, partyX * C.follow, 7, dtReal);
    if (this.pullT > 0) { this.pullT -= dtReal; this.pull = damp(this.pull, this.pullTo, 6, dtReal); } else this.pull = damp(this.pull, 0, 3.5, dtReal);
    this.push = damp(this.push, 0, 5, dtReal);
    this.tilt = damp(this.tilt, clamp(-vx * 0.006, -0.05, 0.05), 6, dtReal);
    const b = this._base.set(this.camX, C.y + this.pull * 2.4, C.back + this.pull * 3.4 - this.push);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const l = this._look.set(b.x, b.y - sp * 20, b.z - cp * 20);
    if (this.cine) {
      const c = this.cine; c.t += dtReal;
      const k = smooth(Math.min(c.t / 0.5, 1)) * smooth(Math.min((c.dur - c.t) / 0.5, 1));
      b.lerp(c.pos, k); l.lerp(c.look, k);
      if (c.t >= c.dur) this.cine = null;
    }
    if (this.shakeAmt > 0.002) {
      const a = this.shakeAmt * 0.35;
      b.x += (Math.random() - 0.5) * a; b.y += (Math.random() - 0.5) * a;
      this.shakeAmt = damp(this.shakeAmt, 0, 9, dtReal);
    }
    cam.position.copy(b);
    cam.lookAt(l);
    cam.rotation.z += this.tilt;
  },

  // scene・camera を書くと、その場面を描く(むら の場面など)
  render(dtReal, scene, camera) {
    this.renderer.render(scene || this.scene, camera || this.camera);
    const i = this.renderer.info.render;
    this.calls = i.calls; this.tris = i.triangles;
    this.tick(dtReal);
  },
  // 1秒あたりのコマ数を数える(描かないコマでも呼ぶ)
  tick(dtReal) {
    this._fpsT += dtReal; this._fpsN++;
    if (this._fpsT >= 0.5) { this.fps = Math.round(this._fpsN / this._fpsT); this._fpsT = 0; this._fpsN = 0; }
  },

  // 3D の点 → 画面の位置(px)。数字を出す場所などに
  toScreen(x, y, z) {
    const v = this._v.set(x, y, z).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.w, y: (-v.y * 0.5 + 0.5) * this.h, ok: v.z < 1 };
  },
};

// 同じ形をたくさん描く入れ物(1回の描画で済む)。毎コマ begin → add … → end
export class Batch {
  constructor(geo, mat, max, opt = {}) {
    const m = new THREE.InstancedMesh(geo, mat, max);
    m.frustumCulled = false; m.count = 0;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.colors = opt.colors !== false;
    if (this.colors) {
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
      m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    if (opt.order != null) m.renderOrder = opt.order;
    this.mesh = m; this.max = max; this.n = 0;
    this.arr = m.instanceMatrix.array; this.col = this.colors ? m.instanceColor.array : null;
    (opt.parent || Engine.scene).add(m);
  }
  begin() { this.n = 0; }
  // 位置・のばし・回転(ry → rx → rz の順)・色(1 より大きいと白く光る)
  add(x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0, r = 1, g = 1, b = 1) {
    if (this.n >= this.max) return;
    const a = this.arr, o = this.n * 16;
    const cy = Math.cos(ry), syy = Math.sin(ry), cx = Math.cos(rx), sxx = Math.sin(rx), cz = Math.cos(rz), szz = Math.sin(rz);
    a[o] = (cy * cz + syy * sxx * szz) * sx; a[o + 1] = (cx * szz) * sx; a[o + 2] = (-syy * cz + cy * sxx * szz) * sx; a[o + 3] = 0;
    a[o + 4] = (-cy * szz + syy * sxx * cz) * sy; a[o + 5] = (cx * cz) * sy; a[o + 6] = (syy * szz + cy * sxx * cz) * sy; a[o + 7] = 0;
    a[o + 8] = (syy * cx) * sz; a[o + 9] = (-sxx) * sz; a[o + 10] = (cy * cx) * sz; a[o + 11] = 0;
    a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
    if (this.col) { const c = this.n * 3; this.col[c] = r; this.col[c + 1] = g; this.col[c + 2] = b; }
    this.n++;
  }
  end() {
    const m = this.mesh;
    m.count = this.n; m.visible = this.n > 0;
    m.instanceMatrix.needsUpdate = true;
    if (this.col) m.instanceColor.needsUpdate = true;
  }
}
