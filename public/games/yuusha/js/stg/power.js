// ごほうびの「ちから」(3つから1つ。1面に2回: 中ボスのあと・ボスの前)。同じ物を もう1回 とると Lv が上がって 強くなる。
//   足すときは POWERS に1つ書く: { id, name, max 最大Lv, ico 形(css の .ico), c 色, magic 魔法か, desc: [Lv1 の文, Lv2…], can(), apply(lv) }
//   効き目は 下の Pow の on〜(player.js・main.js が呼ぶ)。いまの Lv は S.pw[id](Pow.lv('id'))。
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine, Batch } from '../engine.js';
import { C } from './cfg.js';
import { S, bendy } from './core.js';
import { Fx, WHITE } from './fx.js';
import { Enemies, EB, BEH } from './enemy.js';
import { Objs } from './objs.js';
import { Sfx } from '../sfx.js';
import { clamp, damp, rnd, TAU } from '../util.js';

export const POWERS = [
  { id: 'kaminari', name: 'いかずちの くさり', max: 3, ico: 'bolt', c: '#ffe14a', magic: true, desc: ['ロックオンで たおすと かみなりが 2ひきへ とぶ', 'かみなりが 3びきへ とぶ', 'かみなりが 5ひきへ とぶ'] },
  { id: 'koori', name: 'こおりの しるし', max: 3, ico: 'snow', c: '#8ae4ff', magic: true, desc: ['しるしの ついた てきが こおって とまる', 'もっと ながく こおる', 'もっと もっと ながく こおる'] },
  { id: 'bakuhatsu', name: 'はじける ほのお', max: 3, ico: 'burst', c: '#ff7a3a', magic: true, desc: ['ロックオンで たおすと ばくはつ! まわりにも あたる', 'ばくはつが おおきくなる', 'ばくはつが もっと おおきくなる'] },
  { id: 'honoo', name: 'ほのおの しっぽ', max: 3, ico: 'flame', c: '#ff4a2a', magic: true, desc: ['おいかける ひかりに ふれた てきも もえる', 'ほのおが つよくなる', 'ほのおが もっと つよくなる'] },
  { id: 'nami', name: 'バリア ウェーブ', max: 3, ico: 'ring', c: '#5ac8ff', magic: true, desc: ['バリアを だすと なみが ひろがって てきを ふきとばす', 'なみが つよくなる', 'なみが もっと つよくなる'] },
  { id: 'hoshi', name: 'おともの ほし', max: 3, ico: 'star', c: '#ffe06a', magic: true, desc: ['ほしが 1つ ついてきて じぶんで うつ', 'ほしが 2つに なる', 'ほしが 3つに なる'] },
  { id: 'wakare', name: 'わかれる たま', max: 3, ico: 'fork', c: '#7affb0', magic: true, desc: ['たまが あたると 2つに わかれて となりへ とぶ', 'わかれた たまが つよくなる', '3つに わかれる'] },
  { id: 'ougi', name: 'おうぎの たま', max: 3, ico: 'fan', c: '#bfe6ff', desc: ['アレンの たまが ななめにも 2つ とぶ', 'ななめに 4つ とぶ', 'ななめに 6つ とぶ'] },
  { id: 'futago', name: 'ふたごの たま', max: 1, ico: 'twin', c: '#ff7ad8', desc: ['なかまの たまが 2れつに なる'] },
  { id: 'pierce', name: 'つらぬく たま', max: 2, ico: 'diamond', c: '#d8e8ff', desc: ['みんなの たまが てきを つらぬく', 'もう 1ぴき つらぬく'], apply: () => { S.pierce++; } },
  { id: 'tate', name: 'ひかりの たて', max: 3, ico: 'shield', c: '#9affd0', desc: ['1かい ふせぐ。30びょうで また でる', '20びょうで また でる', '12びょうで また でる'], apply: () => { S.guardT = 0; } },
  { id: 'suresure', name: 'すれすれ スロー', max: 2, ico: 'clock', c: '#c8a8ff', desc: ['たまを ぎりぎりで よけると じかんが ゆっくりに', 'もっと ながく ゆっくりに'] },
  { id: 'charge', name: 'ひっさつ チャージ', max: 3, ico: 'gauge', c: '#ffb03a', desc: ['ひっさつが 1.3ばい はやく たまる', 'ひっさつが 1.6ばい はやく たまる', 'ひっさつが 2ばい はやく たまる'] },
  { id: 'lock', name: 'しるし +2', max: 2, ico: 'mark', c: '#ffb03a', desc: ['ロックオンの しるしが 2つ ふえる', 'しるしが もう 2つ ふえる'], can: () => S.lockMax < 11, apply: () => { S.lockMax += 2; } },
  { id: 'heart', name: 'ハート +1', max: 3, ico: 'heart', c: '#ff5a8a', desc: ['ハートが 1つ ふえて 2つ かいふく', 'ハートが もう 1つ ふえる', 'ハートが もう 1つ ふえる'], apply: () => { S.hpMax++; S.hp = Math.min(S.hpMax, S.hp + 2); } },
  { id: 'roll', name: 'はやい バリア', max: 2, ico: 'swirl', c: '#5ac8ff', desc: ['バリアが すぐ また つかえる', 'もっと すぐ つかえる'], can: () => S.rollCd > 1.0, apply: () => { S.rollCd = Math.max(0.9, S.rollCd - 0.45); } },
  { id: 'atsume', name: 'あつめる かぜ', max: 1, ico: 'wind', c: '#a8f0ff', desc: ['ハートや たまが じぶんから よってくる'] },
];
const BY = {}; for (const p of POWERS) BY[p.id] = p;

const arcs = [], blasts = [], rolls = [];        // いま見えている かみなり・ばくはつ・バリアの波
const YEL = [1, 0.9, 0.35], ICE = [0.5, 0.86, 1], FIRE = [1, 0.42, 0.08], GREEN = [0.55, 1, 0.8], CY = [0.45, 0.85, 1];
let iceB = null, starCd = 0, slowCd = 0, slowOn = 0, slowMax = 1, last3 = [];

// こおっている間の 動き(元の動きは beh0 に おぼえておく。時間も 止める)
BEH.frozen = (e, dt) => { e.t -= dt; e.z += 3 * dt; e.frzT -= dt; if (e.frzT <= 0) { e.beh = e.beh0; Fx.burst(e.x, e.y, e.z, '#c8f4ff', 6, 6, 0.8, 0.35); } };

// こおった しるし: 白い 雪の形(6本の線と 枝)
function snow(x, y, z, r, k) {
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.26, c = Math.cos(a), d = Math.sin(a), w = r * 0.13; Fx.l(x, y, x + c * r, y + d * r, z, w, WHITE, 0.95); for (const q of [-0.6, 0.6]) Fx.l(x + c * r * 0.6, y + d * r * 0.6, x + c * r * 0.6 + Math.cos(a + q) * r * 0.32, y + d * r * 0.6 + Math.sin(a + q) * r * 0.32, z, w * 0.8, ICE, 0.95); }
}

export const Pow = {
  init() { iceB = new Batch(new THREE.IcosahedronGeometry(1, 0), bendy(new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x2a6a9a, transparent: true, opacity: 0.72, depthWrite: false, flatShading: true, fog: false })), 30, { order: 4 }); },
  lv(id) { return (S.pw && S.pw[id]) || 0; },
  get(id) { return BY[id]; },
  // 持っている ちからの 種類だけ 点が 少し ふえる(1つ +10%・3つまで)
  ptsK() { let n = 0; for (const k in S.pw) if (S.pw[k]) n++; return 1 + 0.1 * Math.min(3, n); },
  any() { for (const k in S.pw) if (S.pw[k]) return true; return false; },
  reset() { S.pw = {}; S.guardT = 0; arcs.length = blasts.length = rolls.length = 0; starCd = 0; slowCd = 0; slowOn = 0; last3 = []; },
  // つづきから: 取ってあった物を もう一度 つける
  restore(pw) { S.pw = {}; for (const id in pw) for (let i = 0; i < pw[id]; i++) this.take(id); },
  take(id) { const p = BY[id]; if (!p) return 0; const n = S.pw[id] = Math.min(p.max, this.lv(id) + 1); if (p.apply) p.apply(n); return n; },
  // 3つの候補: 前の時と ちがう物・魔法を1つは入れる・もう持っている物(つよくなる)は 1つまで
  pick3() {
    const ok = POWERS.filter((p) => this.lv(p.id) < p.max && (!p.can || p.can())), sh = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const own = sh(ok.filter((p) => this.lv(p.id) > 0)), fresh = sh(ok.filter((p) => !this.lv(p.id) && !last3.includes(p.id))), rest = sh(ok.filter((p) => !this.lv(p.id) && last3.includes(p.id)));
    const out = []; if (own.length) out.push(own.shift());
    const mg = fresh.findIndex((p) => p.magic); if (mg >= 0) out.push(fresh.splice(mg, 1)[0]);
    for (const p of fresh.concat(own, rest)) if (out.length < 3) out.push(p);
    last3 = out.map((p) => p.id); return sh(out);
  },
  // いま持っている物 [{ p, lv }]
  owned() { return POWERS.filter((p) => this.lv(p.id)).map((p) => ({ p, lv: this.lv(p.id) })); },
  ultK() { return [1, 1.3, 1.6, 2][this.lv('charge')]; },

  // ---- 印がついた: こおる
  onMark(e) {
    const n = this.lv('koori'); if (!n || e.part || e.beh === 'frozen') return;
    e.beh0 = e.beh; e.beh = 'frozen'; e.frzT = [0, 1.4, 2.0, 2.7][n]; Fx.burst(e.x, e.y, e.z, '#dff8ff', 7, 7, 0.9, 0.35); Sfx.play('ice');
  },
  // ロックオンの光が当たる強さ(こおった敵には 強い)
  lockK(e) { return e.beh === 'frozen' ? 1.3 : e.part && this.lv('koori') ? 1 + 0.05 * this.lv('koori') : 1; },
  // ロックオンで倒した: ばくはつ・かみなり(ここで倒れた敵からは もう つながない)。
  //   つながって 倒れた分も この斉射 v の 数に 入る(「×n!」の おまけは 印の数 まで)・点も ロックオンと同じ
  onLockKill(e, v) {
    const hit = (q, d) => { Enemies.damage(q, d, 'lock', { n: v.n, i: 0, chain: true }); if (q.dead && !q.counted) { q.counted = true; v.chain = 1; if (v.kills < v.n) v.kills++; } };
    const b = this.lv('bakuhatsu'), k = this.lv('kaminari');
    if (b) this.blast(e.x, e.y, e.z, [0, 6, 8, 10.5][b], [0, 55, 80, 115][b], e, hit);
    if (k) {
      const near = Enemies.list.filter((q) => q !== e && !q.dead && !q.part && !q.noShot && q.z < -4).map((q) => [q, Math.hypot(q.x - e.x, q.y - e.y, (q.z - e.z) * 0.5)]).filter((q) => q[1] < 22).sort((a, c) => a[1] - c[1]).slice(0, [0, 2, 3, 5][k]);
      let f = e; for (const [q] of near) { this.arc(f, q); f = q; hit(q, [0, 60, 85, 115][k]); }
      if (near.length) Sfx.play('thunder');
    }
  },
  // 1回ぶんが 当たりおわった(ボスへの おまけ)
  onVolley(v, e) {
    if (v.n < 3 || !e || !e.part || e.dead) return; const k = this.lv('kaminari'), b = this.lv('bakuhatsu');
    if (k) { this.arc({ x: e.x + rnd(-6, 6), y: e.y + 16, z: e.z }, e); Enemies.damage(e, 70 * k, 'magic'); Sfx.play('thunder'); }
    if (b) { blasts.push({ x: e.x, y: e.y, z: e.z + 1, r: 3.5, t: 0 }); Enemies.damage(e, 70 * b, 'magic'); }
  },
  arc(a, b) { const p = [], n = 6; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? 1.3 : 0; p.push([a.x + (b.x - a.x) * u + rnd(-j, j), a.y + (b.y - a.y) * u + rnd(-j, j), a.z + (b.z - a.z) * u]); } arcs.push({ p, t: 0 }); if (arcs.length > 14) arcs.shift(); Fx.burst(b.x, b.y, b.z, '#fff2a0', 5, 9, 0.8, 0.25); },
  blast(x, y, z, r, dmg, from, hit) {
    blasts.push({ x, y, z, r, t: 0 }); if (blasts.length > 10) blasts.shift(); Fx.burst(x, y, z, '#ff8a3a', 9, r * 2.2, 1.6, 0.4); Sfx.play('explode');
    for (const q of Enemies.list.slice()) if (q !== from && !q.dead && !q.part && !q.noShot && Math.hypot(q.x - x, q.y - y, (q.z - z) * 0.55) < r + q.r * 0.5) hit(q, dmg);
  },
  // 追いかける光が 通った所(1つの光は 同じ敵に 1回だけ)
  onLaser(l, x, y, z) {
    const n = this.lv('honoo'); if (!n) return;
    for (const q of Enemies.list) { if (q === l.e || q.dead || q.part || q.noShot || Math.abs(q.z - z) > 5 || Math.hypot(q.x - x, q.y - y) > q.r + 1.5 || (l.hit && l.hit.includes(q))) continue; (l.hit || (l.hit = [])).push(q); q.burnT = 1.6; q.burn = [0, 25, 40, 60][n]; Fx.burst(q.x, q.y, q.z, '#ff6a2a', 5, 7, 1, 0.3); }
  },
  // 自動の弾が当たった: わかれる
  onShot(s, e, shots) {
    const n = this.lv('wakare'); if (!n || s.kid || e.part) return; s.kid = true; const m = n >= 3 ? 3 : 2;
    const near = Enemies.list.filter((q) => q !== e && !q.dead && !q.part && !q.noShot && !q.shield && q.z < -4 && Math.hypot(q.x - e.x, q.y - e.y, (q.z - e.z) * 0.5) < 16);
    for (let i = 0; i < m; i++) {
      const q = near.length ? near[Math.floor(Math.random() * near.length)] : null, c = { x: s.x, y: s.y, z: e.z, vx: (i - (m - 1) / 2) * 34, vy: rnd(4, 12), vz: -40, dmg: s.dmg * (n >= 2 ? 0.75 : 0.5), r: 0.5, pierce: 0, c: GREEN, w: 0.7, len: 1.6, id: 'kid', kid: true, hit: [e], zEnd: e.z - 14 };
      if (q) { const T = clamp(Math.hypot(q.x - s.x, q.y - s.y, q.z - e.z) / 70, 0.1, 0.4); c.home = q; c.life = T + 0.08; c.vx = (q.x - s.x) / T; c.vy = (q.y - s.y) / T; c.vz = (q.z - e.z) / T; }
      if (shots.length < 260) shots.push(c);
    }
  },
  // バリア: 波で ふきとばす
  onRoll(x, y) {
    const n = this.lv('nami'); if (!n) return; rolls.push({ x, y, t: 0, n }); Sfx.play('wind'); Engine.shake(0.4);
    for (let i = EB.list.length - 1; i >= 0; i--) { const b = EB.list[i]; if (b.z > -34 && Math.hypot(b.x - x, b.y - y) < 9 + n) { Fx.burst(b.x, b.y, b.z, '#bfeaff', 3, 5, 0.7, 0.3); EB.list.splice(i, 1); S.score += 30; } }
    for (const q of Enemies.list.slice()) if (!q.dead && !q.noShot && q.z > (q.part ? -60 : -36) && Math.hypot(q.x - x, q.y - y) < 10 + n) Enemies.damage(q, q.part ? 80 * n : 40 + 45 * n, 'magic');
  },
  // 当たりそうな時: たてが あれば ふせぐ
  guard() { const n = this.lv('tate'); if (!n || S.guardT > 0) return false; S.guardT = [0, 30, 20, 12][n]; return true; },
  onGraze() { const n = this.lv('suresure'); if (!n || slowCd > 0) return; slowCd = 1.6; slowOn = slowMax = n > 1 ? 0.75 : 0.45; Engine.slow(0.4, slowOn); Fx.flash('#b8a0ff', 0.14, 300); },

  update(dt, shots) {
    if (S.guardT > 0) { S.guardT -= dt; if (S.guardT <= 0 && this.lv('tate')) { Sfx.play('barrier'); Fx.hr(S.px, S.py, 0, 4, 4, GREEN, 1); } }
    if (slowCd > 0) slowCd -= dt; if (slowOn > 0) slowOn -= dt / 0.4;
    for (const a of [arcs, blasts, rolls]) for (let i = a.length - 1; i >= 0; i--) { a[i].t += dt; if (a[i].t > 0.5) a.splice(i, 1); }
    if (this.lv('atsume')) for (const p of Objs.picks) if (p.z > -60) { p.x = damp(p.x, S.px, 3.4, dt); p.y = damp(p.y, S.py, 3.4, dt); }
    // おともの ほし: 近い敵へ 自分で うつ
    const n = this.lv('hoshi');
    if (n && !S.hush && (S.phase === 'fly' || S.phase === 'mid' || S.phase === 'boss')) {
      starCd -= dt;
      if (starCd <= 0) {
        const c = Enemies.list.filter((q) => !q.dead && !q.noShot && (!q.shield) && q.z < -9 && q.z > -80).sort((a, b) => b.z - a.z); starCd = c.length ? 0.9 : 0.2;
        for (let i = 0; i < n && c.length; i++) { const q = c[i % c.length], [x, y] = this.star(i, n), T = Math.max(0.16, -q.z / 95); shots.push({ x, y, z: -1, vx: (q.x - x) / T, vy: (q.y - y) / T, vz: q.z / T, dmg: 24, r: 0.8, pierce: 0, c: YEL, w: 1, len: 2.4, id: 'hoshi', home: q, life: T + 0.1, hit: null, zEnd: -95, kid: true }); }
      }
    }
  },
  star(i, n) { const a = S.time * 1.9 + i / n * TAU; return [S.px + Math.cos(a) * 2.5, S.py + 0.6 + Math.sin(a) * 1.5]; },

  draw(t) {
    iceB.begin();
    for (const e of Enemies.list) if (e.beh === 'frozen' && !e.dead && !e.gold) { const s = e.r * 1.35, k = e.frzT < 0.4 ? 0.06 * Math.sin(t * 60) : 0; iceB.add(e.x + k, e.y, e.z, s, s * 1.1, s, 0.4, 0.2, 0, 0.6, 0.92, 1.15); snow(e.x + k, e.y, e.z + s, e.r * 1.25, e.frzT); }
    iceB.end();
    // かみなり: ぎざぎざの線(外は 黄色・しんは 白)
    for (const a of arcs) { if (a.t > 0.26) continue; const k = 1 - a.t / 0.26; for (let i = 0; i < a.p.length - 1; i++) { const p = a.p[i], q = a.p[i + 1], z = (p[2] + q[2]) / 2 + 0.6, w = 1 + clamp(-z / 60, 0, 1.2); Fx.l(p[0], p[1], q[0], q[1], z, 0.95 * w, YEL, k); Fx.l(p[0], p[1], q[0], q[1], z + 0.05, 0.36 * w, WHITE, k); } }
    for (const b of blasts) { if (b.t > 0.4) continue; const u = b.t / 0.4, q = 1 - (1 - u) * (1 - u), k = 1 - u; Fx.r(b.x, b.y, b.z, b.r * 2 * q, b.r * 2 * q, FIRE, k); Fx.r(b.x, b.y, b.z + 0.1, b.r * 1.5 * q, b.r * 1.5 * q, YEL, k * 0.7); if (b.z < -10) Fx.g(b.x, b.y, b.z, b.r * (1.3 - u * 0.5), FIRE, k * 0.45); }
    for (const r of rolls) { const u = r.t / 0.5, q = 1 - (1 - u) * (1 - u), k = 1 - u; for (let i = 0; i < 3; i++) Fx.r(r.x, r.y, -3 - i * 11 * q, (6 + r.n * 2) * 2 * q, (6 + r.n * 2) * 2 * q, i ? CY : WHITE, k * (1 - i * 0.25), t * 3); }
    const n = this.lv('hoshi'); for (let i = 0; i < n; i++) { const [x, y] = this.star(i, n); Fx.star.add(x, y, 0.2, 1.15, 1.15, 1, 0, 0, Math.sin(t * 3 + i) * 0.4, 1, 0.86, 0.25); Fx.hg(x, y, 0.2, 1.8, YEL, 0.35); }
    // ひかりの たて: 緑の 六角の たて。ふせいだ後は 灰色で、たまるにつれて 緑の ふちが もどる
    const g = this.lv('tate');
    if (g) {
      const T = [0, 30, 20, 12][g], q = S.guardT > 0 ? 1 - S.guardT / T : 1, R = 1.75, on = q >= 1, p = (i) => { const a = i / 6 * TAU + Math.PI / 6; return [S.px + Math.cos(a) * R, S.py + Math.sin(a) * R]; };
      for (let i = 0; i < 6; i++) { const [x0, y0] = p(i), [x1, y1] = p(i + 1), lit = i < q * 6 - 0.001; Fx.hl(x0, y0, x1, y1, 0.3, on ? 0.34 : 0.2, lit ? [0.35, 1, 0.65] : [0.45, 0.5, 0.55], on ? 0.95 : 0.6); if (on) Fx.hl(x0, y0, x1, y1, 0.35, 0.1, WHITE, 0.9); }
    }
    // すれすれ スロー: 当たりの まわりに むらさきの 点線の輪(ここを たまが かすると ゆっくり)。ゆっくりの間は 時計の 針が まわる
    if (this.lv('suresure')) {
      const V = [0.72, 0.5, 1]; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.8, c = Math.cos(a), d = Math.sin(a); Fx.hl(S.px + c * 1.15, S.py + d * 1.15, S.px + c * 1.38, S.py + d * 1.38, 0.3, 0.14, V, slowCd > 0 && slowOn <= 0 ? 0.35 : 0.9); }
      if (slowOn > 0) { const u = 1 - slowOn / slowMax, a = Math.PI / 2 - u * TAU, D = 5.2; Fx.hr(S.px, S.py, 0.2, D * 2, D * 2, V, 0.9); for (let i = 0; i < 12; i++) { const h = i / 12 * TAU, c = Math.cos(h), d = Math.sin(h); Fx.hl(S.px + c * D * 0.8, S.py + d * D * 0.8, S.px + c * D * 0.9, S.py + d * D * 0.9, 0.2, 0.22, V, 0.9); } Fx.hl(S.px, S.py, S.px + Math.cos(a) * D * 0.75, S.py + Math.sin(a) * D * 0.75, 0.2, 0.26, WHITE, 0.85); }
    }
  },
};
