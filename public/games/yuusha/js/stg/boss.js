// ボス・中ボス(シューティング版)。体の形は 走る版(js/bosses/*.js の build)を使い、動き・わざは 空を飛ぶ用に ここで決める。
//   ボスを足すときは BOSS_DEFS に1つ書く:
//     { name, src 走る版のボスの名前, move: 'hop' はねる(初めから) / 'fly' とぶ / 'float' ただよう / 'walk' 走る, enter: 'rise' 下から / 'over' うしろの空から / 'fade' すーっと, anim(b, dt) 体の動き, hp, scale, r 体の半径, cy 体のまん中の高さ, baseY, hopH, shotMul 体に弾が当たった時の倍率,
//       weak(b) → 弱点の場所 [x,y,z](無ければ 体ぜんぶが的), attacks: [わざ…], kakusei: { at, attacks } }
//       open(b) → 弱点が 開いているか(閉じている間は 体が 的), skin かべの色, splash しぶきの色
//   わざは function*(b) { … yield 秒; } の形。中で下の A.〜(前ぶれつきの こうげきの部品)を使う。
//   ボス戦の間も 景色は流れつづける: ボスは 川の上を にげ、隊が 追いかける(b.x, b.y, b.z は 隊から見た場所)。
//   前ぶれ → よけ方 は いつも同じ: 横の かべ = 上か下へ / たての かべ = 左右へ / なみの輪 = まん中を くぐる / 回りこみ = 反対がわへ → 下へ
//     / みどりの わくが ある時 = わくの中へ / 丸 = そこから出る / 風 = 反対へ なぞる
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine, Batch } from '../engine.js';
import { BOSSES } from '../bosses/base.js';
import '../bosses/kingpurun.js';
import '../bosses/giantbasaky.js';
import '../bosses/iwaotoko.js';
import '../bosses/ghostlord.js';
import '../bosses/drago.js';
import '../bosses/icegolem.js';
import '../bosses/hellbird.js';
import '../bosses/blackdrago.js';
import '../bosses/yamikishi.js';
import '../bosses/zolga.js';
import { C } from './cfg.js';
import { S, bendy, View } from './core.js';
import { Fx, rgb, WHITE } from './fx.js';
import { Enemies, EB, redBox } from './enemy.js';
import { Sfx } from '../sfx.js';
import { rnd, clamp, damp, smooth } from '../util.js';

const RED = [1, 0.03, 0.04], HOT = [1, 0.16, 0.12], BLUE = [0.45, 0.8, 1], GREEN = [0.12, 1, 0.35], SAFE = [0.03, 1, 0.2], GOLD = [1, 0.85, 0.3], FOAM = [0.85, 0.97, 1];
const SKIN = { water: [0.54, 0.85, 1], fire: [1, 0.48, 0.12], ghost: [0.72, 0.5, 1], rock: [0.78, 0.72, 0.9], wind: [0.65, 1, 0.7], ice: [0.62, 0.9, 1], dark: [0.62, 0.35, 0.95], steel: [0.85, 0.88, 1], shade: [0.16, 0.05, 0.26], bolt: [1, 0.9, 0.35] };      // かべの色
const strikes = [];       // いま 光っている かみなり
const haz = [];           // 前ぶれつきの こうげき(水のかべ・なみの輪・のしかかり・回りこみ)
let slabB = null, gemB = null, ballB = null;

// ---- わざの名前: 黒い帯に 白い字(赤いボス・紫の空でも 読める)。見出し・案内と 重ならない高さへ よける
let sayEl = null, sayAnim = null;
function sayBand(text, color = '#ffffff') {
  const hud = document.getElementById('hud'), num = document.querySelector('.num'), host = num ? num.parentElement : hud; if (!host) return;
  if (!sayEl || !sayEl.isConnected) { sayEl = document.createElement('div'); sayEl.className = 'bossSay'; sayEl.style.cssText = 'position:absolute;left:50%;top:0;padding:0.22rem 0.95rem;border-radius:0.5rem;background:rgba(14,8,28,0.82);border:0.1rem solid #ff5a5a;font-weight:900;font-size:1.02rem;line-height:1.3;white-space:nowrap;opacity:0;pointer-events:none;text-shadow:0 0.08rem 0 #000'; host.appendChild(sayEl); }
  if (hud && hud.classList.contains('ulting')) return;
  let y = Engine.h * 0.27; if (S.bannerOn) y = Engine.h * 0.45;
  else { const tip = document.getElementById('tip'), r = tip && !tip.classList.contains('hidden') && +getComputedStyle(tip).opacity > 0.1 ? tip.getBoundingClientRect() : null; if (r && r.height) y = Math.max(y, r.bottom + 20); }
  sayEl.textContent = text; sayEl.style.color = color; sayEl.style.top = y.toFixed(0) + 'px';
  if (sayAnim) sayAnim.cancel();
  if (sayEl.animate) sayAnim = sayEl.animate([{ transform: 'translate(-50%,-50%) scale(1.25)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.08 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.85 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 1700 });
}
const sayOff = () => { if (sayAnim) { sayAnim.cancel(); sayAnim = null; } };

// ---- こうげきの部品(どれも 前ぶれ あり)
export const A = {
  say(b, text) { sayBand(text); Sfx.play('warn'); },
  // ねらって 扇の形に n 発(大きな玉。数は少なく)
  fan(b, n, spread, o = {}) {
    if (b.z > -12) return;
    const tt = (o.tt || S.D.tt) * 1.1;
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : (i / (n - 1) - 0.5) * spread; EB.fire(b.x, b.y + b.def.cy, b.z + b.def.r, S.px + k + clamp((S.pvx || 0) * tt * 0.5 * (S.K.aim || 0), -2.5, 2.5), S.py + (o.dy || 0), tt, o.b); }
    Sfx.play('shoot'); Fx.g(b.x, b.y + b.def.cy, b.z + b.def.r, 6, RED, 1);
  },
  // 水のかべ: 横(kind 'h' = 高さ c のまわりが あぶない → 上か下へ)か たて('v' = 横の位置 c のまわりが あぶない → 左右へ)
  wall(b, kind, c, hw, T, o) { haz.push(Object.assign({ kind, c, hw, t: T, T, z0: b.z + b.def.r }, o || {})); Sfx.play('wind'); },
  // なみの輪: 輪の まん中(x, y・半径 r)だけ 安全。まん中を くぐる
  hole(b, x, y, r, T) { haz.push({ kind: 'hole', x: clamp(x, -C.X + r, C.X - r), y: clamp(y, C.Y0 + r * 0.7, S.yMax - r * 0.7), r, t: T, T, z0: b.z + b.def.r }); Sfx.play('wind'); },
  // のしかかり: 隊のいる所へ とんでくる(着く follow 秒前まで 追いかける。くるりん か 大きく動いて よける)
  slam(b, r, T, follow = 0.6) { const h = { kind: 'slam', x: S.px, y: S.py, r, t: T, T, follow, b }; haz.push(h); b.leap = h; Sfx.play('warn'); return h; },
  // 回りこみ: 横を すりぬけて うしろへ回り、頭の上を とびこえて 前へ もどる(よこ → うしろ → 上 と 3D で来る)
  pass(b) {
    const side = S.px > 0.5 ? 1 : S.px < -0.5 ? -1 : (Math.random() < 0.5 ? 1 : -1);      // 隊のいる がわを 通る(反対がわへ にげる)
    b.pass = { t: 0, side, x0: b.x, z0: b.z, st: 0 };
    haz.push({ kind: 'v', c: side * 10.5, hw: 7.6, t: 1.42, T: 1.42, silent: true, src: 'pass' });
    Sfx.play('warn');
  },
  summon(b, type, n, o = {}) {
    for (let i = 0; i < n; i++) Enemies.spawn(type, Object.assign({ beh: 'bubble', s: 3.0, r: 1.6, hp: 34, x: (n === 1 ? 0 : -5.5 + 11 * i / (n - 1)), y: clamp(S.py + rnd(-1, 1), 2.5, 8), z: b.z + b.def.r * 0.6, vz: 7, g: o.g }, o));
    Sfx.play('puff');
  },
  // ---- 2面から
  // みどりの わく(safe)の中だけ 安全。rects = あぶない四角
  rects(b, rects, safe, T, skin) { haz.push({ kind: 'rects', rects, safe, t: T, T, z0: b.z + b.def.r, skin: skin || b.def.skin }); Sfx.play('wind'); },
  // 3つの れつの うち 1つだけ 安全(si = 0 左 / 1 まん中 / 2 右)
  lanes(b, si, T, skin) { const E = [-9.5, -2.6, 2.6, 9.5], r = []; for (let i = 0; i < 3; i++) if (i !== si) r.push([E[i], E[i + 1], 0.2, 12]); this.rects(b, r, [Math.max(E[si], -8.6), Math.min(E[si + 1], 8.6), 0.4, 10.6], T, skin); },
  // すきまの あいた かべ(すきまの まん中 gx, gy・はんぶんの大きさ g)
  curtain(b, gx, gy, g, T) { gx = clamp(gx, -C.X + g, C.X - g); gy = clamp(gy, C.Y0 + g * 0.8, S.yMax - g * 0.8); this.rects(b, [[-9.5, gx - g, 0.2, 12], [gx + g, 9.5, 0.2, 12], [gx - g, gx + g, gy + g, 12], [gx - g, gx + g, 0.2, gy - g]], [gx - g, gx + g, gy - g, gy + g], T); },
  // 半分: side = 1 右 / -1 左 が あぶない
  half(b, side, T, skin) { this.rects(b, [side > 0 ? [0, 9.5, 0.2, 12] : [-9.5, 0, 0.2, 12]], side > 0 ? [-8.6, -0.4, 0.4, 10.6] : [0.4, 8.6, 0.4, 10.6], T, skin); },
  // 追いかける たての光(とまってから 当たる → 横へ)
  snipe(b, hw = 1.2, T = 1.6) { haz.push({ kind: 'v', c: S.px, hw, t: T, T, follow: 0.55, z0: b.z + b.def.r, skin: b.def.skin }); Sfx.play('warn'); },
  // 火のいき: はしから じゅんばんに 4れつ。さいごの れつは 安全
  breath(b, dir, T = 1.7, step = 0.5, skin) { for (let i = 0; i < 3; i++) haz.push({ kind: 'v', c: dir * (-6 + i * 4), hw: 2.0, t: T + i * step, T: T + i * step, z0: b.z + b.def.r, skin: skin || b.def.skin, last: i === 2, soft: true }); haz.push({ kind: 'mark', safe: [dir > 0 ? 4.2 : -8.6, dir > 0 ? 8.6 : -4.2, 0.4, 10.6], t: T + 2 * step, T: T + 2 * step }); b.breathT = T + 2 * step + 0.2; b.breathDir = dir; b.breathS = b.breathT; Sfx.play('fire'); },
  // 空から 落ちてくる玉 n こ(1つは 隊のいる所)
  meteor(b, n, r, T, gap = 0.5) { for (let i = 0; i < n; i++) haz.push({ kind: 'slam', ball: true, x: i === 0 ? S.px : clamp(S.px + rnd(-6, 6), -C.X, C.X), y: i === 0 ? S.py : clamp(S.py + rnd(-3.5, 3.5), 1.6, S.yMax), r, t: T + i * gap, T: T + i * gap, follow: i === 0 ? 0.7 : 99, skin: b.def.skin }); Sfx.play('warn'); },
  // 急降下: いる れつへ まっすぐ つっこんで、頭の上から もどる
  dive(b, T = 1.75) { b.dive = { t: 0, T, x0: b.x, y0: b.y, z0: b.z }; const h = { kind: 'v', c: S.px, hw: 2.7, t: T, T, follow: 0.6, silent: true, src: 'dive' }; if (b.def.diveW) h.hw = b.def.diveW; b.dive.h = h; haz.push(h); Sfx.play('warn'); },
  // 強い風: dir の方へ 流される。流された先の はしが あぶない
  gust(b, dir, T = 2.8, f = 4.2) { b.gust = { t: T, dir, f }; haz.push({ kind: 'v', c: dir * 7.6, hw: 2.7, t: T, T, z0: b.z + b.def.r, skin: 'wind', wind: dir }); Sfx.play('wind'); },
  // ロケットパンチ: うでが とんでくる(丸から出る)。うでが もどるまで 弱点が 開く
  punch(b, side, T = 1.7) { const h = { kind: 'slam', x: S.px, y: S.py, r: 2.6, t: T, T, follow: 0.5, arm: true }; haz.push(h); b.arms = b.arms || {}; b.arms[side] = { h, t: 0, T, back: 0 }; b.openT = Math.max(b.openT || 0, T + 3.4); Sfx.play('warn'); return h; },
  // 両手で はさむ(高さ c の よこ帯)→ 上か下へ
  clap(b, T = 1.7) { const h = { kind: 'h', c: S.py, hw: 1.9, t: T, T, follow: 0.6, silent: true, src: 'clap' }; haz.push(h); b.clap = { h, t: 0, T }; Sfx.play('warn'); },
  // 消えて、べつの場所から 出る
  warp(b, x) { b.warp = { t: 0, x }; Sfx.play('puff'); },
  // 分身 2つ(本物だけ 石が 光る)
  clones(b, T = 6) {
    if (b.clones) return; b.clones = [];
    for (const k of [-1, 1]) { const m = BOSSES[b.def.src].build(b.mat); Engine.scene.add(m.group); const c = { m, k, hp: 200, life: T }; c.tg = Enemies.addTarget({ part: true, def: b.def, x: 0, y: 0, z: b.z, r: b.def.r * 0.7, lockable: true, mm: 2, onDamage: (d) => { c.hp -= d; } }); b.clones.push(c); }
    b.cloneK = 0; b.cloneSwap = Math.random() < 0.5 ? -1 : 1; Sfx.play('puff');
  },
  // ---- 6面から
  // ななめの 一撃(an = かたむき。線から はなれる)。おいかけて、当たる前に とまる
  slash(b, an, T = 1.6, hw = 1.3, o) { haz.push(Object.assign({ kind: 'd', cx: S.px, cy: S.py, an, hw, t: T, T, follow: 0.55, z0: b.z + b.def.r, skin: b.def.skin }, o || {})); Sfx.play('warn'); },
  // 地面を ころがってくる 大玉(横へ よけるか、上へ とびこえる)
  rollball(b, T = 1.9, r = 2.7, o) { haz.push(Object.assign({ kind: 'v', c: S.px, hw: r, y1: r * 2, t: T, T, follow: 0.6, silent: true, roll: r, z0: b.z + b.def.r, src: 'rollball', skin: b.def.skin }, o || {})); Sfx.play('slam'); },
  // かみなり: n 本が じゅんばんに たてに 落ちる(1本めは いる所)
  bolts(b, n = 3, T = 1.5, step = 0.55, hw = 1.25) { for (let i = 0; i < n; i++) haz.push({ kind: 'v', c: i === 0 ? S.px : clamp(S.px + (i % 2 ? 1 : -1) * rnd(2.6, 5), -C.X, C.X), hw, t: T + i * step, T: T + i * step, follow: i % 2 === 0 ? 0.6 : 99, bolt: true, silent: true, src: 'bolt', soft: i > 0, z0: b.z }); Sfx.play('warn'); },
  // どくの きり: 下から y まで のぼって T 秒 とどまる(上へ にげる)
  mist(b, y = 4.6, T = 4) { S.mistTo = y; b.mistT = T; Sfx.play('wind'); },
  // 子分が まわりを 回って たてになる
  shield(b, type, n, o = {}) { const g = Enemies.group(); for (let i = 0; i < n; i++) Enemies.spawn(type, Object.assign({ beh: 'orbit', g, boss: b, a0: i / n * 6.283, rr: b.def.r + 2.6, x: b.x, y: b.y + b.def.cy, z: b.z, s: 2.6, r: 1.5, hp: 40 }, o)); Sfx.play('puff'); },
};
const wing = (m, f) => { m.wl.rotation.z = -f; m.wr.rotation.z = f; };

// 弱点の まわりを 回る 結晶(guard: { n, hp, r 回る半径, open 開いている秒, s 大きさ, col })。ぜんぶ こわすと 弱点が 開く
function makeGuard(b) {
  const G = b.def.guard; b.guard = [];
  for (let i = 0; i < G.n; i++) { const c = { a0: i / G.n * 6.283, hp: G.hp * S.D.hp, k: 0 }; c.tg = Enemies.addTarget({ part: true, def: b.def, x: b.x, y: b.y, z: b.z, r: 1.25, lockable: true, mm: 2, onDamage: (d, src, info) => { if (b.state !== 'fight' || c.out) return; c.hp -= d * (src === 'shot' ? 0.6 : 1); c.hit = 0.1; if (Boss.onHurt) Boss.onHurt(b, d * 0.5, src, info); if (c.hp <= 0) { c.out = true; c.tg.dead = true; Fx.burst(c.tg.x, c.tg.y, c.tg.z, G.col, 10, 11, 1.2, 0.5); Sfx.play('bigkill'); if (b.guard.every((q) => q.out)) { b.openT = G.open; b.guardT = G.open; sayBand('じゃくてんが ひらいた!', '#ffe85a'); } } } }); b.guard.push(c); }
}
const dropGuard = (b) => { if (b.guard) for (const c of b.guard) { c.out = true; c.tg.dead = true; } b.guard = null; };
// うでを とばす(A.punch)時の うごき。X, Y = かたの場所。up = ふりあげ(0〜1)
function armsFly(b, dt, X, Y, swing = 0.5, up = 0) {
  const m = b.model, sc = b.def.scale * b.big, st = b.life * (b.def.move === 'walk' ? 6 : 2.4);
  for (const [k, s, a] of [['l', -1, m.al], ['r', 1, m.ar]]) {
    const q = b.arms && b.arms[k]; let x = s * X, y = Y, z = 0.1, rx = Math.sin(st + (s > 0 ? 0 : 3.14)) * swing - up * 2.3, sc2 = 1;
    if (q) { q.t += dt; const p = q.t / q.T;
      if (p < 0.45) { rx = -2.4 * smooth(p / 0.3); z = 0.6; } else if (p < 1) { const e = smooth((p - 0.45) / 0.55); rx = -1.57; sc2 = 1 + (1.75 / sc - 1) * e; x += ((q.h.x - b.x) / sc - x) * e; y += ((q.h.y - b.y) / sc - y) * e; z = 0.6 + ((-2 - b.z) / sc - 0.6) * e; }
      else { const e = clamp((q.t - q.T - (b.def.armBack || 2.4)) / 0.8, 0, 1); sc2 = Math.max(0.01, e); y += (1 - e) * 6; if (e >= 1) b.arms[k] = null; } }
    a.position.set(x, y, z); a.rotation.x = rx; a.scale.setScalar(sc2);
  }
}
// いま かまえているか(こうげきの 前ぶれの間は 腕を ふりあげる)
const casting = (b, dt) => { let k = 0; for (const h of haz) if (h.t > 0.12 && h.t < 1.5) k = 1; return (b.castK = damp(b.castK || 0, k, 7, dt)); };

// 1体ずつ ちがう かまえ(わざの 前ぶれの間): [前後の かたむき, 左右の かたむき, 上下, 横のふくらみ, たてののび, ふるえ, ひねり]
const KAMAE = {
  ooPurun: [0, 0, 0, 0, -0.2, 0, 0], kingPurun: [0, 0, 0, 0, -0.24, 0, 0], mureOsa: [-0.34, 0, 0.8, 0, 0, 0, 0], giantBasaky: [-0.2, 0, 0.5, 0.05, 0, 0, 0], iwakoroDai: [0, 0, 0, 0, 0, 0.16, 0], iwaOtoko: [-0.09, 0, -0.5, 0.03, -0.04, 0.05, 0],
  yurei3: [0, 0.12, 0.6, 0, 0.1, 0, 0], ghostLord: [-0.08, 0, 0.7, 0.04, 0.06, 0, 0], hinotori: [0.3, 0, -0.5, 0.06, 0, 0, 0], drago: [-0.1, 0, 0.5, 0.05, 0, 0, 0], yukiOtoko: [-0.13, 0, 0.3, 0.05, 0, 0, 0], iceGolem: [-0.06, 0.05, -0.4, 0, 0, 0.07, 0],
  kaminariGumo: [0, 0, 0, 0.16, 0.1, 0.05, 0], hellBird: [-0.26, 0.1, 0.6, 0, 0, 0, 0], yamiMadoushi: [0, 0, 0.8, 0, 0.05, 0, 0.14], blackDrago: [-0.12, 0.05, 0.6, 0.05, 0, 0.03, 0], tetsuMonban: [0.05, 0, -0.3, 0, 0, 0, 0.24], yamiKishi: [0.04, 0, -0.2, 0, 0, 0, 0.13], shinigamiKozuchi: [0, 0.2, 0.3, 0, 0, 0, 0.1], zolga: [-0.08, 0, 0.6, 0.05, 0.03, 0, 0],
};
const REST = [0, 0, 0, 0, 0, 0, 0];

// 見せ場の わざ: 体力が 3分の1に なったら 1回だけ。ちからを ためる → よけ方が 1つの 大わざ
function* showOff(b) {
  const c = b.def.col; Engine.shake(1); Sfx.play('bossin'); Fx.flash(c, 0.25, 260); sayBand('ちからを ためている…!', '#ffe85a');
  for (let i = 0; i < 3; i++) { Fx.wave(b.x, b.z, 12 - i * 2, 2, 0.5, c); for (let n = 0; n < 8; n++) { const a = n * 0.785, r = 11; Fx.spark(b.x + Math.cos(a) * r, b.y + b.def.cy + Math.sin(a) * r, b.z + 3, i % 2 ? '#ffffff' : c, 1.8, 0.4, -Math.cos(a) * r * 2.3, -Math.sin(a) * r * 2.3, 0); } yield 0.45; }
  yield* b.def.miseba(b); b.mb = 2; yield 0.5;
}
function* hop(b, n) { for (let i = 0; i < n; i++) { A.slam(b, b.def.slamR, 1.5); yield 2.3; } }
const YELL = [1, 0.9, 0.35];
// いなずまの 形(k = 1〜0 で 消える)
export function zigzag(x, k, z, y0 = 0, y1 = 17) { let px = x, py = y1; for (let i = 1; i <= 7; i++) { const y = y1 + (y0 - y1) * i / 7, nx = i === 7 ? x : x + (((i * 7919 + Math.floor(k * 9) * 131) % 100) / 50 - 1) * 1.1; Fx.l(px, py, nx, y, z, 1.1 * k + 0.2, YELL, k); Fx.l(px, py, nx, y, z, 0.35, WHITE, k); px = nx; py = y; } Fx.g(x, 1, z, 6 * k, YELL, k); }
const off = (a) => (Math.random() < 0.5 ? -1 : 1) * a;
export const BOSS_DEFS = {
  ooPurun: {
    name: 'おおプルン', src: 'ooPurun', mid: true, hp: 9000, scale: 2.69, r: 5.4, cy: 5.0, baseY: 0.2, hopH: 2.6, shotMul: 1, slamR: 2.8, col: '#ffa08a', lit: [1.65, 1.6, 1.6], score: 3000, z: -22,
    attacks: [
      function* (b) { A.fan(b, 3, 4.6); yield 1.8; },
      function* (b) { A.say(b, 'のしかかり!'); yield* hop(b, 1); },
      function* (b) { A.say(b, 'みずの かべ! うえか したへ'); A.wall(b, 'h', S.py, 1.6, 2.0); yield 2.6; },
      function* (b) { A.summon(b, 'purun', 5, { g: Enemies.group() }); S.tip && S.tip('こぶんは <b>ロックオン</b>で まとめて!'); yield 2.6; },
    ],
  },
  kingPurun: {
    name: 'プルンおやぶん', src: 'kingPurun', tight: 0.2, oi: [4.6, 2], hp: 22000, scale: 2.7, r: 6.0, cy: 5.4, baseY: -2.5, lift: 1.1, hopH: 1.4, coreR: 2.3, shotMul: 0.35, slamR: 3.3, col: '#ffa08a', lit: [1.65, 1.6, 1.6], score: 10000, z: -23, sway: 3.5,
    intro: 'にげるぞ! おいかけろ!', tip: 'あたまの <b>きんの はな</b>に ねらいを かさねよう', kakuseiText: 'きんの はなが とびまわる!',
    weak: (b) => [b.cx, b.cy2, b.z + 0.6],
    attacks: [
      function* (b) { A.fan(b, 3, 5); yield 1.6; },
      function* (b) { A.say(b, 'みずの かべ! うえか したへ'); A.wall(b, 'h', S.py, 1.7, 2.3); yield 3.0; },
      function* (b) { A.say(b, 'なみの わ! まんなかを くぐれ'); A.hole(b, S.px + off(3.4), S.py + off(1.8), 2.7, 2.6); yield 3.2; },
      function* (b) { A.say(b, 'まわりこむぞ!'); A.pass(b); yield 4.3; },
      function* (b) { A.say(b, 'たての かべ! よこへ'); A.wall(b, 'v', S.px, 1.9, 2.3); yield 3.0; },
      function* (b) { A.say(b, 'のしかかり!'); yield* hop(b, 1); },
      function* (b) { A.say(b, 'こぶんを よぶ'); A.summon(b, 'purun', 6, { g: Enemies.group() }); S.tip && S.tip('「よこ」で まとめて <b>ロックオン</b>!'); yield 3.4; },
    ],
    // 体力が半分で かくせい: 頭の花が とびまわる(弱点の場所が変わる)・新しいこうげき
    kakusei: {
      at: 0.5,
      attacks: [
        function* (b) { A.say(b, 'じゅうじの かべ! すみへ'); A.wall(b, 'h', S.py, 1.5, 2.6); A.wall(b, 'v', S.px, 1.6, 2.6); yield 3.3; },
        function* (b) { A.say(b, 'なみの わ! 2れんぞく'); A.hole(b, S.px + off(3.2), S.py + off(1.6), 2.6, 2.4); yield 1.9; A.hole(b, S.px + off(3.0), S.py + off(1.6), 2.6, 2.5); yield 3.1; },
        function* (b) { A.say(b, 'まわりこむぞ!'); A.pass(b); yield 4.3; A.fan(b, 5, 8); yield 1.4; },
        function* (b) { A.say(b, 'のしかかり!'); yield* hop(b, 2); },
        function* (b) { A.summon(b, 'purun', 6, { g: Enemies.group() }); yield 1.2; A.fan(b, 3, 5); yield 2.2; },
      ],
    },
  },
  // ---- 2面 もり: 羽の音のむれ → 大コウモリ(羽で 胸の宝石を かくす)
  mureOsa: {
    name: 'バサリンのおさ', src: 'mureOsa', mid: true, move: 'fly', hp: 12000, scale: 2.7, r: 3.9, diveW: 2.3, cy: 0.5, baseY: 6.4, shotMul: 1, slamR: 2.6, col: '#5ad0c8', lit: [1.7, 1.75, 1.75], score: 3500, z: -22, skin: 'wind', sx: 5, sy: 1.8,
    anim(b) { wing(b.model, Math.sin(b.life * 10) * 0.6); b.model.body.rotation.z = Math.sin(b.life * 2) * 0.08; },
    attacks: [
      function* (b) { A.say(b, 'きゅうこうか! よこへ'); A.dive(b); yield 3.6; },
      function* (b) { A.shield(b, 'basaky', 6, { hp: 30 }); S.tip && S.tip('まわりの むれは <b>ロックオン</b>で!'); yield 1.4; A.fan(b, 3, 5); yield 1.8; },
      function* (b) { A.say(b, 'かぜ! はんたいへ なぞって'); A.gust(b, S.px > 0 ? 1 : -1, 2.6, 3.4); yield 3.2; },
      function* (b) { A.fan(b, 3, 5); yield 1.0; A.fan(b, 3, 5, { dy: 1.6 }); yield 1.8; },
    ],
  },
  giantBasaky: {
    name: 'ジャイアントバサリン', src: 'giantBasaky', tight: 0.15, oi: [6.0, 2], move: 'fly', enter: 'over', hp: 37800, scale: 3.2, r: 5.0, diveW: 2.4, cy: 0.5, baseY: 6.8, coreR: 2.2, shotMul: 0.35, slamR: 3, col: '#5ad0c8', lit: [1.7, 1.75, 1.75], score: 11000, z: -23, sway: 3.5, skin: 'wind', sx: 5, sy: 1.6,
    *miseba(b) { A.say(b, 'もりの おおたつまき! みどりへ'); let s = S.px < -2 ? 0 : S.px > 2 ? 2 : 1; for (const T of [2.6, 2.6, 2.5, 2.5]) { s = s === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1; A.lanes(b, s, T); Engine.shake(0.4); yield 1.75; } yield 1.6; },
    intro: 'そらから くるぞ!', tip: 'はねが ひらいたら むねの <b>ほうせき</b>を ねらおう', kakuseiText: 'もっと はやくなった!',
    weak: (b) => [b.x, b.y + 0.2 * b.def.scale, b.z + 1.42 * b.def.scale + 0.3], open: (b) => b.dive || b.gust || (b.life % 8.5) < 6,
    anim(b, dt) {
      const m = b.model, cl = b.def.open(b) ? 0 : 1; b.cl = damp(b.cl || 0, cl, 6, dt); const f = Math.sin(b.life * (b.phase === 2 ? 11 : 8)) * 0.55 * (1 - b.cl);
      m.wl.rotation.set(0, b.cl * 1.35, -f); m.wr.rotation.set(0, -b.cl * 1.35, f); m.wl.position.z = m.wr.position.z = b.cl * 1.5;      // 羽で 胸を かくす
    },
    attacks: [
      function* (b) { A.fan(b, 3, 5); yield 1.6; },
      function* (b) { A.say(b, 'きゅうこうか! よこへ'); A.dive(b); yield 3.7; },
      function* (b) { A.say(b, 'つよい かぜ! はんたいへ'); A.gust(b, S.px > 0 ? 1 : -1); yield 1.2; A.fan(b, 3, 6); yield 2.4; },
      function* (b) { A.say(b, 'おとの わ! まんなかを くぐれ'); A.hole(b, S.px + off(3.2), S.py + off(1.8), 2.4, 2.2); yield 2.8; },
      function* (b) { A.say(b, 'むれを よぶ'); A.shield(b, 'basaky', 7); yield 2.4; A.fan(b, 3, 5); yield 1.4; },
    ],
    kakusei: {
      at: 0.5,
      attacks: [
        function* (b) { A.say(b, 'きゅうこうか 2れんぞく!'); A.dive(b, 1.9); yield 3.3; A.dive(b, 1.8); yield 3.7; },
        function* (b) { A.say(b, 'おとの わ! 2れんぞく'); A.hole(b, S.px + off(3.2), S.py + off(1.6), 2.3, 2.1); yield 1.5; A.hole(b, S.px + off(3.4), S.py + off(1.8), 2.3, 2.1); yield 2.6; },
        function* (b) { A.say(b, 'つよい かぜ! はんたいへ'); const d = S.px > 0 ? 1 : -1; A.gust(b, d, 2.6); yield 3.0; A.gust(b, -d, 2.6); yield 3.0; },
        function* (b) { A.fan(b, 5, 9); yield 1.2; A.shield(b, 'basaky', 6); yield 2.4; },
      ],
    },
  },
  // ---- 3面 どうくつ: 大岩 → 岩の巨人(うでを とばすと 胸が 開く)
  iwakoroDai: {
    name: 'イワコロ大', src: 'iwakoroDai', slow: 0.88, mid: true, hp: 12500, scale: 3.3, r: 5.0, cy: 0, baseY: 5.4, hopH: 2.6, shotMul: 1, slamR: 2.9, halo: [0.6, 0.55, 1], col: '#c8c0e0', lit: [1.9, 1.65, 1.6], score: 4000, z: -22, skin: 'rock', splash: '#c8c0e0',
    anim(b, dt) { b.model.ball.rotation.x += dt * (b.leap ? 14 : 5); b.model.ball.rotation.z = Math.sin(b.life) * 0.3; },
    attacks: [
      function* (b) { A.say(b, 'ころがり タックル!'); yield* hop(b, 1); },
      function* (b) { A.say(b, 'いわが ふる! まるから でろ'); A.meteor(b, 3, 2.0, 2.0, 0.6); yield 3.4; },
      function* (b) { A.say(b, 'いわの かべ! あいた ところへ'); A.lanes(b, S.px < -2 ? 1 + (Math.random() * 2 | 0) : S.px > 2 ? (Math.random() * 2 | 0) : (Math.random() < 0.5 ? 0 : 2), 2.3); yield 2.9; },
      function* (b) { A.fan(b, 3, 5); yield 1.8; },
    ],
  },
  iwaOtoko: {
    name: 'イワオトコ', src: 'iwaOtoko', tight: 0.15, oi: [5.4, 2], slow: 0.88, move: 'walk', hp: 35000, scale: 2.5, r: 6.0, cy: 6.4, baseY: -0.8, coreR: 2.3, shotMul: 0.35, slamR: 3, halo: [0.6, 0.55, 1], col: '#c8c0e0', lit: [2.0, 1.75, 1.65], score: 12000, z: -22, sway: 3, skin: 'rock', splash: '#d8d0f0',
    *miseba(b) { A.say(b, 'だいじしん! うえへ にげろ'); for (let i = 0; i < 5; i++) { A.wall(b, 'h', 1.8 + i * 0.28, 2.6 + i * 0.28, 2.3); Engine.shake(0.5 + i * 0.15); Fx.wave(b.x, b.z, 2, 16, 0.7, '#d8d0f0'); Sfx.play('slam'); yield 1.5; } yield 1.6; },
    intro: 'いわの きょじんだ!', tip: 'うでを とばすと むねの <b>あかい いし</b>が ひらく!', kakuseiText: 'りょううでを とばす!',
    weak: (b) => [b.x, b.y + 3.3 * b.def.scale, b.z + 1.9 * b.def.scale], open: (b) => b.openT > 0,
    anim(b, dt) {
      const m = b.model, sc = b.def.scale, st = b.life * 6; m.body.rotation.z = Math.sin(st) * 0.05; m.body.rotation.x = b.openT > 0 ? -0.12 : 0;
      for (const [k, s, a] of [['l', -1, m.al], ['r', 1, m.ar]]) {
        const q = b.arms && b.arms[k]; let x = s * 2.5, y = 4.4, z = 0, rx = Math.sin(st + (s > 0 ? 0 : 3.14)) * 0.5, sc2 = 1;
        if (q) {      // うでが とぶ: かまえる → 丸へ → 手前で くだけて もどる
          q.t += dt; const p = q.t / q.T;
          if (p < 0.45) { rx = -2.4 * smooth(p / 0.3); z = 0.6; } else if (p < 1) { const e = smooth((p - 0.45) / 0.55); rx = -1.57; sc2 = 1 + (1.75 / sc - 1) * e; x += ((q.h.x - b.x) / sc - x) * e; y += ((q.h.y - b.y) / sc - y) * e; z = 0.6 + ((-2 - b.z) / sc - 0.6) * e; }
          else { const e = clamp((q.t - q.T - 2.4) / 0.8, 0, 1); sc2 = Math.max(0.01, e); y += (1 - e) * 6; if (e >= 1) b.arms[k] = null; }
        }
        a.position.set(x, y, z); a.rotation.x = rx; a.scale.setScalar(sc2);
      }
    },
    attacks: [
      function* (b) { A.say(b, 'ロケット パンチ! まるから でろ'); A.punch(b, 'l'); yield 5.0; },
      function* (b) { A.say(b, 'いわの かべ! あいた ところへ'); A.lanes(b, Math.random() * 3 | 0, 2.4); yield 3.0; },
      function* (b) { A.fan(b, 3, 5); yield 1.5; },
      function* (b) { A.say(b, 'ロケット パンチ! まるから でろ'); A.punch(b, 'r'); yield 5.0; },
      function* (b) { A.say(b, 'いわが ふる! まるから でろ'); A.meteor(b, 5, 2.0, 1.7); yield 3.6; },
      function* (b) { A.say(b, 'じひびき! うえへ'); A.wall(b, 'h', 2.0, 2.6, 2.0); yield 2.6; },
    ],
    kakusei: {
      at: 0.5,
      attacks: [
        function* (b) { A.say(b, 'りょううで パンチ!'); A.punch(b, 'l', 1.6); yield 1.3; A.punch(b, 'r', 1.6); yield 5.2; },
        function* (b) { A.say(b, 'いわの かべ 2れんぞく!'); A.lanes(b, Math.random() * 3 | 0, 2.3); yield 1.8; A.lanes(b, Math.random() * 3 | 0, 2.3); yield 2.9; },
        function* (b) { A.say(b, 'ロケット パンチ!'); A.punch(b, 'l', 1.5); yield 2.2; A.fan(b, 5, 8); yield 2.8; },
        function* (b) { A.say(b, 'じひびき! うえへ'); A.wall(b, 'h', 2.0, 2.6, 1.9); yield 1.2; A.meteor(b, 4, 1.9, 1.8); yield 3.4; },
      ],
    },
  },
  // ---- 4面 はかば: 3きょうだい → おばけの ぬし(消える・分身)
  yurei3: {
    name: 'ユウレイ3きょうだい', src: 'yurei3', mid: true, move: 'float', hp: 11500, scale: 3.0, r: 4.6, cy: 3.4, baseY: 2.2, shotMul: 1, slamR: 2.7, halo: [0.55, 0.45, 1], col: '#d8d0ff', score: 4500, z: -22, skin: 'ghost', ghost: true, sx: 3, sy: 1.0,
    anim(b, dt) {      // 3人が 輪になって まわる。へるたびに 1人ずつ にげる
      const n = b.hp > b.maxHp * 0.66 ? 3 : b.hp > b.maxHp * 0.33 ? 2 : 1; b.gone = b.gone || [1, 1, 1];
      b.model.g.forEach((m, i) => { const a = b.life * 1.1 + i * 2.094, on = i < n ? 1 : 0; b.gone[i] = damp(b.gone[i], on, 4, dt); m.position.set(Math.cos(a) * 2.5, Math.sin(b.life * 3 + i * 2.1) * 0.3 + (1 - b.gone[i]) * 5, Math.sin(a) * 1.6); m.scale.setScalar(0.72 * Math.max(0.01, b.gone[i])); m.rotation.z = Math.sin(b.life * 2 + i) * 0.12; });
    },
    attacks: [
      function* (b) { A.say(b, 'じゅんばんに うつよ'); for (let i = 0; i < 3; i++) { A.fan(b, 1, 0); yield 0.45; } yield 1.4; },
      function* (b) { A.warp(b, off(5)); yield 0.9; A.say(b, 'おいかける ひかり! よこへ'); A.snipe(b); yield 1.0; A.snipe(b); yield 2.2; },
      function* (b) { A.say(b, 'ひとだまの かべ! すきまへ'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.3); yield 2.9; },
    ],
  },
  ghostLord: {
    name: 'ゴーストロード', src: 'ghostLord', tight: 0.2, oi: [6.0, 2], move: 'float', enter: 'fade', hp: 27500, scale: 2.9, r: 5.2, cy: 6.0, baseY: -1.4, coreR: 2.3, shotMul: 0.35, slamR: 3, halo: [0.6, 0.45, 1], col: '#c8a8ff', score: 13000, z: -21, sway: 3, skin: 'ghost', ghost: true, sx: 4, sy: 0.9,
    *miseba(b) { A.say(b, 'おばけの ぎょうれつ! すきまへ'); const d = S.px > 0 ? -1 : 1; for (let i = 0; i < 3; i++) { A.curtain(b, d * [2.6, 0.2, -2.2][i], [5, 5.8, 5][i], 3.3, 2.7); yield 2.8; } yield 1.5; },
    intro: 'おばけの ぬしが でた!', tip: 'ろうそくの <b>むらさきの いし</b>を ねらおう', kakuseiText: 'ぶんしん! ひかる いしが ほんもの',
    weak: (b) => [b.x, b.y + 4.0 * b.def.scale, b.z + 1.2 * b.def.scale], open: (b) => b.vis > 0.5,
    anim(b, dt) {
      const m = b.model, sc = b.def.scale; m.body.rotation.z = Math.sin(b.life * 1.3) * 0.06;
      for (const [s, a] of [[-1, m.al], [1, m.ar]]) {
        let x = s * 1.55, y = 2.5 + Math.sin(b.life * 3 + s) * 0.2, z = 0.3, q = 1;
        if (b.clap) { const p = Math.min(1, b.clap.t / b.clap.T), e = smooth(p / 0.55), c = smooth((p - 0.72) / 0.28); x += (s * (11 - 9.4 * c) / sc - b.x / sc - x) * e; y += ((b.clap.h.c - b.y) / sc + 0.5 - y) * e; z += ((-1 - b.z) / sc - z) * e; q = 1 + e * 0.5; }
        a.position.set(x, y, z); a.scale.setScalar(q);
      }
      if (b.clap) { b.clap.t += dt; if (b.clap.t > b.clap.T + 0.35) b.clap = null; }
    },
    attacks: [
      function* (b) { A.say(b, 'ひとだまの かべ! すきまへ'); A.curtain(b, S.px + off(3.6), S.py + off(1.8), 2.3, 2.3); yield 2.9; },
      function* (b) { A.warp(b, off(5)); yield 0.9; A.fan(b, 3, 5); yield 1.6; },
      function* (b) { A.say(b, 'りょうてで はさむ! うえか したへ'); A.clap(b); yield 2.8; },
      function* (b) { A.say(b, 'おいかける ひかり! よこへ'); A.snipe(b); yield 1.1; A.snipe(b); yield 2.3; },
      function* (b) { A.warp(b, -b.x); yield 0.9; A.shield(b, 'yurei', 5, { s: 2.7, r: 1.6, hp: 45 }); yield 2.6; },
    ],
    kakusei: {
      at: 0.55,
      attacks: [
        function* (b) { A.say(b, 'ぶんしん! ひかる いしが ほんもの'); A.clones(b, 7); yield 1.4; A.fan(b, 3, 5); yield 1.6; A.snipe(b); yield 2.6; A.fan(b, 3, 5); yield 1.6; },
        function* (b) { A.say(b, 'ひとだまの かべ 2れんぞく!'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.2); yield 1.6; A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.2); yield 2.7; },
        function* (b) { A.warp(b, off(5)); yield 0.8; A.say(b, 'りょうてで はさむ!'); A.clap(b, 1.6); yield 2.6; },
        function* (b) { A.say(b, 'はんぶん! ひかる ほうへ'); A.half(b, S.px > 0 ? 1 : -1, 2.1); yield 1.4; A.warp(b, off(4)); yield 1.4; },
      ],
    },
  },
  // ---- 5面 かざん: 火の鳥 → 赤い竜(第2形態は 口が 弱点)
  hinotori: {
    name: 'ひのとり', src: 'hinotori', slow: 0.92, diveW: 2.4, mid: true, move: 'fly', hp: 11500, scale: 2.35, r: 4.2, cy: 0.5, baseY: 6.6, shotMul: 1, slamR: 2.6, halo: [0.9, 0.5, 0.2], col: '#ffb04a', score: 5000, z: -22, skin: 'fire', sx: 4.5, sy: 2,
    anim(b) { wing(b.model, Math.sin(b.life * 9) * 0.6); if (Math.random() < 0.4) Fx.spark(b.x + rnd(-3, 3), b.y + rnd(-1.5, 1.5), b.z, '#ffb04a', 1.6, 0.5, rnd(-2, 2), rnd(-4, 1), 12); },
    attacks: [
      function* (b) { A.say(b, 'ひの きゅうこうか! よこへ'); A.dive(b, 1.6); yield 2.9; A.dive(b, 1.5); yield 3.4; },
      function* (b) { A.say(b, 'ひのたまの あめ! まるから でろ'); A.meteor(b, 6, 1.9, 1.7, 0.42); yield 4.2; },
      function* (b) { A.fan(b, 5, 8); yield 1.7; },
      function* (b) { A.say(b, 'ひの かべ! うえか したへ'); A.wall(b, 'h', S.py, 1.7, 1.9, { skin: 'fire' }); yield 2.5; },
    ],
  },
  drago: {
    name: 'かざんりゅう ドラゴ', src: 'drago', tight: 0.35, oi: [3.4, 2], move: 'fly', hp: 27500, scale: 2.5, r: 6.0, cy: 6.0, baseY: -1.8, coreR: 2.3, shotMul: 0.35, slamR: 3.2, halo: [0.8, 0.32, 0.12], col: '#ff8a4a', score: 16000, z: -23, sway: 3.5, skin: 'fire', splash: '#ffb04a', sx: 4.5, sy: 1.2,
    *miseba(b) { A.say(b, 'だいふんか! はんたいがわへ'); let d = S.px > 0 ? 1 : -1; for (let i = 0; i < 4; i++) { A.half(b, d, 2.3); d = -d; Engine.shake(0.6); for (let n = 0; n < 10; n++) Fx.spark(b.x + rnd(-6, 6), 0.4, b.z + rnd(-4, 2), n % 2 ? '#ffb04a' : '#ff6a2a', 2.4, 0.9, rnd(-5, 5), rnd(14, 26), 16); yield 1.85; } yield 1.4; },
    intro: 'ようがんから りゅうが でた!', tip: 'むねの <b>ほうせき</b>を ねらおう', kakuseiText: 'だい2けいたい! よわいのは くち!',
    weak: (b) => (b.phase === 2 ? [b.x, b.y + (b.model.head.position.y + 0.1) * b.def.scale * b.big, b.z + (b.model.head.position.z + 1.6) * b.def.scale * b.big] : [b.x, b.y + 2.45 * b.def.scale, b.z + 2.3 * b.def.scale]),
    anim(b, dt) {
      const m = b.model; wing(m, Math.sin(b.life * (b.phase === 2 ? 6.5 : 5)) * 0.5);
      const br = b.breathT > 0 ? 1 : 0; b.hk = damp(b.hk || 0, br, 5, dt); m.head.rotation.x = b.hk * 0.35 + Math.sin(b.life * 2) * 0.05; m.head.position.y = 4.85 - b.hk * 0.6 - (b.phase === 2 ? 1.2 : 0); m.head.position.z = 1.55 + b.hk * 0.6;
      const u = b.breathS ? clamp(1 - b.breathT / b.breathS, 0, 1) : 0; m.head.rotation.y = b.hk * -(b.breathDir || 1) * (1 - 2 * u) * 0.5;
      if (Math.random() < 0.3) Fx.spark(b.x + rnd(-4, 4), b.y + rnd(0, 6), b.z, '#ff9a3a', 1.4, 0.6, rnd(-2, 2), rnd(2, 6), 10);
    },
    attacks: [
      function* (b) { A.say(b, 'ひの いき! ひかる れつへ'); A.breath(b, S.px > 0 ? -1 : 1); yield 4.0; },
      function* (b) { A.fan(b, 3, 5); yield 1.5; },
      function* (b) { A.say(b, 'ひのたまの あめ! まるから でろ'); A.meteor(b, 5, 2.0, 1.8); yield 3.6; },
      function* (b) { A.say(b, 'とっしん! よこへ'); A.dive(b, 1.8); yield 3.8; },
      function* (b) { A.say(b, 'しっぽ! はんたいがわへ'); A.half(b, S.px > 0 ? 1 : -1, 2.0); yield 2.7; },
    ],
    kakusei: {
      at: 0.4, heal: 0.2, grow: 1.18,
      attacks: [
        function* (b) { A.say(b, 'おうふく ひの いき!'); const d = S.px > 0 ? -1 : 1; A.breath(b, d, 1.6, 0.45); yield 3.1; A.breath(b, -d, 1.6, 0.45); yield 3.7; },
        function* (b) { A.say(b, 'ほのおの わ! まんなかを くぐれ'); A.hole(b, S.px + off(3.2), S.py + off(1.6), 2.3, 2.1); yield 1.5; A.hole(b, S.px + off(3.4), S.py + off(1.8), 2.3, 2.1); yield 2.7; },
        function* (b) { A.say(b, 'とっしん 2れんぞく!'); A.dive(b, 1.6); yield 3.0; A.dive(b, 1.5); yield 3.5; },
        function* (b) { A.meteor(b, 6, 2.0, 1.7, 0.38); yield 2.6; A.say(b, 'しっぽ! はんたいがわへ'); A.half(b, S.px > 0 ? 1 : -1, 1.9); yield 2.7; },
        function* (b) { A.say(b, 'マグマの はしら! あいた ところへ'); A.lanes(b, Math.random() * 3 | 0, 2.2); yield 1.7; A.lanes(b, Math.random() * 3 | 0, 2.2); yield 2.8; },
      ],
    },
  },
  // ---- 6面 こおり: ゆきおとこ(大玉ころがし)→ アイスゴーレム(まわりの こおりを こわすと 胸の石が 開く)
  yukiOtoko: {
    name: 'ゆきおとこ', src: 'yukiOtoko', mid: true, hp: 13500, scale: 2.3, r: 4.8, cy: 5.4, baseY: -0.2, hopH: 2.4, shotMul: 1, slamR: 3.0, col: '#dfeaff', score: 5500, z: -22, skin: 'ice', splash: '#f0faff',
    anim(b, dt) { armsFly(b, dt, 2.1, 3.6, 0.3, casting(b, dt)); },
    attacks: [
      function* (b) { A.say(b, 'ゆきだま ころがし! よこか うえへ'); A.rollball(b, 2.0, 2.7); yield 1.5; A.rollball(b, 1.8, 2.5); yield 2.7; },
      function* (b) { A.say(b, 'ゆきだまなげ! まるから でろ'); A.meteor(b, 4, 1.9, 1.6, 0.45); yield 3.4; },
      function* (b) { A.say(b, 'のしかかり!'); yield* hop(b, 1); },
      function* (b) { A.say(b, 'ふぶき! はんたいへ なぞって'); A.gust(b, S.px > 0 ? 1 : -1, 2.6, 4); yield 1.0; A.fan(b, 3, 5); yield 2.2; },
    ],
  },
  iceGolem: {
    name: 'アイスゴーレム', src: 'iceGolem', tight: 0.3, oi: [4.6, 2], move: 'walk', hp: 36500, scale: 2.3, r: 5.6, cy: 5.8, baseY: -0.6, coreR: 2.2, shotMul: 0.3, slamR: 3, halo: [0.35, 0.75, 1], col: '#9ae6ff', lit: [2.5, 2.2, 1.9], score: 17000, z: -22, sway: 3, skin: 'ice', splash: '#e8f8ff',
    intro: 'こおりの きょじんだ!', tip: 'まわりの <b>こおり</b>を こわすと むねが ひらく!', kakuseiText: 'こおりが あつく なった!',
    guard: { n: 4, hp: 170, r: 4.4, open: 9, s: 1.0, col: '#bff2ff' },
    weak: (b) => [b.x, b.y + 3.3 * b.def.scale * b.big, b.z + 1.9 * b.def.scale * b.big], open: (b) => b.openT > 0,
    anim(b, dt) { b.model.body.rotation.z = Math.sin(b.life * 6) * 0.05; b.model.body.rotation.x = b.openT > 0 ? -0.12 : 0; armsFly(b, dt, 2.55, 4.4, 0.5, casting(b, dt)); },
    attacks: [
      function* (b) { A.say(b, 'こおりの はしら! ななめに よけろ'); A.slash(b, off(0.7), 1.8, 1.3); yield 2.7; },
      function* (b) { A.say(b, 'つららが ふる! まるから でろ'); A.meteor(b, 5, 1.9, 1.7, 0.45); yield 3.6; },
      function* (b) { A.fan(b, 3, 5); yield 1.5; },
      function* (b) { A.say(b, 'こおりの かべ! あいた ところへ'); A.lanes(b, Math.random() * 3 | 0, 2.3); yield 2.8; },
      function* (b) { A.say(b, 'じひびき! うえへ'); A.wall(b, 'h', 2.0, 2.6, 2.0); yield 2.5; },
    ],
    kakusei: {
      at: 0.5, grow: 1.12,
      attacks: [
        function* (b) { A.say(b, 'ななめ 2れんぞく!'); A.slash(b, 0.7, 1.7, 1.3); yield 1.4; A.slash(b, -0.7, 1.6, 1.3); yield 2.6; },
        function* (b) { A.say(b, 'だいふぶき! かぜに さからえ'); A.gust(b, S.px > 0 ? 1 : -1, 3.0, 4.6); A.meteor(b, 3, 1.8, 1.9, 0.5); yield 3.8; },
        function* (b) { A.say(b, 'こおりの まど! すきまへ'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.2); yield 1.6; A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.2); yield 2.7; },
        function* (b) { A.say(b, 'こおりの パンチ! まるから でろ'); A.punch(b, Math.random() < 0.5 ? 'l' : 'r', 1.6); yield 2.4; A.fan(b, 5, 8); yield 1.6; },
      ],
    },
  },
  // ---- 7面 てんくう: かみなりぐも → ヘルバード(きゅうこうかの あと 胸の石が 開く)
  kaminariGumo: {
    name: 'かみなりぐも', src: 'kaminariGumo', mid: true, move: 'float', hp: 14500, scale: 3.0, r: 4.4, cy: 0.4, baseY: 7.0, shotMul: 1, slamR: 2.8, col: '#fff06a', score: 6000, z: -22, skin: 'bolt', sx: 5, sy: 1.4,
    anim(b) { const m = b.model; m.body.scale.setScalar(1 + Math.sin(b.life * 3) * 0.05); m.b1.visible = Math.sin(b.life * 9) > -0.3; m.b2.visible = Math.sin(b.life * 9 + 2) > -0.3; },
    attacks: [
      function* (b) { A.say(b, 'かみなり! ひかった ところから でろ'); A.bolts(b, 3, 1.9, 0.6); yield 3.9; },
      function* (b) { A.fan(b, 3, 6); yield 1.6; },
      function* (b) { A.say(b, 'かみなりの カーテン! すきまへ'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.4, 2.1); yield 2.7; },
      function* (b) { A.say(b, 'いなずまぎり! せんから はなれろ'); A.slash(b, off(0.6), 1.8, 1.3); yield 1.4; A.bolts(b, 2, 1.9, 0.6); yield 3.3; },
    ],
  },
  hellBird: {
    name: 'ヘルバード', src: 'hellBird', tight: 0.4, oi: [3.1, 2], move: 'fly', hp: 34000, scale: 3.15, r: 5.0, cy: 0.5, baseY: 6.4, coreR: 2.2, shotMul: 0.35, slamR: 3, col: '#c08aff', lit: [1.7, 1.6, 1.7], score: 18000, z: -23, sway: 3.5, skin: 'wind', splash: '#e8f0ff', sx: 5.5, sy: 1.8,
    intro: 'くもの したから くるぞ!', tip: 'きゅうこうかの あと <b>むねの いし</b>が ひらく!', kakuseiText: 'かぜが つよく なった!',
    weak: (b) => [b.x, b.y + 0.1, b.z + 2.0 * b.def.scale * b.big], open: (b) => b.openT > 0,
    anim(b) { const f = Math.sin(b.life * (b.phase > 1 ? 9 : 7)) * (b.openT > 0 && !b.dive ? 0.25 : 0.55); wing(b.model, f); if (Math.random() < 0.3) Fx.spark(b.x + rnd(-6, 6), b.y + rnd(-2, 2), b.z, '#c0a0ff', 1.6, 0.6, rnd(-2, 2), rnd(-5, 0), 10); },
    attacks: [
      function* (b) { A.say(b, 'きゅうこうか! よこへ'); A.dive(b, 1.7); yield 3.2; b.openT = 5.5; sayBand('いまだ! むねを うて', '#ffe85a'); yield 2.4; },
      function* (b) { A.say(b, 'はねの かべ! うえか したへ'); A.wall(b, 'h', S.py, 1.7, 1.9); yield 1.3; A.wall(b, 'h', S.py, 1.6, 1.9); yield 2.6; },
      function* (b) { A.say(b, 'とっぷう! はんたいへ なぞって'); A.gust(b, S.px > 0 ? 1 : -1, 2.8, 4.8); yield 0.8; A.fan(b, 3, 5); yield 2.6; b.openT = 4; },
      function* (b) { A.say(b, 'はねの あめ! まるから でろ'); A.meteor(b, 5, 1.8, 1.7, 0.42); yield 3.6; b.openT = 4; },
    ],
    kakusei: {
      at: 0.5, grow: 1.1,
      attacks: [
        function* (b) { A.say(b, 'きゅうこうか 2れんぞく!'); A.dive(b, 1.6); yield 3.0; A.dive(b, 1.5); yield 3.1; b.openT = 5.5; sayBand('いまだ! むねを うて', '#ffe85a'); yield 2.2; },
        function* (b) { A.say(b, 'おおたつまき! あいた ところへ'); const s = Math.random() * 3 | 0; A.lanes(b, s, 2.2); yield 1.9; A.lanes(b, s === 1 ? 2 : 1, 2.2); yield 2.9; b.openT = 4.5; },
        function* (b) { A.say(b, 'かみなり おとし! うごきつづけろ'); A.bolts(b, 5, 1.6, 0.5); yield 4.4; b.openT = 4.5; },
        function* (b) { A.say(b, 'うしろから くる!'); A.pass(b); yield 4.6; b.openT = 4; },
      ],
    },
  },
  // ---- 8面 やみのもり: やみのマドウシ(きえる・きり)→ ブラックドラゴ(どくの きりの上から 角を ねらう)
  yamiMadoushi: {
    name: 'やみのマドウシ', src: 'yamiMadoushi', mid: true, move: 'float', hp: 15000, scale: 1.95, r: 3.8, cy: 4.2, baseY: 0.4, shotMul: 1, slamR: 2.6, halo: [0.6, 0.4, 1], col: '#c08aff', lit: [1.7, 1.6, 1.8], score: 6500, z: -22, skin: 'dark', sx: 5, sy: 1.2,
    anim(b, dt) { const c = casting(b, dt), m = b.model; m.ar.rotation.x = -c * 1.5 + Math.sin(b.life * 2) * 0.06; m.al.rotation.x = -c * 2.4 - Math.sin(b.life * 2) * 0.06; m.body.position.y = Math.sin(b.life * 1.6) * 0.12; },
    attacks: [
      function* (b) { A.warp(b, S.px > 0 ? -4 : 4); yield 1.0; A.fan(b, 5, 8); yield 1.7; },
      function* (b) { A.say(b, 'どくの きり! うえへ にげろ'); A.mist(b, 4.4, 5.0); yield 1.6; A.meteor(b, 3, 1.6, 1.7, 0.6); yield 4.2; },
      function* (b) { A.say(b, 'やみの まど! すきまへ'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.4, 2.1); yield 2.8; },
      function* (b) { A.say(b, 'ひかる めの おばけ!'); A.shield(b, 'yurei', 4); yield 1.4; A.warp(b, off(4)); yield 1.4; },
    ],
  },
  blackDrago: {
    name: 'ブラックドラゴ', src: 'blackDrago', tight: 0.4, oi: [3.0, 3], slow: 0.86, move: 'fly', hp: 42000, scale: 2.5, r: 6.0, cy: 6.0, baseY: -1.6, coreR: 2.3, shotMul: 0.35, slamR: 3.2, halo: [0.6, 0.35, 1], col: '#a88aff', lit: [2.7, 2.6, 2.8], score: 19000, z: -23, sway: 6, skin: 'shade', calm2: true, splash: '#d0b0ff', sx: 4.8, sy: 1.4,
    intro: 'やみの なかに おおきな かげ…!', tip: 'どくの きりは <b>うえ</b>へ。むねの いしを ねらおう', kakuseiText: 'よわいのは くち! ねらおう',
    weak: (b) => (b.phase > 1 ? [b.x, b.y + (b.model.head.position.y + 0.1) * b.def.scale * b.big, b.z + (b.model.head.position.z + 1.6) * b.def.scale * b.big] : [b.x, b.y + 2.45 * b.def.scale, b.z + 2.3 * b.def.scale]),
    anim(b, dt) { const m = b.model; wing(m, Math.sin(b.life * 5.4) * 0.5); const br = b.breathT > 0 ? 1 : 0; b.hk = damp(b.hk || 0, br, 5, dt); m.head.rotation.x = b.hk * 0.35; m.head.position.y = 4.85 - b.hk * 0.6 - (b.phase > 1 ? 0.7 : 0); m.head.position.z = 1.55 + b.hk * 0.6; const u = b.breathS ? clamp(1 - b.breathT / b.breathS, 0, 1) : 0; m.head.rotation.y = b.hk * -(b.breathDir || 1) * (1 - 2 * u) * 0.5; if (Math.random() < 0.3) Fx.spark(b.x + rnd(-4, 4), b.y + rnd(0, 6), b.z, '#b07aff', 1.6, 0.7, rnd(-2, 2), rnd(1, 4), 4); },
    attacks: [
      function* (b) { A.say(b, 'やみの いき! ひかる れつへ'); A.breath(b, S.px > 0 ? -1 : 1); yield 4.0; },
      function* (b) { A.say(b, 'どくの きり! うえへ'); A.mist(b, 4.2, 5.4); yield 3.0; A.bolts(b, 2, 1.9, 0.7); yield 3.0; },
      function* (b) { A.say(b, 'とっしん! よこへ'); A.dive(b, 1.8); yield 3.6; },
      function* (b) { A.say(b, 'つめ! せんから はなれろ'); A.slash(b, off(0.8), 1.7, 1.4); yield 2.5; },
    ],
    kakusei: {
      at: 0.5, grow: 1.12,
      attacks: [
        function* (b) { A.say(b, 'ふかい きり! うえで よけろ'); A.mist(b, 4.8, 7.5); yield 1.6; A.snipe(b, 1.4, 1.7); yield 2.0; A.snipe(b, 1.4, 1.6); yield 3.4; },
        function* (b) { A.say(b, 'つめ 2れんぞく!'); A.slash(b, 0.8, 1.9, 1.3); yield 1.7; A.slash(b, -0.8, 1.8, 1.3); yield 2.8; },
        function* (b) { A.say(b, 'おうふく やみの いき!'); const d = S.px > 0 ? -1 : 1; A.breath(b, d, 1.8, 0.5); yield 3.5; A.breath(b, -d, 1.8, 0.5); yield 4.0; },
        function* (b) { A.say(b, 'やみの わ! まんなかを くぐれ'); A.hole(b, S.px + off(3.2), S.py + off(1.6), 2.6, 2.3); yield 1.9; A.hole(b, S.px + off(3.0), S.py + off(1.6), 2.6, 2.3); yield 3.0; },
      ],
    },
  },
  // ---- 9面 しろのまえ: てつのもんばん → やみのきし(ぶきを ふった あとに 胸の石が 開く・分身・十字ぎり)
  tetsuMonban: {
    name: 'てつのもんばん', src: 'tetsuMonban', mid: true, move: 'walk', hp: 17000, scale: 1.9, r: 4.2, cy: 4.2, baseY: -0.3, shotMul: 0.8, slamR: 2.8, halo: [0.5, 0.65, 1], col: '#d8e0ff', lit: [1.4, 1.4, 1.4], score: 7000, z: -22, skin: 'steel', sway: 3,
    anim(b, dt) { const c = casting(b, dt), m = b.model; m.ar.rotation.x = -c * 2.3 + Math.sin(b.life * 3) * 0.12; m.al.rotation.x = -0.25 + Math.sin(b.life * 3 + 3) * 0.1; m.body.position.y = Math.abs(Math.sin(b.life * 4)) * 0.12; },
    attacks: [
      function* (b) { A.say(b, 'たてぎり! よこへ'); A.snipe(b, 1.5, 1.7); yield 2.4; },
      function* (b) { A.say(b, 'よこなぎ! うえか したへ'); A.wall(b, 'h', S.py, 1.8, 1.8); yield 2.5; },
      function* (b) { A.say(b, 'たての とっしん! はんたいがわへ'); A.half(b, S.px > 0 ? 1 : -1, 2.0); yield 2.7; },
      function* (b) { A.say(b, 'てつの たま! まるから でろ'); A.meteor(b, 4, 1.8, 1.7, 0.45); yield 3.2; },
    ],
  },
  yamiKishi: {
    name: 'やみのきし', src: 'yamiKishi', tight: 0.4, oi: [3.0, 3], move: 'float', gift: true, hp: 42000, scale: 2.2, r: 5.0, cy: 5.0, baseY: -0.4, coreR: 2.2, shotMul: 0.35, slamR: 3, halo: [0.7, 0.5, 1], col: '#d0a0ff', lit: [3.0, 2.8, 3.1], score: 21000, z: -22, sway: 3, skin: 'dark', splash: '#e0d0ff', sx: 4, sy: 0.6,
    intro: 'もんの まえに きしが いる!', tip: 'けんを ふった あと <b>むねの いし</b>が ひらく!', kakuseiText: 'ほんきの けんだ!',
    weak: (b) => [b.x, b.y + 3.3 * b.def.scale * b.big, b.z + 1.5 * b.def.scale * b.big], open: (b) => b.openT > 0,
    anim(b, dt) { const c = casting(b, dt), m = b.model; m.ar.rotation.x = -c * 2.5 + Math.sin(b.life * 2.4) * 0.12; m.ar.rotation.z = c * 0.3; m.al.rotation.x = b.openT > 0 ? 0.6 : -0.5; m.body.position.y = Math.sin(b.life * 2) * 0.12; },
    attacks: [
      function* (b) { A.say(b, 'ななめぎり! せんから はなれろ'); A.slash(b, off(0.8), 1.6, 1.35); yield 2.0; b.openT = 4.2; yield 1.6; },
      function* (b) { A.say(b, 'たてぎり よこぎり!'); A.snipe(b, 1.4, 1.6); yield 1.4; A.wall(b, 'h', S.py, 1.6, 1.6); yield 2.1; b.openT = 4.2; yield 1.6; },
      function* (b) { A.warp(b, S.px > 0 ? -4.5 : 4.5); yield 1.0; A.fan(b, 5, 8); yield 1.6; b.openT = 3; yield 0.6; },
      function* (b) { A.say(b, 'ばってんぎり! うえ した よこへ'); A.slash(b, 0.8, 1.9, 1.15, { follow: 0.8 }); A.slash(b, -0.8, 1.9, 1.15, { follow: 0.8 }); yield 2.3; b.openT = 4.6; yield 1.8; },
    ],
    kakusei: {
      at: 0.5, grow: 1.12,
      attacks: [
        function* (b) { A.say(b, '3れんぞく ぎり!'); A.slash(b, 0.8, 1.6, 1.3); yield 1.3; A.slash(b, -0.8, 1.5, 1.3); yield 1.3; A.snipe(b, 1.4, 1.5); yield 2.0; b.openT = 5; yield 1.8; },
        function* (b) { A.say(b, 'ぶんしん! かんむりが ほんもの'); A.clones(b, 6); yield 1.4; A.fan(b, 5, 8); yield 2.0; b.openT = 4; A.fan(b, 3, 5); yield 1.8; },
        function* (b) { A.say(b, 'やみの とっしん! よこへ'); A.dive(b, 1.6); yield 3.1; b.openT = 4.6; yield 1.6; },
        function* (b) { A.say(b, 'やみの けん! あいた ところへ'); const s = Math.random() * 3 | 0; A.lanes(b, s, 2.2); yield 1.9; A.lanes(b, s === 1 ? 0 : 1, 2.2); yield 2.7; b.openT = 4.6; yield 1.2; },
      ],
    },
  },
  // ---- 10面 まおうのしろ: しにがみコヅチ → まおうゾルガ(3けいたい。今までの 面の わざも 出る)
  shinigamiKozuchi: {
    name: 'しにがみコヅチ', src: 'shinigamiKozuchi', mid: true, hp: 10500, scale: 2.35, r: 4.6, cy: 4.0, baseY: 0, hopH: 2.6, shotMul: 1, slamR: 3.0, halo: [0.7, 0.4, 1], col: '#d08aff', lit: [1.7, 1.6, 1.8], score: 8000, z: -22, skin: 'dark',
    anim(b, dt) { const c = casting(b, dt), m = b.model; m.al.rotation.x = -c * 2.3 + Math.sin(b.life * 3) * 0.2; m.ar.rotation.x = -c * 2.3 - Math.sin(b.life * 3) * 0.2; },
    attacks: [
      function* (b) { A.say(b, 'こづちが ふる! まるから でろ'); A.meteor(b, 5, 1.9, 1.7, 0.4); yield 3.4; },
      function* (b) { A.say(b, 'じひびき! うえへ'); A.wall(b, 'h', 1.9, 2.6, 1.8); yield 1.2; A.wall(b, 'h', 1.9, 2.6, 1.9); yield 2.5; },
      function* (b) { A.say(b, 'のしかかり 2かい!'); yield* hop(b, 2); },
      function* (b) { A.say(b, 'おおたま! よこか うえへ'); A.rollball(b, 1.8, 2.7, { skin: 'dark' }); yield 1.4; A.rollball(b, 1.7, 2.6, { skin: 'dark' }); yield 2.6; },
    ],
  },
  zolga: {
    name: 'まおうゾルガ', src: 'zolga', tight: 0, oi: [15, 2], move: 'float', gift: true, morph: 1.5, dieT: 2.9, hp: 64000, hpD: [0.75, 1, 0.75], scale: 2.55, r: 5.4, cy: 5.2, baseY: -0.2, coreR: 2.3, shotMul: 0.35, slamR: 3.2, halo: [1, 0.45, 0.75], col: '#ff8ad5', lit: [2.5, 2.3, 2.6], score: 40000, z: -22, sway: 3, skin: 'dark', splash: '#ffd0f0', sx: 4, sy: 1.0,
    intro: 'ついに きたな! まおう ゾルガ!', tip: 'むねの <b>あかい いし</b>を ねらおう', kakuseiText: 'つばさが はえた!',
    guard: { form: true, n: 4, hp: 130, r: 4.4, open: 10, s: 1.0, col: '#ff9ae0' },
    weak: (b) => [b.x, b.y + 2.8 * b.def.scale * b.big, b.z + 1.3 * b.def.scale * b.big], open: (b) => b.phase < 3 || b.openT > 0,
    anim(b, dt) { const c = casting(b, dt), m = b.model; m.ar.rotation.x = -c * 1.7 + Math.sin(b.life * 2) * 0.06; m.al.rotation.x = -c * 2.4 - Math.sin(b.life * 2) * 0.06; m.body.position.y = Math.sin(b.life * 1.6) * 0.14; if (b.phase > 1) { m.wl.visible = m.wr.visible = true; const f = Math.sin(b.life * 4) * 0.28; m.wl.rotation.y = 0.3 + f; m.wr.rotation.y = -0.3 - f; } if (b.phase > 2 && Math.random() < 0.4) Fx.spark(b.x + rnd(-6, 6), rnd(0, 3), b.z + 2, '#ff8ad5', 2, 0.8, rnd(-1, 1), rnd(4, 9), 0); },
    attacks: [
      function* (b) { A.say(b, 'やみの たま! まるから でろ'); A.meteor(b, 4, 1.9, 1.7, 0.42); yield 3.2; },
      function* (b) { A.say(b, 'ワープ!'); A.warp(b, S.px > 0 ? -4.5 : 4.5); yield 1.0; A.fan(b, 5, 8); yield 1.8; },
      function* (b) { A.say(b, 'なみの わ! まんなかを くぐれ'); A.hole(b, S.px + off(3.2), S.py + off(1.6), 2.4, 2.1); yield 2.6; },
      function* (b) { A.say(b, 'やみの かべ! うえか したへ'); A.wall(b, 'h', S.py, 1.8, 1.8); yield 1.3; A.snipe(b, 1.4, 1.6); yield 2.3; },
    ],
    forms: [
      { at: 0.68, grow: 1.1, text: 'つばさが はえた! よけて うとう',
        attacks: [
          function* (b) { A.say(b, 'ひの いき! ひかる れつへ'); A.breath(b, S.px > 0 ? -1 : 1, 1.6, 0.48); yield 3.8; },
          function* (b) { A.say(b, 'かみなり! うごきつづけろ'); A.bolts(b, 4, 1.6, 0.5); yield 3.8; },
          function* (b) { A.say(b, 'とっしん! よこへ'); A.dive(b, 1.6); yield 3.4; },
          function* (b) { A.say(b, 'こおりの まど! すきまへ'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.4, 2.1); yield 1.6; A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.4, 2.1); yield 2.7; },
        ] },
      { at: 0.36, grow: 1.28, on: (b) => makeGuard(b), text: 'まわりの いしを こわそう!',
        attacks: [
          // いままでの 面の わざが 1面から じゅんばんに 出る
          function* (b) { A.say(b, 'プルンの なみの わ! まんなかへ'); A.hole(b, S.px + off(3.2), S.py + off(1.6), 2.4, 2.0); yield 2.5; },
          function* (b) { A.say(b, 'バサリンの きゅうこうか! よこへ'); A.dive(b, 1.6); yield 3.4; },
          function* (b) { A.say(b, 'いわの かべ! あいた ところへ'); const s = Math.random() < 0.5 ? 0 : 2; A.lanes(b, s, 2.1, 'rock'); yield 1.8; A.lanes(b, 2 - s, 2.2, 'rock'); yield 2.7; },
          function* (b) { A.say(b, 'ゴーストの ワープ!'); A.warp(b, S.px > 0 ? -4.5 : 4.5); yield 1.0; A.half(b, S.px > 0 ? 1 : -1, 1.8, 'ghost'); yield 2.4; },
          function* (b) { A.say(b, 'ドラゴの ひの いき! ひかる れつへ'); A.breath(b, S.px > 0 ? -1 : 1, 1.6, 0.45, 'fire'); yield 3.5; },
          function* (b) { A.say(b, 'こおりの ばってんぎり! せんから でろ'); A.slash(b, 0.8, 1.9, 1.15, { follow: 0.8, skin: 'ice' }); A.slash(b, -0.8, 1.9, 1.15, { follow: 0.8, skin: 'ice' }); yield 2.7; },
          function* (b) { A.say(b, 'てんくうの かみなり! うごきつづけろ'); A.bolts(b, 4, 1.7, 0.5); yield 3.8; },
          function* (b) { A.say(b, 'やみの きり! うえで よけろ'); A.mist(b, 4.4, 4.2); yield 1.7; A.snipe(b, 1.4, 1.7); yield 2.8; },
          function* (b) { A.say(b, 'きしの たてぎり よこぎり!'); A.snipe(b, 1.4, 1.6); yield 1.3; A.wall(b, 'h', S.py, 1.7, 1.7, { skin: 'steel' }); yield 2.4; },
          function* (b) { A.say(b, 'まおうの いんせき! まるから でろ'); A.meteor(b, 6, 2.0, 1.7, 0.4); yield 4.0; },
        ] },
    ],
  },
};

// 形態: kakusei: {…} なら 第2形態まで。forms: [{…}, {…}] と書くと 第3形態まで(まおうゾルガ)
const formsOf = (def) => def.forms || (def.kakusei ? [def.kakusei] : []);
const formOf = (b) => formsOf(b.def)[b.phase - 2] || null;
const K2 = (b) => { const f = formOf(b); return (f && f.grow) || 0; };
const def0 = (b) => b.def.cy + b.def.r;

// 体のふちと 上がわが 光る(うしろから 光が当たった形)。暗い面でも 姿が はっきり見えるように。部品は 増えない
function rimLit(mat, c, k) {
  const f = mat.onBeforeCompile, u = { value: new THREE.Vector3(c[0] * k, c[1] * k, c[2] * k) }, aw = mat.userData.aw = { value: 0 };      // aw = かくせい(0〜1)。りんかくだけ 赤く光る
  mat.onBeforeCompile = (sh, r) => { f(sh, r); sh.uniforms.uRim = u; sh.uniforms.uAw = aw; sh.fragmentShader = 'uniform vec3 uRim;\nuniform float uAw;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'float rimK = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) );\noutgoingLight += uRim * ( rimK * rimK * 0.9 + smoothstep( 0.35, 0.95, normal.y ) * 0.3 ) * ( 1.0 - 0.5 * uAw );\noutgoingLight += vec3( 1.35, 0.06, 0.08 ) * ( uAw * rimK * rimK * rimK * rimK );\n#include <opaque_fragment>'); };
  mat.customProgramCacheKey = () => 'stg-boss-rim';
}

// かくせいで 赤く光る 目: 形を 作った時の 目の場所(体や 頭の 中の座標)から、明るい色の 頂点だけを さがす
const EYES = [[0.42, 1.85, 1.3], [0.42, 5.45, 1.02], [0.5, 0.3, 0.72], [0.42, 1.55, 1.68], [0.3, 4.96, 0.9], [0.34, 4.28, 0.9]];
const EYE_AT = { kingPurun: [0.82, 1.62, 2.0], giantBasaky: EYES[0], iwaOtoko: EYES[1], ghostLord: [0.5, 2.6, 1.28], drago: EYES[2], iceGolem: EYES[1], hellBird: EYES[3], blackDrago: EYES[2], yamiKishi: EYES[4], zolga: EYES[5] };
function redEyes(b) {
  const e = EYE_AT[b.def.src]; if (!e || b.eyes) return; let best = null;
  b.model.group.traverse((o) => {
    const p = o.geometry && o.geometry.attributes.position, c = o.geometry && o.geometry.attributes.color; if (!p || !c) return; const ix = [];
    const dark = b.def.src === 'kingPurun' || b.def.src === 'ghostLord';      // 黒い 目の ボス
    for (let i = 0; i < p.count; i++) { const m = Math.max(c.getX(i), c.getY(i), c.getZ(i)); if (Math.hypot(Math.abs(p.getX(i)) - e[0], p.getY(i) - e[1], p.getZ(i) - e[2]) < 0.42 && (dark ? m < 0.1 : m > 0.45)) ix.push(i); }
    if (ix.length && (!best || ix.length > best.ix.length)) best = { o, c, ix };
  });
  b.eyes = []; if (!best) return;
  for (const i of best.ix) best.c.setXYZ(i, 3.2, 0.12, 0.1); best.c.needsUpdate = true;
  for (const s of [-1, 1]) b.eyes.push({ o: best.o, p: new THREE.Vector3(e[0] * s, e[1], e[2] + 0.2) });
}
const EV = new THREE.Vector3();

export const Boss = {
  cur: null, haz,
  onDown: null, onHurt: null, onKakusei: null,

  init() { const flat = (e) => bendy(new THREE.MeshLambertMaterial({ flatShading: true, emissive: e })); gemB = new Batch(new THREE.OctahedronGeometry(1, 0), flat('#505060'), 8); ballB = new Batch(new THREE.IcosahedronGeometry(1, 1), flat('#303040'), 6); slabB = new Batch(new THREE.BoxGeometry(1, 1, 1), bendy(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false, fog: false })), 16, { order: 4 }); },
  reset() { if (this.cur) this.dispose(); S.hush = false; S.tall = 0; S.aimZ = 0; haz.length = 0; S.gust = 0; S.mistTo = S.mist = -3; },
  dropClones(b) { if (!b.clones) return; for (const c of b.clones) { c.tg.dead = true; Engine.scene.remove(c.m.group); c.m.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } b.clones = null; },
  dispose() { sayOff(); const b = this.cur; if (!b) return; this.dropClones(b); dropGuard(b); S.mistTo = -3; S.gust = 0; Engine.scene.remove(b.model.group); b.model.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); b.mat.dispose(); this.cur = null; S.hush = false; S.aimZ = 0; },

  start(id) {
    const def = BOSS_DEFS[id], src = BOSSES[def.src], z = def.z || -26;
    const mat = bendy(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: !!def.ghost }));
    rimLit(mat, def.halo || [0.75, 0.85, 1], def.halo ? 0.9 : 0.4);
    const model = src.build(mat); Engine.scene.add(model.group);
    const hp = def.hp * S.D.hp * (def.hpD ? def.hpD[S.diff] : 1) * (def.mid ? 1 : 1.05);      // hpD = むずかしさ別の かけ算
    const b = this.cur = { id, def, mat, model, x: 0, y: def.baseY, z: def.mid ? -165 : z - 8, zT: z, hp, maxHp: hp, t: 0, state: 'in', phase: 1, wait: 1.2, script: null, ai: 0, tx: 0, flash: 0, cx: 0, cy2: 0, orbit: 0, leap: null, pass: null, life: 0, ry: 0, splT: 0, vis: 1, big: 1, openT: 0, breathT: 0, clones: null, dive: null, gust: null, warp: null, clap: null };
    // 的: 体(弱点が無いボスは 体が ロックオンの的)と、弱点。mm = つけられる印の数(いくつでも)
    b.body = Enemies.addTarget({ part: true, def, x: 0, y: 0, z: 0, r: def.r, lockable: !def.weak, mm: 99, onDamage: (d, src2, info) => this.damage(b, d * (src2 === 'shot' ? def.shotMul : src2 === 'lock' && def.weak ? 0.6 : 1), src2, info, false) });
    if (def.weak) b.core = Enemies.addTarget({ part: true, def, x: 0, y: 0, z: 0, r: def.coreR || 1.5, lockable: true, mm: 99, onDamage: (d, src2, info) => this.damage(b, d * (src2 === 'lock' ? 1.6 : 1.2), src2, info, true) });
    if (def.guard && !def.guard.form) makeGuard(b);
    S.hush = true;      // 登場の間は 照準・弾・光を 出さない(全身を 見せる)
    return b;
  },

  damage(b, d, src, info, weak) {
    if (b.state !== 'fight' || b.morph > 0) return;
    // ひっさつ: ボスの体力の わりあいで けずる(4人で 8〜9%)。弱点と体に 二重に 当てない
    if (src === 'ult') { if (weak) return; d = b.maxHp * 0.085 * (d / C.ULT.boss); if (d > b.maxHp * 0.03) { Fx.num(b.cx, b.cy2 + 3, b.z, 'だいダメージ!', 'big'); b.flash = 0.08; } }
    b.hp -= d; if (b.def.miseba && b.phase > 1 && b.mb !== 2) b.hp = Math.max(b.hp, b.maxHp * 0.22);      // 見せ場の わざが おわるまでは たおれない
    if ((src !== 'shot' || weak) && b.flash <= -0.16) b.flash = 0.08;      // 白く光るのは ときどきだけ(光りっぱなしに しない)
    S.dmgBoss = (S.dmgBoss || 0) + d;
    if (weak && src === 'lock' && info && info.i === 0) { Fx.num(b.cx + (S.px > 0 ? -7 : 7), b.cy2 + 1.5, b.z, 'じゃくてん!', 'nice'); Sfx.play('weak'); }
    if (this.onHurt) this.onHurt(b, d, src, info);
    const K = formsOf(b.def)[b.phase - 1];
    if (K && b.hp < b.maxHp * K.at) { b.phase++; b.ai = 0; b.hp = Math.max(b.hp, 1); if (K.name) b.name = K.name; if (K.on) K.on(b); b.script = null; b.wait = 2.2; b.kt = 2.0; if (!b.pass) { haz.length = 0; b.dive = b.gust = b.clap = null; b.breathT = 0; S.gust = 0; } if (K.heal) { b.hp = Math.min(b.maxHp, b.hp + b.maxHp * K.heal); Fx.num(b.x, b.y + def0(b), b.z, 'かいふく!', 'heal'); } EB.clear(true); if (b.def.morph) { b.morph = b.def.morph; b.wait = b.morph + 1.4; b.kt = b.morph; b.warp = b.leap = b.pass = null; b.vis = 1; haz.length = 0; Sfx.play('warn'); } if (this.onKakusei) this.onKakusei(b); }
    if (b.hp <= 0) { b.hp = 0; b.state = 'dying'; b.t = 0; b.script = null; b.pass = null; b.dive = b.gust = b.clap = null; b.breathT = 0; b.vis = 1; S.gust = 0; S.bossSecs = +b.life.toFixed(1); (S.bossLog = S.bossLog || []).push(b.id + ':' + S.bossSecs); this.dropClones(b); dropGuard(b); S.mistTo = -3; haz.length = 0; EB.clear(true); b.body.dead = true; if (b.core) b.core.dead = true; Engine.slow(0.3, 1.2); Fx.flash('#ffffff', 0.5, 300); }
  },

  // にげながら はねる時の 水しぶき(うしろへ流れていく)
  splash(b, big) {
    const col = b.def.splash || '#dff6ff';
    Fx.wave(b.x, b.z, 1, b.def.r * (big ? 4.4 : 3.0), big ? 0.8 : 0.5, col);
    for (let i = 0; i < (big ? 14 : 6); i++) Fx.spark(b.x + rnd(-3.5, 3.5), 0.4, b.z + rnd(-2, 2), col, big ? 1.6 : 1.2, 0.55, rnd(-5, 5), rnd(5, big ? 15 : 10), 14);
  },

  update(dt) {
    const b = this.cur; if (!b) return;
    const def = b.def; if (b.state === 'fight') dt *= (S.D.boss || 1) * (def.slow || 1);      // S.D.boss = やさしいは 動きも わざも ゆっくり・slow = ボスごと
    if (sayAnim && (b.state !== 'fight' || document.getElementById('hud').classList.contains('ulting'))) sayOff();
    b.t += dt; b.life += dt; if (b.flash > -1) b.flash -= dt;
    const hopQ = Math.abs(Math.sin(b.life * (b.phase > 1 ? 2.8 : 2.2)));
    let ryTo = 0;
    if (b.state === 'in') {
      if (def.enter === 'over') {      // うしろの空から 頭の上を こえて 前へ
        const k = Math.min(1, b.t / 2.0); b.z = 24 + (b.zT - 24) * smooth(k); b.y = def.baseY + 9 * Math.sin((1 - k) * 1.57); b.x = Math.sin(k * 3.14) * 4; ryTo = k < 0.8 ? Math.PI : 0; if (k >= 1) b.state = 'fight';
      } else if (def.enter === 'fade') { const k = Math.min(1, b.t / 1.8); b.vis = k; b.y = def.baseY + (1 - k) * 4; b.z = damp(b.z, b.zT, 1.5, dt); if (k >= 1) b.state = 'fight'; }
      else if (def.mid) { b.z = damp(b.z, b.zT, 2.2, dt); b.y = def.baseY + hopQ * (def.hopH || 1); if (b.z > b.zT - 2) { b.state = 'fight'; } }
      else { const k = Math.min(1, b.t / 1.8); b.y = -9 + (def.baseY + 9) * smooth(k); b.z = damp(b.z, b.zT, 1.5, dt); if (Math.random() < dt * 30) Fx.spark(b.x + rnd(-4, 4), 0.4, b.z + rnd(-3, 3), def.splash || '#dff6ff', 1.4, 0.6, rnd(-3, 3), rnd(6, 14), 9); if (k >= 1) { b.state = 'fight'; Engine.shake(0.8); Sfx.play('slam'); this.splash(b, true); } }
    } else if (b.state === 'fight') {
      if (b.kt > 0) { b.kt -= dt; if (Math.random() < dt * 30) Fx.burst(b.x + rnd(-3, 3), b.y + rnd(0, 6), b.z + 2, '#ff8ab8', 2, 8, 1.2, 0.5); }
      const lp = b.leap, ps = b.pass;
      if (b.morph > 0) {
        // ---- 形態が 変わる 見せ場(まおう): まん中へ 出て、光を すいこみ、大きくなる。この間は 何も 当たらない
        b.morph -= dt; const q = 1 - Math.max(0, b.morph) / def.morph; b.x = damp(b.x, 0, 6, dt); b.z = damp(b.z, b.zT + 2, 4, dt); b.y = def.baseY + 1.4 * Math.sin(q * 3.14);
        Engine.shake(0.25 + 0.5 * q); b.mt = (b.mt || 0) - dt;
        if (b.mt <= 0) { b.mt = 0.22; Fx.wave(0, b.z, 14 - 8 * q, 2, 0.45, def.col); for (let i = 0; i < 7; i++) { const a2 = rnd(0, 6.28), r2 = rnd(8, 13); Fx.spark(b.x + Math.cos(a2) * r2, b.y + def.cy + Math.sin(a2) * r2, b.z + 3, i % 2 ? '#ff8ad5' : '#ffd98a', 1.8, 0.42, -Math.cos(a2) * r2 * 2.2, -Math.sin(a2) * r2 * 2.2, 0); } }
        if (b.morph <= 0) { b.mt = 0; Fx.flash(def.col, 0.45, 420); Engine.shake(1.3); Sfx.play('bossin'); for (let i = 0; i < 3; i++) Fx.wave(b.x, b.z, 2, 14 + i * 7, 0.7 + i * 0.2, ['#ffffff', def.col, '#ffd98a'][i]); Fx.burst(b.x, b.y + def.cy, b.z + 2, def.col, 22, 17, 1.8, 0.8); }
      } else if (ps) {
        // ---- 回りこみ: ①横へ寄る ②横を すりぬけて うしろへ ③頭の上を とびこえて 前へ ④ざぶん
        ps.t += dt; const t = ps.t, sx = ps.side * 12.5;
        if (t < 0.7) { const q = smooth(t / 0.7); b.x = ps.x0 + (sx - ps.x0) * q; b.z = ps.z0; b.y = def.baseY + hopQ * def.hopH; }
        else if (t < 1.7) { const q = t - 0.7; b.x = sx; b.z = ps.z0 + (24 - ps.z0) * q * q; b.y = def.baseY + 0.6; if (Math.random() < dt * 40) Fx.spark(b.x + rnd(-3, 3), 0.4, b.z + rnd(-2, 2), '#dff6ff', 1.3, 0.5, rnd(-4, 4), rnd(5, 11), 20); }
        else if (t < 2.5) {
          b.x = sx; b.z = 24; b.y = def.baseY;
          if (ps.st === 0) { ps.st = 1; A.say(b, 'うしろから くるぞ! したへ'); haz.push({ kind: 'h', c: 10.2, hw: 5.0, t: 1.28, T: 1.28, silent: true, src: 'pass' }); }
        } else if (t < 3.5) { const q = t - 2.5; b.z = 24 + (b.zT - 24) * q; b.x = sx * (1 - smooth(q)); b.y = def.baseY + 4.5 + 6.5 * Math.sin(Math.min(1, q * 1.15) * Math.PI); ryTo = Math.PI; }
        else { b.pass = null; b.y = def.baseY; Engine.shake(0.8); Sfx.play('slam'); this.splash(b, true); }
        if (t >= 0.7 && t < 1.7) ryTo = 0;
      } else if (b.dive) {
        // ---- 急降下: ①高く上がって ねらう ②まっすぐ つっこむ(手前を 通りすぎる) ③空から もどる
        const d = b.dive; d.t += dt; const t = d.t, T1 = d.T - 0.62;
        if (t < T1) { const q = smooth(t / T1); b.x = damp(b.x, d.h.c, 5, dt); b.y = d.y0 + 2.5 * q; b.z = d.z0 - 4 * q; d.y1 = b.y; d.z1 = b.z; }
        else if (t < T1 + 0.95) { const q = (t - T1) / 0.62; b.x = damp(b.x, d.h.c, 12, dt); b.z = d.z1 + (0 - d.z1) * q; b.y = d.y1 + (S.py - def.cy - d.y1) * Math.min(1, q) + Math.max(0, q - 1) * 6; if (Math.random() < dt * 60) Fx.g(b.x + rnd(-2, 2), b.y + def.cy, b.z - 3, 4, SKIN[def.skin || 'water'], 0.7); }
        else if (t < T1 + 1.15) { b.z = 26; b.y = def.baseY + 12; ryTo = Math.PI; b.ry = Math.PI; }
        else { const q = Math.min(1, (t - T1 - 1.15) / 0.9); b.z = 26 + (b.zT - 26) * smooth(q); b.x = b.x * (1 - dt * 2); b.y = def.baseY + 6.5 * Math.sin((1 - q) * 1.57) + 1; ryTo = q < 0.75 ? Math.PI : 0; if (q >= 1) b.dive = null; }
      } else if (lp && lp.t > 0) {
        const k = 1 - lp.t / lp.T, q = smooth(Math.max(0, (k - 0.45) / 0.55));
        b.x = damp(b.x, lp.x, 3, dt); b.y = def.baseY + Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * 9 * (1 - q) + (lp.y - def.cy) * q; b.z = b.zT + (2 - b.zT) * q * q;
      } else {
        if (lp) { b.leap = null; b.back = 0.8; }
        if (b.back > 0) { b.back -= dt; b.z = damp(b.z, b.zT, 4, dt); b.y = damp(b.y, def.baseY + 3, 4, dt); }
        else {
          // ふだん: 川の上を はねて にげる(遠ざかったり 近づいたり・左右に ゆれる)
          const prev = b.y, zz = b.zT - (def.sway || 0) * (0.5 + 0.5 * Math.sin(b.life * 0.5)), mv = def.move;
          b.z = damp(b.z, zz, 2.2, dt);
          if (mv) {      // とぶ・ただよう・走る
            const w = b.life * (mv === 'float' ? 0.7 : 1), xf = b.clones ? b.cloneSwap * 6.5 * Math.cos(b.life * 0.9) : null;
            b.x = damp(b.x, xf != null ? xf : b.wx != null ? b.wx + Math.sin(w) * 1.5 : Math.sin(w * 0.62) * (def.sx || 5) + Math.sin(w * 1.5) * 1.2, xf != null ? 5 : 1.6, dt);
            if (mv === 'walk') { const st = Math.abs(Math.sin(b.life * 3)); b.y = def.baseY + st * 0.7; if (st < 0.12 && b.splT <= 0) { b.splT = 0.5; this.splash(b, false); Engine.shake(0.12); } b.splT -= dt; }
            else b.y = damp(b.y, def.baseY + Math.sin(w * 1.3) * (def.sy || 1), 3, dt);
          } else {
          b.tx = Math.sin(b.life * 0.45) * 5 + Math.sin(b.life * 1.1) * 1.5; b.x = damp(b.x, b.tx, 1.5, dt); b.y = def.baseY + hopQ * def.hopH;
          if (prev > def.baseY + 0.25 && b.y <= def.baseY + 0.25) this.splash(b, false);
          }
        }
      }
      // 風・消える・火のいき・分身・開いた弱点 の 時間
      S.gust = 0; if (b.gust) { b.gust.t -= dt; S.gust = b.gust.dir * b.gust.f; if (b.gust.t <= 0) { b.gust = null; S.gust = 0; } }
      if (b.openT > 0) b.openT -= dt; if (b.mistT > 0) { b.mistT -= dt; if (b.mistT <= 0) S.mistTo = -3; } if (b.guard && b.openT <= 0 && b.guard.every((q) => q.out)) makeGuard(b); if (b.breathT > 0) b.breathT -= dt;
      if (b.warp) { const w = b.warp; w.t += dt; if (w.t < 0.4) b.vis = 1 - w.t / 0.4; else if (w.t < 0.75) { b.vis = 0; b.wx = clamp(w.x, -5.5, 5.5); b.x = b.wx; } else { b.vis = Math.min(1, (w.t - 0.75) / 0.35); if (b.vis >= 1) b.warp = null; } }
      if (b.clones) { let left = 0; for (const c of b.clones) { c.life -= dt; if (c.life <= 0 || c.hp <= 0) { if (!c.out) { c.out = true; c.tg.dead = true; c.m.group.visible = false; Fx.burst(c.x || 0, (c.y || 4) + def.cy, b.z, '#e8d8ff', 16, 10, 1.8, 0.7); Sfx.play('puff'); } } else left++; } if (!left) this.dropClones(b); }
      b.wait -= dt * (b.phase > 1 ? 1.15 : 1);
      let guard = 0;
      while (b.wait <= 0 && guard++ < 10 && b.state === 'fight') {
        if (!b.script && def.miseba && !b.mb && b.phase > 1 && b.hp < b.maxHp * 0.34) { b.mb = 1; b.script = showOff(b); }
        if (!b.script) { const fm = formOf(b), list = fm ? fm.attacks : def.attacks; b.script = list[b.ai++ % list.length](b); }
        const r = b.script.next();
        const tg = (def.tight || 0) + (S.K.tight || 0);      // tight = わざの あいだを つめる秒(前ぶれの 長さは 変えない)
        if (r.done) { b.script = null; b.wait += def.mid ? 0.9 : 0.7 - Math.min(0.3, tg * 0.5); } else b.wait += (r.value || 0) >= 1.8 ? r.value - tg : r.value || 0;
      }
      // おいうち(oi: [秒, 数]): わざの さいちゅうにも ねらい弾を うつ。よけながら よける = 道中より 手ごわく。かくせいで 少し ふえる
      if (def.oi && b.mb !== 1 && !S.hush && !b.pass && !b.dive && !b.leap && b.vis > 0.6 && !(b.morph > 0)) { b.oiT = (b.oiT == null ? def.oi[0] : b.oiT) - dt * [0.55, 1, 1.35][S.diff] * (1 + 0.3 * (S.K.aim || 0)) * (S.K.oi || 1) * (b.phase > 1 ? 1.2 : 1); if (b.oiT <= 0 && !(def.calm2 && b.phase > 1 && (haz.length || b.mistT > 0))) { b.oiT = def.oi[0]; A.fan(b, def.oi[1], def.oi[2] || 3.4); } }
      if (def.mid && b.life > 45) { b.state = 'flee'; b.t = 0; b.body.dead = true; haz.length = 0; }
    } else if (b.state === 'dying') {
      if (Math.random() < dt * 16) { Fx.burst(b.x + rnd(-def.r, def.r), b.y + rnd(0, def.r * 2), b.z + rnd(-1, 2), def.col, 8, 9, 1.4, 0.6); Sfx.play('kill'); }
      b.z = damp(b.z, b.zT, 2, dt); b.y = damp(b.y, def.baseY, 3, dt);
      if (def.dieT) { const q = b.t / def.dieT; b.y += dt * 1.6 * q; Engine.shake(0.15 + 0.4 * q); if (Math.random() < dt * (6 + 16 * q)) { const a2 = rnd(0, 6.28); Fx.spark(b.x, b.y + def.cy, b.z + 3, Math.random() < 0.5 ? '#fff0b0' : '#ffb0e0', 2.2, 0.6, Math.cos(a2) * 22, Math.sin(a2) * 22, 0); } if (b.t > (b.dn || 0)) { b.dn = b.t + 0.5; Fx.wave(b.x, b.z, 2, 12, 0.6, '#ffd98a'); Sfx.play('boom'); } }      // さいごの ボスは 光が もれながら ゆっくり
      if (b.t > (def.dieT || (def.mid ? 0.9 : 1.8))) {
        // ぷくっと ふくらんで → 体の色の かけらと 星と 2重の輪に はじける(白くしすぎると 見えないので 光は 半分に)
        Fx.flash('#ffffff', 0.4, 320); Engine.shake(1.2); const dy = b.y + def.cy, dz = b.z + 2, dr = def.r;
        Fx.shards(b.x, dy, dz, def.col, def.mid ? 10 : 18, 24, dr * 0.34, 1.15); Fx.shards(b.x, dy, dz, '#fff2c0', def.mid ? 5 : 9, 17, dr * 0.22, 1.0); Fx.puffs(b.x, dy, dz, '#ffffff', def.mid ? 4 : 7, 14, dr * 0.9, 0.8);
        Fx.pop(b.x, dy, dz, dr * 0.8, dr * 6.4, 0.55, def.col, 1); Fx.pop(b.x, dy, dz, dr * 0.4, dr * 4.2, 0.4, '#ffffff', 1); Fx.wave(b.x, b.z, 3, dr * 4.5, 0.8, '#ffd98a'); Sfx.play(def.mid ? 'bigkill' : 'bossdown');
        for (let i = 0; i < (def.dieT ? 11 : 5); i++) Fx.burst(b.x + rnd(-3, 3), b.y + rnd(1, 6), b.z, ['#ffffff', def.col, '#ffe06a'][i % 3], 12, 16, 2.2, 0.9);
        const cb = this.onDown; const bb = b; this.dispose(); if (cb) cb(bb, true);
        return;
      }
    } else if (b.state === 'flee') { b.z -= 60 * dt; b.y = def.baseY + hopQ * def.hopH; if (b.t > 2) { const cb = this.onDown; const bb = b; this.dispose(); if (cb) cb(bb, false); return; } }
    if (K2(b)) b.big = damp(b.big, K2(b), 1.5, dt);
    if (def.anim) def.anim(b, dt);
    b.ry = damp(b.ry, ryTo, 7, dt);
    // かまえ(kq 0→1)・うった 反動(lunge)・顔ごと 隊を見る(lk)
    { let kq = b.breathT > 0 ? 0.6 : 0; if (b.state === 'fight') for (const h of haz) if (h.t > 0.1 && h.t < 1.5) kq = 1; b.kq = damp(b.kq || 0, kq, kq ? 5 : 12, dt); if (b.lunge > 0) b.lunge -= dt; const free = !b.pass && !b.dive && !b.leap && !(b.back > 0) && b.state === 'fight'; b.lk = damp(b.lk || 0, free ? clamp((S.px - b.x) * 0.03, -0.13, 0.13) : 0, 4, dt); }

    // 頭の花・王かん(弱点)の場所。かくせい後は 体のまわりを 回る
    const sc = def.scale, kv = KAMAE[def.src] || REST, sq = 1 + 0.06 * Math.sin(b.life * 5) + (b.leap ? 0.1 : 0) + (def.move ? 0 : kv[4] * (b.kq || 0) + (b.lunge > 0 ? 0.55 * b.lunge : 0));
    b.sq = sq;
    if (b.phase > 1) b.orbit = damp(b.orbit, 1, 1.5, dt);
    const oa = b.life * 1.25;
    b.cx = b.x + Math.cos(oa) * 5.6 * b.orbit; b.cy2 = b.y + (3.4 * sq + 0.4) * sc * (1 - b.orbit) + (def.cy + 1.6 + Math.sin(oa) * 3.2) * b.orbit;
    b.body.x = b.x; b.body.y = b.y + def.cy; b.body.z = b.z;
    b.body.noShot = b.vis < 0.4;
    if (def.open) { const op = b.state === 'fight' && def.open(b); b.core.lockable = op; b.core.noShot = !op; b.body.lockable = !op && !b.guard && b.vis > 0.5; b.isOpen = op; } else b.isOpen = true;
    if (b.guard) for (const c of b.guard) { if (c.out) continue; c.k = damp(c.k, 1, 3, dt); if (c.hit > 0) c.hit -= dt; const w = def.weak(b), a = c.a0 + b.life * 1.1, r = def.guard.r * c.k; c.tg.x = w[0] + Math.cos(a) * r; c.tg.y = w[1] + Math.sin(a) * r * 0.8; c.tg.z = w[2] + 0.8; c.tg.lockable = b.state === 'fight'; }
    if (b.core) { const w = def.weak(b); b.core.x = w[0]; b.core.y = w[1]; b.core.z = w[2]; }

    // 登場: 出そろってから 少しの間(b.show 秒)は 照準も 光も 出さず、全身を 見せる
    if (b.state === 'fight') { if (b.show == null) { b.show = def.mid ? 0.9 : 1.5; b.wait = Math.max(b.wait, b.show + 0.5); } else if (b.show > 0) b.show -= dt; }
    S.hush = b.state === 'in' || b.show > 0 || b.morph > 0; S.tall = b.big > 1.2 ? 1 : 0;
    if (S.hush) { b.body.noShot = true; b.body.lockable = false; if (b.core) { b.core.noShot = true; b.core.lockable = false; } if (b.guard) for (const c of b.guard) c.tg.lockable = false; }
    else { if (!b.core) b.body.lockable = true; else if (!def.open) { b.core.noShot = false; b.core.lockable = true; } }
    { const q = b.core || b.body; S.aimZ = b.state === 'fight' && !b.pass && !b.dive && !b.leap ? Math.min(-12, q.z) : -20; }      // ねらいの輪を ボスの奥行きに そろえる

    // ---- 前ぶれつきの こうげき
    for (let i = haz.length - 1; i >= 0; i--) {
      const h = haz[i]; h.t -= !h.silent && h.kind !== 'slam' && h.kind !== 'mark' ? dt * (S.diff === 2 ? 1.25 : 1) * (1 + 0.18 * (S.flowQ || 0)) : dt;      // むずかしい: 前ぶれが 0.8倍(体の動きと 合わせる わざは そのまま)
      if (h.follow && h.t > h.follow && h.kind === 'v') h.c = damp(h.c, S.px, 6, dt);
      if (h.follow && h.t > h.follow && h.kind === 'h') h.c = damp(h.c, S.py, 6, dt);
      if (h.kind === 'd' && h.t > h.follow) { h.cx = damp(h.cx, S.px, 6, dt); h.cy = damp(h.cy, S.py, 6, dt); }
      if (h.kind === 'slam' && h.t > h.follow) { h.x = damp(h.x, S.px, 6, dt); h.y = damp(h.y, S.py, 6, dt); }
      if (h.t <= 0) {
        if (h.kind === 'h' && Math.abs(S.py - h.c) < h.hw + C.HIT_R * 0.5) this.hit(h.src || 'wall');
        else if (h.kind === 'd' && Math.abs(-Math.sin(h.an) * (S.px - h.cx) + Math.cos(h.an) * (S.py - h.cy)) < h.hw + C.HIT_R * 0.5) this.hit('slash');
        else if (h.kind === 'v' && Math.abs(S.px - h.c) < h.hw + C.HIT_R * 0.5 && (h.y1 == null || S.py < h.y1)) this.hit(h.src || 'wall');
        else if (h.kind === 'rects') { for (const q of h.rects) if (S.px > q[0] - 0.2 && S.px < q[1] + 0.2 && S.py > q[2] - 0.2 && S.py < q[3] + 0.2) { this.hit('rects'); break; } }
        else if (h.kind === 'hole') { if (Math.hypot(S.px - h.x, S.py - h.y) > h.r) this.hit('hole'); else if (S.onHole) S.onHole(h); }
        else if (h.kind === 'slam') { if (Math.hypot(S.px - h.x, S.py - h.y) < h.r + C.HIT_R * 0.5) this.hit(h.arm ? 'punch' : h.ball ? 'meteor' : 'slam'); Engine.shake(h.ball ? 0.35 : 0.9); Sfx.play('slam'); Fx.pop(h.x, h.y, 0.4, h.r * 1.6, h.r * 4.4, 0.35, '#fff0c0', 1); Fx.shards(h.x, h.y, 0.5, '#d8d0c0', 6, 9, 0.5, 0.5); }
        if (h.kind !== 'slam' && h.kind !== 'mark' && !h.silent) Sfx.play(h.skin === 'fire' ? 'explode' : h.skin === 'rock' ? 'slam' : h.skin === 'water' || !h.skin ? 'splash' : 'whoosh');
        if (b) b.lunge = 0.25; if (h.bolt) { Engine.shake(0.5); Sfx.play('thunder'); h.t0 = 0.28; strikes.push(h); }
        else if (h.silent) { Engine.shake(0.6); Sfx.play('whoosh'); }
        haz.splice(i, 1);
      }
    }
  },
  hit(src) { if (this.onHit) this.onHit(src); },

  draw(t) {
    slabB.begin(); gemB.begin(); ballB.begin();
    const b = this.cur;
    if (b) {
      const def = b.def, g = b.model.group, sc = def.scale * b.big * (b.state === 'dying' ? 1 - (def.dieT ? 0.45 * Math.min(1, b.t / def.dieT) : 0.2 * Math.min(1, b.t)) * (1 + 0.34 * Math.pow(clamp(1 - ((def.dieT || (def.mid ? 0.9 : 1.8)) - b.t) / 0.28, 0, 1), 2)) : b.morph > 0 ? 1 + 0.1 * Math.sin(b.morph * 22) * (1 - b.morph / def.morph) : 1) * clamp((S.hush ? 6 - b.z : 7 - b.z) / (S.hush ? 16 : 19), 0.001, 1), sq = b.sq || 1;      // カメラの すぐ前では 小さく(つばさや 体で 画面が ふさがらない)
      const kv = KAMAE[def.src] || REST, kq = b.kq || 0, lu = b.lunge > 0 ? Math.sin(b.lunge / 0.25 * Math.PI) : 0, br = Math.sin(b.life * 2.1), sh = kv[5] * kq * Math.sin(t * 52);
      g.position.set(b.x + sh, b.y + (def.lift || 0) + kv[2] * kq + (def.move === 'float' ? 0.16 * br : 0), b.z + lu * 0.9); g.scale.set(sc * (1 - 0.008 * br + kv[3] * kq), sc * (1 + 0.018 * br + (def.move ? kv[4] * kq : 0)), sc * (1 + kv[3] * kq)); g.rotation.y = b.ry + (b.lk || 0) + kv[6] * kq * (S.px < b.x ? 1 : -1);
      g.rotation.x = kv[0] * kq - Math.sign(kv[0] || -1) * 0.07 * lu; if (b.model.head) b.model.head.rotation.y = (b.lk || 0) * 2.6;
      g.rotation.z = b.state === 'dying' ? Math.sin(b.t * 40) * 0.08 : kv[1] * kq * Math.sin(b.life * 3);
      if (!def.move && b.model.body) b.model.body.scale.set(2 - sq, sq, 2 - sq);
      if (def.ghost) { b.mat.opacity = 0.12 + 0.82 * clamp(b.vis, 0, 1); b.mat.depthWrite = b.vis > 0.6; }
      if (b.clones) for (const c of b.clones) { if (c.out) continue; const a = b.life * 0.9 + (c.k > 0 ? 2.094 : 4.188); c.x = b.cloneSwap * 6.5 * Math.cos(a); c.y = b.y + Math.sin(a * 1.7) * 0.8; c.m.group.position.set(c.x, c.y, b.z - 1.5); c.m.group.scale.setScalar(sc * 0.94); if (def.anim) { c.m.al.position.set(-1.55, 2.5, 0.3); c.m.ar.position.set(1.55, 2.5, 0.3); } c.tg.x = c.x; c.tg.y = c.y + def.cy; c.tg.z = b.z - 1.5; }
      if (b.breathT > 0 && b.model.head) {      // 火のいき: 口から 当たる れつへ
        const hx = b.x, hy = b.y + b.model.head.position.y * sc, hz = b.z + 3 * sc; let nx = null; for (const h of haz) if (h.kind === 'v' && h.soft && (!nx || h.t < nx.t)) nx = h;
        if (nx && nx.t < 0.7) for (let i = 0; i < 9; i++) { const q = (i / 9 + t * 2.4) % 1; Fx.g(hx + (nx.c - hx) * q + rnd(-0.4, 0.4), hy + (3.5 - hy) * q + rnd(-0.6, 0.6), hz * (1 - q), 1.6 + q * 3.2, def.skin !== 'fire' ? SKIN[def.skin] || BLUE : q < 0.4 ? [1, 0.85, 0.4] : [1, 0.45, 0.1], 0.36 * (1 - q * 0.5)); }
        Fx.g(hx, hy, hz, 5 + Math.sin(t * 20), def.skin !== 'fire' ? SKIN[def.skin] || BLUE : [1, 0.6, 0.2], 0.8);
      }
      if (b.model.crown) { const c = b.model.crown; c.position.set((b.cx - b.x) / sc, (b.cy2 - b.y - (def.lift || 0)) / sc - 0.74 - 0.2 * b.orbit, b.orbit * 2.4); c.rotation.y = b.orbit * b.life * 3; c.scale.setScalar(1 + b.orbit * 0.5); }
      // かくせいの 色: 体は 元の色のまま。光るのは 目・弱点・りんかくだけ(体ぜんぶが 光るのは かわる瞬間の 0.3秒)
      const f = b.flash > 0 ? (b.phase > 1 ? 0.02 : 0.045) : 0, aw = b.phase > 1 && b.state !== 'dying' ? 1 : 0, bang = aw ? clamp((b.kt - (def.morph || 2) + 0.3) / 0.3, 0, 1) : 0;
      b.mat.emissive.setRGB(f + bang * 0.6, f * 0.6 + bang * 0.25, f * 0.6 + bang * 0.28);
      b.mat.userData.aw.value = damp(b.mat.userData.aw.value, aw * (0.85 + 0.15 * Math.sin(t * 5)), 5, 1 / 60); b.mat.color.setRGB(1, 1, 1);
      if (aw && b.vis > 0.5) { redEyes(b); const es = sc * 0.95; for (const e of b.eyes) { e.o.localToWorld(EV.copy(e.p)); Fx.g(EV.x, EV.y, EV.z, es * (1 + 0.15 * Math.sin(t * 7)), RED, 0.75); }
        if (b.core && b.isOpen && !S.hush) Fx.g(b.core.x, b.core.y, b.core.z + 0.8, 3.4 + 0.5 * Math.sin(t * 6), RED, 0.5); }
      if (def.lit) { b.mat.color.r *= def.lit[0]; b.mat.color.g *= def.lit[1]; b.mat.color.b *= def.lit[2]; }      // 暗い面でも 体が はっきり
      if (def.halo && b.z < -6) { const hs = def.r * 5.2 * b.big, hk = 0.34 * clamp(b.vis, 0, 1); Fx.glow.add(b.x, b.y + def.cy * b.big, b.z - 4, hs, hs * 1.15, 1, Fx._ry, Fx._rx, 0, def.halo[0] * hk, def.halo[1] * hk, def.halo[2] * hk); }      // うしろの明るみ: 姿を 背景から うかせる
      if (b.z < 20) { const hh = Math.max(0, b.y + (def.move === 'fly' ? 1 : 0)), q = clamp(1.15 - hh * 0.05, 0.45, 1), w = def.r * 2.9 / (1 + Math.max(0, b.y - def.baseY) * 0.06); Fx.shadow.add(b.x, 0.08, b.z, w, 1, w * 0.8, 0, 0, 0, q, q, q); Fx.shadow.add(b.x, 0.09, b.z, w * 0.55, 1, w * 0.45, 0, 0, 0, q, q, q); }
      // 弱点(頭の花・王かん): 金色の光・輪・上にのびる光のすじ(遠くからでも 分かる)
      if (b.core && b.isOpen && b.state === 'fight' && !S.hush && b.z < -4) {
        const pu = Math.sin(t * 9), q = (t * 1.1) % 1;
        Fx.g(b.core.x, b.core.y, b.core.z + 1, 2.4 + pu * 0.4, GOLD, 0.3); Fx.hr(b.core.x, b.core.y, b.core.z + 1, 2.7, 2.7, GOLD, 0.75 + 0.2 * pu, t); Fx.hr(b.core.x, b.core.y, b.core.z + 1, 2.7 + q * 2.2, 2.7 + q * 2.2, GOLD, 0.45 * (1 - q));
      }
      if (b.guard) for (const c of b.guard) { if (c.out) continue; const g2 = rgb(def.guard.col), f2 = c.hit > 0 ? 1.7 : 1.05, s2 = (def.guard.s || 1.1) * c.k; gemB.add(c.tg.x, c.tg.y, c.tg.z, s2, s2 * 1.7, s2, b.life * 2 + c.a0, 0, 0, g2[0] * f2, g2[1] * f2, g2[2] * f2); Fx.r(c.tg.x, c.tg.y, c.tg.z, s2 * 3, s2 * 3, g2, 0.35); }
      // うしろに いる間: 画面の下に「うしろ!」の しるし
      if (b.pass && b.z > 6) { const k = 0.6 + 0.4 * Math.sin(t * 20), x = clamp(b.x, -6, 6); Fx.hl(x - 1.6, 1.0, x, 0.3, 2, 0.3, RED, k); Fx.hl(x + 1.6, 1.0, x, 0.3, 2, 0.3, RED, k); }
    }
    const chev = (x, y, dx, dy, k) => {      // 「こっちへ にげろ」の やじるし(dx,dy = 向き)
      const px = -dy, py = dx;
      for (let i = 0; i < 2; i++) { const ox = x + dx * i * 0.8, oy = y + dy * i * 0.8; Fx.hl(ox - px * 0.7, oy - py * 0.7, ox + dx * 0.7, oy + dy * 0.7, 0, 0.22, GREEN, k); Fx.hl(ox + px * 0.7, oy + py * 0.7, ox + dx * 0.7, oy + dy * 0.7, 0, 0.22, GREEN, k); }
    };
    // 風: 流される向きへ 白い線
    if (b && b.gust) for (let i = 0; i < 12; i++) { const q = (t * 1.6 + i * 0.37) % 1, x = b.gust.dir * (-11 + 22 * q), y = 1 + (i * 2.7) % 9; Fx.l(x - 1.6, y, x + 1.6, y, -3 - (i % 4) * 3, 0.22, WHITE, 0.55 * Math.sin(q * 3.14)); }
    const safeBox = (q, k) => { Fx.box(q[0], q[2], q[1], q[3], 0, 0.34, SAFE, k); Fx.hg((q[0] + q[1]) / 2, clamp(S.py, q[2] + 0.5, q[3] - 0.5), 0, 1.6, GREEN, k); };
    for (let i = strikes.length - 1; i >= 0; i--) { const h = strikes[i]; h.t0 -= 0.016; if (h.t0 <= 0) { strikes.splice(i, 1); continue; } zigzag(h.c, h.t0 / 0.28, 0); }
    let first = null; for (const h of haz) if (h.kind === 'rects' && (!first || h.t < first.t)) first = h;      // かべが つづく時、目じるしは 次に来る 1まいだけ
    for (const h of haz) {
      const sk = SKIN[h.skin || (b && b.def.skin) || 'water'];
      if (h.kind === 'mark') { safeBox(h.safe, 0.6 + 0.3 * Math.sin(t * 10)); continue; }
      const k = 1 - h.t / h.T, a = 0.4 + 0.6 * k, bl = 0.75 + 0.25 * Math.sin(t * 22), up = 0.3 * Math.sin(t * 8);
      if (h.kind === 'h') {
        const y0 = Math.max(0.1, h.c - h.hw), y1 = Math.min(h.c + h.hw, 13), z = (h.z0 || 0) * (1 - k);
        if (!h.silent) { slabB.add(0, (y0 + y1) / 2, z, 36, y1 - y0, 1.8, 0, 0, 0, sk[0], sk[1], sk[2]); Fx.l(-18, y0, 18, y0, z + 1, 0.35, FOAM, 0.5); Fx.l(-18, y1, 18, y1, z + 1, 0.35, FOAM, 0.5); Fx.l(-18, (y0 + y1) / 2, 18, (y0 + y1) / 2, z + 1, 0.2, FOAM, 0.5); }
        redBox(-9.5, y0, 9.5, y1, 0, 0.36, a * bl);
        for (let y = y0 + 0.6; y < y1 - 0.3; y += 1.8) Fx.l(-9.5, y, 9.5, y, 0, 0.16, RED, a * 0.45);
        if (y1 < S.yMax - 1.0) for (let x = -5; x <= 5; x += 5) chev(x, y1 + 0.7 + up, 0, 1, a);
        if (y0 > C.Y0 + 1.0) for (let x = -5; x <= 5; x += 5) chev(x, y0 - 0.7 - up, 0, -1, a);
      } else if (h.kind === 'v') {
        const x0 = h.c - h.hw, x1 = h.c + h.hw, z = (h.z0 || 0) * (1 - k), top = h.y1 || 12;
        if (h.bolt) {      // かみなり: 雲から ほそい光 → 近づくと こくなる
          const a2 = clamp(1.35 - h.t, 0.12, 1); Fx.box(x0, 0.2, x1, 12, 0, 0.2, YELL, a2 * bl); for (let x = x0 + 0.5; x < x1; x += 0.8) Fx.l(x, 0.2, x, 12, 0, 0.45, YELL, a2 * 0.24); if (h.t < 0.5) Fx.l(h.c, 0, h.c, 16, 0, 0.3, WHITE, 0.7 * bl);
          if (h.t < 1.35 && h.t > 0.1) { if (x0 > -C.X + 1) chev(x0 - 0.7 - up, 5, -1, 0, a2 * 0.8); if (x1 < C.X - 1) chev(x1 + 0.7 + up, 5, 1, 0, a2 * 0.8); } continue;
        }
        if (h.roll) { ballB.add(h.c, h.roll, z, h.roll, h.roll, h.roll, 0, t * 5, 0, sk[0], sk[1], sk[2]); Fx.shadow.add(h.c, 0.08, z, h.roll * 2.6, 1, h.roll * 2.6); }
        if (!h.silent) { slabB.add(h.c, 8, z, x1 - x0, 16, 1.8, 0, 0, 0, sk[0], sk[1], sk[2]); Fx.l(x0, 0, x0, 16, z + 1, 0.35, FOAM, 0.5); Fx.l(x1, 0, x1, 16, z + 1, 0.35, FOAM, 0.5); }
        const bx0 = Math.max(x0, -9.5), bx1 = Math.min(x1, 9.5);
        redBox(bx0, 0.2, bx1, top, 0, 0.36, a * bl); if (h.y1 && h.y1 < S.yMax - 1) for (let x = -4; x <= 4; x += 4) if (Math.abs(x - h.c) < h.hw + 2) chev(x, top + 0.6 + up, 0, 1, a);
        for (let x = bx0 + 0.6; x < bx1 - 0.3; x += 1.8) Fx.l(x, 0.2, x, top, 0, 0.16, RED, a * 0.45);
        if (h.wind || h.soft) { if (h.wind) for (let y = 2.5; y <= 8.5; y += 3) chev(h.wind > 0 ? x0 - 0.9 - up : x1 + 0.9 + up, y, -h.wind, 0, a); continue; }
        if (x0 > -C.X + 1.0) for (let y = 2.5; y <= 8.5; y += 3) chev(x0 - 0.7 - up, y, -1, 0, a);
        if (x1 < C.X - 1.0) for (let y = 2.5; y <= 8.5; y += 3) chev(x1 + 0.7 + up, y, 1, 0, a);
      } else if (h.kind === 'd') {      // ななめの 一撃
        const z = h.z0 * (1 - k), cs = Math.cos(h.an), sn = Math.sin(h.an), q = h.hw;
        slabB.add(h.cx, h.cy, z, 40, q * 2, 1.2, 0, 0, h.an, 0.42, 0.01, 0.04);
        for (const e of [-1, 1]) { const ox = -sn * q * e, oy = cs * q * e; Fx.hl(h.cx + ox - cs * 14, h.cy + oy - sn * 14, h.cx + ox + cs * 14, h.cy + oy + sn * 14, 0, 0.62, HOT, a * (0.6 + 0.4 * bl)); for (const u of [-4, 4]) chev(h.cx + cs * u - sn * e * (q + 0.9 + up), h.cy + sn * u + cs * e * (q + 0.9 + up), -sn * e, cs * e, a); }
        for (let u = -0.66; u <= 0.7; u += 0.66) Fx.l(h.cx - sn * q * u - cs * 14, h.cy + cs * q * u - sn * 14, h.cx - sn * q * u + cs * 14, h.cy + cs * q * u + sn * 14, 0, 0.7, HOT, a * 0.55);
      } else if (h.kind === 'rects') {
        const z = h.z0 * (1 - k);
        for (const q of h.rects) {
          slabB.add((q[0] + q[1]) / 2, (q[2] + q[3]) / 2, z, q[1] - q[0], q[3] - q[2], 1.6, 0, 0, 0, sk[0], sk[1], sk[2]);
          if (h === first && h.skin === 'ghost') for (let x = q[0] + 1.2; x < q[1]; x += 2.6) for (let y = q[2] + 1.4; y < q[3]; y += 2.8) Fx.g(x + Math.sin(t * 3 + y) * 0.2, y, z + 1, 2.0, [0.6, 0.75, 1], 0.2);      // ひとだま
          if (h !== first) continue;
          for (let y = Math.max(0.6, q[2] + 0.4); y < q[3]; y += 2.2) Fx.l(q[0], y, q[1], y, 0, 0.16, RED, a * 0.45);
          redBox(q[0], q[2], q[1], q[3], 0, 0.3, a * bl);
        }
        if (h === first) safeBox(h.safe, a * 1.1);
      } else if (h.kind === 'hole') {
        // なみの輪: 奥から 大きな輪が 来る。まん中の みどりの輪の中だけ 安全
        const z = h.z0 * (1 - k), d = h.r * 2;
        const fade = 1 - 0.7 * k;      // 近づくほど うすく(画面を ふさがない。よける目じるしは 手前の みどりの輪)
        Fx.r(h.x, h.y, z, d + 0.4, d + 0.4, FOAM, 0.42 * fade, t); Fx.r(h.x, h.y, z, d + 5.5, d + 5.5, BLUE, 0.24 * fade, -t);
        Fx.hr(h.x, h.y, 0, d, d, GREEN, a * 1.2); Fx.hr(h.x, h.y, 0, d * (1 + h.t / h.T * 1.2), d * (1 + h.t / h.T * 1.2), GREEN, 0.45); Fx.hg(h.x, h.y, 0, 1.4, GREEN, a);
        Fx.r(h.x, h.y, 0, d + 3.2, d + 3.2, RED, a * bl * 0.45);
      } else if (h.kind === 'slam') {
        if (h.ball) {      // 空から ふる玉: 近い順に 輪が こくなる(重なっても 見えるように 線は少なく)
          if (h.t > 1.5) continue; const q0 = 1 - h.t / 1.5; Fx.hr(h.x, h.y, 0, h.r * 2, h.r * 2, RED, 0.3 + 0.9 * q0); Fx.hr(h.x, h.y, 0, h.r * (2 + h.t * 1.4), h.r * (2 + h.t * 1.4), RED, 0.35 * q0);
        }
        if (h.ball && h.t < 0.9) { const q = h.t / 0.9; Fx.g(h.x + q * 6, h.y + q * 26, -q * 40, h.r * 3.4, sk, 1); Fx.g(h.x + q * 6, h.y + q * 26, -q * 40, h.r * 1.6, WHITE, 0.8); Fx.l(h.x + q * 6, h.y + q * 26, h.x + q * 9, h.y + q * 38, -q * 44, h.r, sk, 0.6); }
        if (h.ball) continue;
        const s = h.r * 2; Fx.hr(h.x, h.y, 0, s, s, RED, a * bl); Fx.hr(h.x, h.y, 0, s * (1 + h.t / h.T * 1.6), s * (1 + h.t / h.T * 1.6), RED, 0.6);
        Fx.l(h.x - h.r * 0.7, h.y - h.r * 0.7, h.x + h.r * 0.7, h.y + h.r * 0.7, 0, 0.2, RED, a * 0.7); Fx.l(h.x - h.r * 0.7, h.y + h.r * 0.7, h.x + h.r * 0.7, h.y - h.r * 0.7, 0, 0.2, RED, a * 0.7);
      }
    }
    slabB.end(); gemB.end(); ballB.end();
  },
};
