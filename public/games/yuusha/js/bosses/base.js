// ボス・中ボスの土台。ボスを足すときは、js/bosses/ に1つファイルを作って defBoss('名前', {…}) を書き、index.js に1行足す。
//   def = { name, hpKey(config.js の BOSS_HP の名前), r 当たりの半径, y0 ふだんの高さ, color, mid: 中ボス,
//           build(mat) → { group, …部品 }, anim(b, dt) 体の動き, attacks: [わざ…], big: 大わざ(このあと弱点が出る), weakAt(b) → [x,y,z] 弱点の場所,
//           kakusei: 第2形態(5章から。{ at: 0.5, attack: わざ }) }
//   わざは function*(b) { … yield 秒; … } の形(yield した秒だけ待つ)。中で下の B.〜 を使う。
import * as THREE from '../../vendor/three/build/three.module.js';
import { CONFIG } from '../config.js';
import { G, addEffect } from '../state.js';
import { Engine } from '../engine.js';
import { Enemies } from '../enemies.js';
import { EBullets, Zones } from '../bullets.js';
import { Hazards } from '../hazards.js';
import { Party } from '../party.js';
import { Fx } from '../fx.js';
import { Sfx } from '../sfx.js';
import { rgb } from '../fx.js';
import { clamp, damp, rnd, shuffle } from '../util.js';

export const BOSSES = {};
export function defBoss(id, def) { def.id = id; BOSSES[id] = def; }
const D = (v) => v * G.scale.dmg;

// ---- わざの部品
export const B = {
  leaderX() { const l = Party.leader(); return l ? l.x : 0; },
  // 扇の形に n 発
  fan(b, n, spread, speed, o = {}) {
    const l = Party.leader(), tx = l ? l.x : 0, tz = l ? l.z : 0;
    const base = Math.atan2(tx - b.x, tz - (b.z + b.r));
    for (let i = 0; i < n; i++) { const a = base + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread) + (o.off || 0); EBullets.fire(Object.assign({ x: b.x, z: b.z + b.r, vx: Math.sin(a) * speed, vz: Math.cos(a) * speed, dmg: D(o.dmg || 10) }, o.b || {})); }
    Sfx.play('shoot');
  },
  // 道いっぱいの弾の壁(gapX を中心に gapW だけ あいている → たて でよける)
  wall(b, gapX, gapW, speed, o = {}) {
    for (let x = -4.6; x <= 4.61; x += 0.92) { if (Math.abs(x - gapX) < gapW / 2) continue; EBullets.fire(Object.assign({ x, z: b.z + b.r, vx: 0, vz: speed, dmg: D(o.dmg || 10), color: '#ffb04a' }, o.b || {})); }
    Sfx.play('shoot');
  },
  circle(x, z, r, t, dmg, o = {}) { return Zones.add(Object.assign({ shape: 'circle', x, z, r, t, dmg: D(dmg) }, o)); },
  rect(x, z, hw, hd, t, dmg, o = {}) { return Zones.add(Object.assign({ shape: 'rect', x, z, hw, hd, t, dmg: D(dmg) }, o)); },
  rock(x, z, t, r = 1.3, dmg = 15) { return Hazards.add('rock', x, { z, t, r, dmg }); },
  summon(b, type, n, o = {}) {
    for (let i = 0; i < n; i++) { const x = n === 1 ? b.x : -4 + 8 * (i / (n - 1)); Enemies.spawn(type, clamp(x + rnd(-0.3, 0.3), -4.5, 4.5), b.z + 2 + rnd(0, 2), o); }
  },
  // とぶ(x,z へ dur 秒で。h = 高さ)
  leap(b, x, z, dur, h = 5) { b.lp = { x0: b.x, z0: b.z, x1: x, z1: z, t: 0, dur, h }; },
  moveTo(b, x, sp = 4) { b.tx = clamp(x, -3.4, 3.4); b.moveSp = sp; },
  // ---- ここから下は 4〜10章で足した部品
  // きまった向きに n 発(a0〜a1 は ラジアン。0 = まっすぐ手前、+ = 右)
  spray(b, n, a0, a1, speed, o = {}) {
    for (let i = 0; i < n; i++) { const a = n === 1 ? (a0 + a1) / 2 : a0 + (a1 - a0) * (i / (n - 1)); EBullets.fire(Object.assign({ x: b.x, z: b.z + b.r, vx: Math.sin(a) * speed, vz: Math.cos(a) * speed, dmg: D(o.dmg || 10) }, o.b || {})); }
    Sfx.play('shoot');
  },
  // たての光線: x の列に 予告 → 光の柱が走る。follow を書くと その秒まで 先頭を追いかける(ねらいうち)
  beam(x, t, dmg, o = {}) {
    const hw = o.hw || 0.55, col = rgb(o.color || '#ffe06a');
    return Zones.add({ shape: 'rect', x, z: -4.5, hw, hd: 11, t, dmg: D(dmg) * CONFIG.BEAM_MUL, follow: o.follow, off: o.off, quiet: true, onFire: (z) => {
      let life = 0.28; Sfx.play(o.sfx || 'thunder'); Engine.shake(0.35);
      addEffect((dt) => { life -= dt; const k = Math.max(0, life / 0.28); Fx.seg(z.x, 1.0, -16, z.x, 7, hw * 3.2 * k, col, 1.6); Fx.seg(z.x, 1.0, -16, z.x, 7, hw * 1.2 * k, [1, 1, 1], 1.4); return life > 0; });
    } });
  },
  snipe(t, dmg, o = {}) { return B.beam(B.leaderX(), t, dmg, Object.assign({ follow: 0.36 }, o)); },      // 撃つ 0.36秒前まで 追いかける(うごきつづけると よけやすい)
  // みつまた: 先頭と その左右(gap だけ はなれた所)を 3本の光線で ねらう。大きく にげると 外の1本に あたる → 光線の あいだ に 小さく よける
  trident(t, dmg, o = {}) { const g = o.gap || 2.5, x = B.leaderX(); for (const k of [-1, 0, 1]) B.beam(clamp(x + k * g, -5, 5), t, dmg, Object.assign({ follow: 0.36, off: k * g, hw: 0.5 }, o)); },
  // 道を4つの列に分けて、safe に書いた列だけ あける(0〜3。左から)
  lanes(safe, t, dmg, o = {}) { for (let i = 0; i < 4; i++) if (!safe.includes(i)) B.beam(-3.75 + i * 2.5, t, dmg, Object.assign({ hw: 1.15 }, o)); },
  // 道の半分(side = -1 左 / 1 右)
  half(side, t, dmg, o = {}) { return B.rect(side * 2.55, -3.5, 2.5, 5.5, t, dmg, o); },
  // 横の帯(すきま gapX のまわり gapW だけ あいている)。zs = 帯の奥行きの並び、dt = 1本ごとの おくれ
  quake(gapX, gapW, zs, t0, dt, dmg) {
    zs.forEach((z, i) => {
      const t = t0 + i * dt, x1 = gapX - gapW / 2, x2 = gapX + gapW / 2;
      if (x1 + 5 > 0.4) B.rect((-5 + x1) / 2, z, (x1 + 5) / 2, 1.6, t, dmg);
      if (5 - x2 > 0.4) B.rect((x2 + 5) / 2, z, (5 - x2) / 2, 1.6, t, dmg);
    });
  },
  // 空から落ちる物を n 個(kind = rock / fireball / icicle / cannon)+ 先頭の所に1個
  rain(kind, n, t0, dt, o = {}) {
    for (let i = 0; i < n; i++) Hazards.add(kind, rnd(-4.3, 4.3), { z: rnd(-5.5, 1.5), t: t0 + i * dt, r: o.r, dmg: o.dmg });
    if (o.aim !== false) Hazards.add(kind, B.leaderX(), { z: -0.2, t: t0 + n * dt * 0.5 + 0.2, r: o.r, dmg: o.dmg });
  },
  // 地面に 溶岩・毒の沼(kind = lava / swamp)。life 秒で消える
  pool(kind, x, z, hw, hd, dmg, life = 5) { return Hazards.add(kind, x, { z, hw, hd, dmg, life }); },
  gust(dir, pow) { B.warn(); return Hazards.add('gust', 0, { dir: dir || (Math.random() < 0.5 ? -1 : 1), pow }); },
  slip(sec) { let t = sec; Sfx.play('ice'); Fx.flash('#bfeaff', 0.3, 400); addEffect((dt) => { t -= dt; G.slip = 1; for (let i = 0; i < 2; i++) Fx.spark(rnd(-5, 5), 0.1, rnd(-14, 4), '#e8f8ff', rnd(0.2, 0.5), 0.3, 0); return t > 0 && G.boss && !G.boss.dead; }); },
  say(b, text) { Fx.num(b.x, b.y + (b.numY || b.r) + 1.2, b.z, text, 'hurt'); },
  // 見えなくなって、x の所に また出てくる(その間は こうげきが当たらない)
  *warp(b, x, sec = 0.9) { b.invul = true; b.fade = 1; yield 0.35; b.x = b.tx = clamp(x, -3.4, 3.4); yield sec - 0.35; b.fade = 0; b.invul = false; Fx.ringOut(b.x, b.z, 0.5, b.r * 2, 0.3, b.color); },
  // たての帯を出してから とっしん(通りすぎて 奥から もどる)
  *charge(b, hw, dmg, o = {}) {
    const x = o.x != null ? o.x : B.leaderX(), t = o.t || 1.0;
    B.warn(); B.rect(x, -5.5, hw, 9.5, t, dmg); B.moveTo(b, x, 12);
    yield t - 0.2; if (o.on) o.on(true); B.leap(b, x, 6.5, 0.4, o.h != null ? o.h : -(b.baseY - 0.9)); yield 0.45;
    if (o.on) o.on(false); b.z = CONFIG.BOSS_Z - 30; B.leap(b, clamp(x * 0.3, -3, 3), CONFIG.BOSS_Z, 0.8, 2); yield 1.0;
  },
  weak(b, t = CONFIG.WEAK_TIME) { b.weak = true; b.weakT = t; Sfx.play('weak'); Fx.num(b.x, b.y + b.r + 1.5, b.z, 'じゃくてん!', 'big'); },
  warn() { Sfx.play('warn'); },
};

export const Bosses = {
  spawn(id, o = {}) {
    const def = BOSSES[id]; if (!def) { console.warn('ボスの名前が ちがいます:', id); return null; }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const model = def.build(mat);
    const hp = CONFIG.BOSS_HP[def.hpKey || id] * CONFIG.DIFF[G.diff].hp * (G.buffs.curse ? CONFIG.GATE.curseHp : 1) * (o.hpMul || 1) * (G.ura ? CONFIG.URA.bossHp : 1) * (G.bossMul || 1);
    if (G.ura) mat.color.set('#c8788a');      // うらのせかい: くすんだ赤
    const z = CONFIG.BOSS_Z;
    const b = Enemies.addBig({
      type: id, def, name: (G.ura ? 'うら・' : '') + def.name, mid: !!def.mid, color: def.color,
      x: 0, y: def.y0 || 0, z: z - 40, r: def.r, hp, maxHp: hp, xp: def.mid ? 30 : 60, gold: def.mid ? 40 : 120, numY: def.numY || def.r + 1,
      model, mat, state: 'intro', it: 0, tx: 0, moveSp: 3, baseY: def.y0 || 0, atkI: 0, sinceBig: 0, script: null, wait: 0, weak: false, weakT: 0, lp: null, invul: true, phase: 1,
      upd, drw, startDeath, dispose,
    });
    Engine.scene.add(model.group);
    model.group.position.set(b.x, b.y, b.z);
    if (def.init) def.init(b);
    if (!def.mid) { Engine.focus(2.5, 3.4, z + 10, 0, (def.y0 || 0) + def.r * 0.8, z, 2.0); Sfx.play('bossin'); } else Sfx.play('warn');
    return b;
  },
};

function nextScript(b) {
  const def = b.def;
  if (b.phase2Pending) { b.phase2Pending = false; b.script = kakuseiIntro(b); return; }
  if (b.agakiPending) { b.agakiPending = false; b.script = agakiIntro(b); return; }
  if (def.big && b.sinceBig >= (def.bigEvery || 3)) { b.sinceBig = 0; b.script = bigThenWeak(b); return; }
  let list = def.attacks;
  if (b.phase === 2 && def.kakusei) { if (def.kakusei.attacks) list = def.kakusei.attacks; else if (def.kakusei.attack) list = def.attacks.concat([def.kakusei.attack]); }
  b.script = list[b.atkI % list.length](b); b.atkI++; b.sinceBig++;
}
function* bigThenWeak(b) { yield* b.def.big(b); B.weak(b); yield CONFIG.WEAK_TIME; if (b.def.afterWeak) yield* b.def.afterWeak(b); }
// 第2形態(かくせい): 色が変わる・速くなる・わざが増える。heal を書くと HP が そこまで もどる(まおうゾルガ の「しんの すがた」)
function* kakuseiIntro(b) {
  const K = b.def.kakusei;
  b.invul = true; b.phase = 2; b.weak = false; b.name = (G.ura ? 'うら・' : '') + (K.name || b.def.name + '・かくせい');
  EBullets.clear(true); G.zones.length = 0;
  Fx.flash(K.flash || '#ff4040', 0.45, 500); Engine.shake(0.9); Sfx.play('bossin');
  B.say(b, K.say || 'かくせい!');
  b.mat.color.set(K.color || '#ff9a9a');
  if (K.onStart) K.onStart(b);
  if (K.heal) { const from = b.hp, to = b.maxHp * K.heal; for (let i = 1; i <= 10; i++) { b.hp = from + (to - from) * i / 10; Fx.burst(b.x + rnd(-b.r, b.r), b.y + rnd(0.5, b.r * 2), b.z, b.color, 6, 5, 0.7, 0.5); yield 0.1; } }
  yield 1.2; b.invul = false; b.sinceBig = 0;
}
// さいごの あがき(まおうゾルガ): HP が のこり わずかで 1回だけ
function* agakiIntro(b) {
  const A = b.def.agaki;
  b.invul = true; b.weak = false; EBullets.clear(true); G.zones.length = 0;
  Fx.flash('#ff2030', 0.5, 600); Engine.shake(1.1); Sfx.play('bossin'); B.say(b, 'さいごの あがき!');
  yield 1.3; b.invul = false; b.agaki = true;
  yield* A.attack(b);
}

function upd(b, dt) {
  const def = b.def;
  b.it += dt;
  if (b.state === 'intro') {
    const dur = def.mid ? 1.1 : 2.0, k = Math.min(1, b.it / dur);
    b.z = CONFIG.BOSS_Z - 40 * (1 - k) * (1 - k); b.y = b.baseY;
    if (k >= 1) { b.state = 'fight'; b.invul = false; b.wait = 0.6; Engine.shake(0.7); Sfx.play('slam'); Fx.ringOut(b.x, b.z, 1, b.r * 3, 0.4, def.color); }
  } else if (b.state === 'fight') {
    const spd = (b.phase === 2 ? (def.kakusei.speed || 1.3) : 1) * (b.agaki ? 1.15 : 1);
    if (b.lp) {
      const l = b.lp; l.t += dt * spd; const k = Math.min(1, l.t / l.dur);
      b.x = l.x0 + (l.x1 - l.x0) * k; b.z = l.z0 + (l.z1 - l.z0) * k; b.y = b.baseY + Math.sin(k * Math.PI) * l.h;
      if (k >= 1) { b.lp = null; b.tx = b.x; }
    } else { b.x += clamp(b.tx - b.x, -b.moveSp * dt, b.moveSp * dt); b.y = damp(b.y, b.baseY, 6, dt); }
    if (b.weak) { b.weakT -= dt; if (b.weakT <= 0) b.weak = false; }
    if (def.kakusei && b.phase === 1 && b.hp < b.maxHp * (def.kakusei.at || 0.5)) { b.phase = 1.5; b.phase2Pending = true; }
    if (def.agaki && b.phase === 2 && !b.agakiDone && b.hp < b.maxHp * def.agaki.at) { b.agakiDone = true; b.agakiPending = true; }
    b.wait -= dt * spd;
    let guard = 0;
    while (b.wait <= 0 && guard++ < 20) {
      if (!b.script) nextScript(b);
      const r = b.script.next();
      if (r.done) { b.script = null; b.wait += def.mid ? 0.8 : 0.55; } else b.wait += r.value || 0;
    }
  } else if (b.state === 'dying') {
    b.dt0 += dt;
    if (Math.random() < dt * 14) { Fx.burst(b.x + rnd(-b.r, b.r), b.y + rnd(0, b.r * 2), b.z + rnd(-1, 1), def.color, 8, 6, 0.8, 0.5); Sfx.play('kill'); }
    if (b.dt0 > (def.mid ? 0.7 : 1.5)) {
      Fx.flash('#ffffff', 0.7, 500); Fx.pillar(b.x, b.z, '#fff6c0', 1.0, b.r * 2, 16); Engine.shake(1);
      Sfx.play(def.mid ? 'bigkill' : 'bossdown');
      Enemies.kill(b);
      if (G.hook.bossDown) G.hook.bossDown(b);
    }
  }
  if (def.anim) def.anim(b, dt);
}
function drw(b) {
  const g = b.model.group;
  let sc = 1, sy = 1;
  if (b.state === 'dying') { const k = Math.min(1, b.dt0 / (b.def.mid ? 0.7 : 1.5)); sc = 1 - 0.25 * k; sy = 1 - 0.5 * k; g.rotation.z = Math.sin(b.dt0 * 40) * 0.08; }
  b.fadeK = damp(b.fadeK || 0, b.fade || 0, 12, 0.016); sc *= 1 - 0.97 * b.fadeK; g.visible = b.fadeK < 0.9;
  const ms = (b.def.scale || 1) * (b.scaleMul || 1);
  g.position.set(b.x, b.y, b.z); g.scale.set(sc * ms, sy * ms, sc * ms);
  const f = b.flash > 0 ? 0.05 : (b.weak ? 0.12 + 0.1 * Math.sin(b.it * 14) : 0);      // うたれた時の光は ひかえめ(6人で うちつづけても 色が とばないように)
  b.mat.emissive.setRGB(f, f, b.weak && b.flash <= 0 ? f * 0.3 : f);
  const sh = b.r * 2.6 * (1 - Math.min(0.6, (b.y - b.baseY) * 0.06)) * (1 - (b.fadeK || 0));
  Fx.shadow.add(b.x, 0.03, b.z, sh, 1, sh);
  if (b.def.draw) b.def.draw(b);
  if (b.weak && b.def.weakAt) { const p = b.def.weakAt(b); Fx.g(p[0], p[1], p[2], 2.6 + Math.sin(b.it * 12) * 0.5, [1, 0.9, 0.3], 1); Fx.g(p[0], p[1], p[2], 1.1, [1, 1, 1], 1); }
}
function startDeath(b) {
  if (b.state === 'dying') return;
  // 第2形態で HP が もどるボスは、第1形態では たおれない
  const K = b.def.kakusei; if (K && K.heal && b.phase < 2) { b.hp = 1; if (b.phase === 1) { b.phase = 1.5; b.phase2Pending = true; } return; }
  b.state = 'dying'; b.dt0 = 0; b.invul = true; b.weak = false; b.script = null; b.lp = null;
  // たおした瞬間: 時間がゆっくり・敵の弾が消える
  Engine.slow(0.3, b.def.mid ? 0.8 : 1.6); EBullets.clear(true); G.zones.length = 0;
  for (const e of G.enemies) if (!e.big && !e.dead) Enemies.kill(e, { depth: 9 });
  Fx.flash('#ffffff', 0.5, 300);
}
function dispose(b) {
  Engine.scene.remove(b.model.group);
  b.model.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  b.mat.dispose();
}
