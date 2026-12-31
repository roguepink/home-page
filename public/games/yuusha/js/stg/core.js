// 3D シューティング版の土台: ゲームの「いま」(S)・曲がる世界(bend)・材質・カメラ。
//   走る版の js/engine.js(描く人・まとめて描く Batch)を そのまま使い、カメラの置き方だけ ここで決める。
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine } from '../engine.js';
import { C } from './cfg.js';
import { clamp, damp } from '../util.js';

// ---- ゲームの「いま」
export const S = {
  phase: 'title',        // title / fly / mid / boss / clear / dead
  modal: null,           // null / 'pause' / 'choice'
  auto: false, rate: 0.6, diff: 1, D: C.DIFF[1], K: { hp: 1, shoot: 1, tt: 1, care: 1 },
  t: 0,                  // 面の時間(秒。中ボスの間は止まる)
  time: 0,               // 遊んだ時間(秒)
  dist: 0,               // 飛んだ距離
  speed: 1, speedTo: 1,  // 飛ぶ速さの倍率(はやい所で上がる)
  v: C.V,                // いまの 1秒あたりの流れ
  mist: -3, mistTo: -3,  // どくの きりの 高さ(これより下にいると 当たる。-3 = なし)
  wind: 0,               // 面の 横風(1秒に 流される長さ)
  sky: false,            // 地面の ない面(てんくう)。影・高さの線を 出さない
  yMax: C.Y1,            // いま上がれる高さ(川の木のトンネルで低くなる)
  score: 0, combo: 0, comboT: 0, maxCombo: 0, kills: 0, hits: 0, rings: 0, ringsAll: 0, maxLock: 0, graze: 0,
  foot: 0, fk: 0, launch: 0, atk: 0, goldAdd: 0, ura: false,      // 地面モード(ashi.js)・門で ふえた こうげき・うらステージ
  hp: 5, hpMax: 5, lv: 1, ult: 0, shards: 0,
  lockMax: C.LOCK.max, rollCd: C.BARIA.cd, bariT: 0, bariS: C.BARIA.stock, bariC: 0, bariG: 0, coin: 0, coinG: 0, kiraN: 0, bossB: null, bariId: 0, bariNow: false, pierce: 0, extra: 0,
  route: null,           // わかれ道で えらんだ道('a' = てき おおい / 'b' = たから)
  continued: false, checkT: 0,
  result: null,
};

// ---- 曲がる世界: 奥の物ほど 横(x)・上下(y)に ずれて見える(道のカーブと坂)。頂点の計算に1行足すだけなので軽い。
export const bend = { value: new THREE.Vector2(0, 0) };
export function bendy(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uBend = bend;
    // 色の 赤が 40より 大きい物 = 金色に ぬりかえる(キラキラで かたまった 敵。緑 = 明るさ)
    sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#if defined( USE_COLOR ) && defined( USE_INSTANCING_COLOR )\nif ( instanceColor.r > 40.0 ) vColor.rgb = mix( vec3( 0.62, 0.27, 0.01 ), vec3( 1.5, 1.05, 0.22 ), clamp( dot( color.rgb, vec3( 0.45, 0.6, 0.3 ) ) * 1.3, 0.0, 1.0 ) ) * instanceColor.g;\n#endif');
    sh.vertexShader = 'uniform vec2 uBend;\n' + sh.vertexShader.replace('#include <project_vertex>', [
      'vec4 mvPosition = vec4( transformed, 1.0 );',
      '#ifdef USE_INSTANCING',
      '  mvPosition = instanceMatrix * mvPosition;',
      '#endif',
      'mvPosition = modelMatrix * mvPosition;',
      'float bz = min( mvPosition.z, 0.0 );',
      'mvPosition.xy += uBend * bz * bz;',
      'mvPosition = viewMatrix * mvPosition;',
      'gl_Position = projectionMatrix * mvPosition;',
    ].join('\n'));
  };
  return mat;
}
// 同じ ずれを 計算で(画面の字を置く場所などに)
export const bx = (z) => (z < 0 ? bend.value.x * z * z : 0);
export const by = (z) => (z < 0 ? bend.value.y * z * z : 0);

let _lam = null;
export function lam() { return _lam || (_lam = bendy(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))); }

// ---- カメラ(隊の うしろ・上から 見おろす。隊は 画面の下 3分の1 に小さく、ねらいの輪と敵は その上に見える)
//   隊が動くと 景色ごと かたむく(roll)・行く方を のぞきこむ(lean, pit)。はやい所は 視野が広がる(fov)。
//   橋の下・木のトンネルでは 低くかまえる(lowTo = 1。main.js が決める)
export const View = {
  x: 0, y: 4, roll: 0, lean: 0, pit: 0, shake: 0, pull: 0, pullTo: 0, pullT: 0, kick: 0, low: 0, lowTo: 0, fov: C.CAM.fov, hi: 0,
  perPxX: 0.07, perPxY: 0.058,
  _l: new THREE.Vector3(),
  fit() {
    const cam = Engine.camera, K = C.CAM;
    // たて長では 62度。横長(PC)は まん中に たて長で置かれるので同じ
    this.fov = K.fov; cam.fov = K.fov; cam.near = 0.4; cam.far = 460; cam.updateProjectionMatrix();
    Engine.fov = K.fov;
    const visH = 2 * Math.tan(K.fov * Math.PI / 360) * K.back;       // 隊のいる面で 画面に入る高さ
    const per = visH / Engine.h;
    this.pX0 = per / (1 - K.fx); this.perPxX = this.pX0; this.perPxY = per / (1 - K.fy);  // 指の動きと 画面の中の隊の動きが 同じになるように
  },
  kickBack(a) { this.kick = Math.max(this.kick, a); },
  pullBack(a, t) { this.pullTo = a; this.pullT = t; },
  update(dtReal, px, py, vx, vy) {
    const cam = Engine.camera, K = C.CAM;
    if (this.pullT > 0) { this.pullT -= dtReal; this.pull = damp(this.pull, this.pullTo, 5, dtReal); } else this.pull = damp(this.pull, 0, 3, dtReal);
    this.kick = damp(this.kick, 0, 6, dtReal);
    this.low = damp(this.low, this.lowTo, 3.2, dtReal);
    // ボス戦は 少し 上から: 隊が 下に見えて、ボスの 顔と 弱点が 隊に かくれない(見た目だけ。ねらい・当たりは 同じ)
    this.hi = damp(this.hi, S.phase === 'boss' ? 1.35 : S.phase === 'mid' ? 1.0 : 0, 1.6, dtReal);
    const up = K.up + (K.lowUp - K.up) * this.low, fy = K.fy + (K.lowFy - K.fy) * this.low;
    const k = S.fk, A = C.FOOT.cam; this.x = px * K.fx; this.y = (up + py * fy) * (1 - k) + A.up * k + this.hi; this.perPxX = this.pX0 * (1 + (A.back / K.back - 1) * k);
    // 動く向き・カーブの向きに かたむく。行く方を 少し のぞきこむ(よわない程度に)
    this.roll = damp(this.roll, clamp(-vx * 0.012, -0.17, 0.17) - clamp(bend.value.x * 55, -0.12, 0.12), 7, dtReal);
    this.lean = damp(this.lean, clamp(vx * 0.075, -1.5, 1.5), 5, dtReal);
    this.pit = damp(this.pit, clamp(vy * 0.06, -1.0, 1.0), 5, dtReal);
    // はやい所は 視野を広げる(速さの感じ)
    const fovTo = K.fov + clamp(S.speed / (1 + (C.FOOT.speed - 1) * k) - 1, 0, 0.6) * K.fovFast + this.pull * 3;
    this.fov = damp(this.fov, fovTo, 2.5, dtReal);
    if (Math.abs(cam.fov - this.fov) > 0.04) { cam.fov = this.fov; cam.updateProjectionMatrix(); }
    let cx = this.x, cy = this.y + this.pull * 1.6, cz = K.back + (A.back - K.back) * k + this.pull * 5 + this.kick;
    if (Engine.shakeAmt > 0.002) {
      const a = Engine.shakeAmt * 0.3;
      cx += (Math.random() - 0.5) * a; cy += (Math.random() - 0.5) * a;
      Engine.shakeAmt = damp(Engine.shakeAmt, 0, 9, dtReal);
    }
    cam.position.set(cx, cy, cz);
    this._l.set(cx * 0.82 + this.lean, cy - ((K.drop + this.hi * (S.tall ? 0.4 : 2)) * (1 - 0.4 * this.low)) * (1 - k) - A.drop * k + this.pit, -40);
    cam.lookAt(this._l);
    cam.rotation.z += this.roll;
  },
  // 3D の点 → 画面の位置(px)。曲がる世界の ずれも入れる
  toScreen(x, y, z) { return Engine.toScreen(x + bx(z), y + by(z), z); },
};
