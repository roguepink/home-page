// 自動で遊ぶ(確かめ用 #auto)。rate = 上手さ(0〜1。0.3 = へた、0.6 = ふつう、1 = じょうず)。
//   やること: あぶない物(弾・よける物・ぶつかる敵・ボスのわざ)を見て にげる → 輪・玉へ行く → 敵に ねらいを重ねる。
import { C } from './cfg.js';
import { S } from './core.js';
import { Baria } from './baria.js';
import { Pl } from './player.js';
import { Enemies, EB } from './enemy.js';
import { Objs } from './objs.js';
import { Boss } from './boss.js';
import { KINDS } from './wazaboss.js';
import { Ashi } from './ashi.js';
import { clamp, rnd, hashValue } from '../util.js';

const th = [];                 // このコマの あぶない物
let goalX = 0, goalY = 4.5, thinkT = 0, formT = 0, wantX = 0, wantY = 4.5, errX = 0, errY = 0, fireT = 0;

export const Auto = {
  rate: 0.6,
  reset() { goalX = 0; goalY = 4.5; thinkT = 0; formT = 2; fireT = 0; },

  // このコマの動き [x, y](世界の長さ)
  move(dt) {
    const R = this.rate, px = Pl.x, py = Pl.y, speed = 3 + 15 * R, look = 0.3 + 1.2 * R, blind = (1 - R) * 0.55;
    atume(th, look, R, blind);

    // ---- 行きたい所(考えるのは 少しおき。へたな人ほど おそい・ずれる)
    thinkT -= dt;
    if (thinkT <= 0) {
      thinkT = 0.28 - 0.22 * R; errX = rnd(-1, 1) * (1 - R) * 1.6; errY = rnd(-1, 1) * (1 - R) * 1.2;
      wantX = 0; wantY = S.lowBonus && R > 0.4 ? 1.6 : 4.6; let found = false;
      // なみの輪(まん中へ)→ ひろう物 → 輪 → 敵
      for (const h of Boss.haz) { if (h.am) continue; if (h.kind === 'hole') { wantX = h.x; wantY = h.y; found = true; break; } if (h.safe && h.t < 1.6) { wantX = clamp(px, h.safe[0] + 1.2, h.safe[1] - 1.2); wantY = clamp(wantY, h.safe[2] + 1, h.safe[3] - 1); found = true; break; } }
      // 穴の あいた かべ(うろ・岩の穴)は 早めに 穴の まん中へ
      if (!found) { let bo = null; for (const o of Objs.obs) { if (!o.def.hole && !o.def.open && o.kind !== 'facade' || o.passed || o.am || o.z == null || o.z > 0 || o.z < -S.v * (0.9 + R)) continue; if (!bo || o.z > bo.z) bo = o; } if (bo) { const H = bo.def.hole ? bo.def.hole(bo) : { x: bo.x, y: wantY }; if (H.r > 5) { wantX = clamp(wantX, H.x - 3, H.x + 3); } else { wantX = H.x; wantY = H.y; found = true; } } }
      { const r = S.foot && Ashi.near; if (!found && r && r.z > -62) { let b = r.gates[0]; for (const g of r.gates) if (g.def.want + g.v * 0.1 > b.def.want + b.v * 0.1) b = g; if (R > 0.35 || r.z > -30) { wantX = b.x; found = true; } } }
      if (!found) for (const p of Objs.picks) if (p.z > -55 && Math.abs(p.x) <= C.X) { wantX = p.x; wantY = p.y; found = true; break; }
      if (!found) {
        let best = null;
        for (const r of Objs.rings) { if (r.passed || r.z == null || r.z < -75) continue; if (r.kind === 'a' && R < 0.5) continue; if (r.kind === 'b' && R >= 0.5) continue; if (!best || r.z > best.z) best = r; }
        if (best) { wantX = best.x; wantY = best.y; found = true; }
      }
      if (!found) {
        let best = null, bs = 1e9;
        for (const e of Enemies.list) {
          if (e.dead || e.noShot || e.z > -9 || e.z < -110 || Math.abs(e.x) > C.X + 1.5 || e.y > S.yMax + 1) continue;
          if (e.part && !e.lockable && Boss.cur && Boss.cur.core) continue;          // ボスは 弱点を ねらう
          const sc = Math.hypot(e.x - px, e.y - py) + (e.marks >= (e.mm || 1) ? 9 : 0) + (-e.z) * 0.03 - (e.part ? 4 : 0);
          if (sc < bs) { bs = sc; best = e; }
        }
        if (best) { wantX = best.x; wantY = best.y; }
      }
      wantX = clamp(wantX + errX, -C.X, C.X); wantY = clamp(wantY + errY, C.Y0, S.yMax);
    }

    // ---- 動く先を えらぶ: まわりの点を くらべて、あぶなくなくて 行きたい所に近い点へ
    let bestS = -1e9, bx = px, by = py;
    const step = [0, speed * 0.12, speed * 0.3, speed * 0.6];
    for (let ri = 0; ri < step.length; ri++) {
      const nA = ri === 0 ? 1 : 12;
      for (let ai = 0; ai <= nA; ai++) {
        let cx, cy;
        if (ai === nA && ri > 0) { const d = Math.hypot(wantX - px, wantY - py) || 1, k = Math.min(1, step[ri] / d); cx = px + (wantX - px) * k; cy = py + (wantY - py) * k; }
        else { const a = ai / nA * 6.283; cx = clamp(px + Math.cos(a) * step[ri], -C.X, C.X); cy = clamp(py + Math.sin(a) * step[ri], Math.max(C.Y0, S.mist + 0.9), S.yMax); }
        const d = Math.hypot(cx - px, cy - py), reach = d / speed;
        let s = -Math.hypot(cx - wantX, cy - wantY) * 1.0 - d * 0.05; if (cy < S.mist + 0.8) s -= 60 + (S.mist - cy) * 20;
        // この点へ まっすぐ動いたとき、それぞれの時間に いる所が あぶないか
        for (const t of th) {
          const k = reach > 0.001 ? Math.min(1, t.tt / reach) : 1, x = px + (cx - px) * k, y = py + (cy - py) * k;
          if (bad1(t, x, y, 0.12)) s -= 300 / (t.tt + 0.12);
          else if (bad1(t, x, y, 0.7)) s -= 6;
        }
        if (s > bestS) { bestS = s; bx = cx; by = cy; }
      }
    }
    goalX = bx; goalY = by;
    const dx = goalX - px, dy = goalY - py, d = Math.hypot(dx, dy), mx = speed * dt;
    return d > mx ? [dx / d * mx, dy / d * mx] : [dx, dy];
  },

  // ボタンを押す(バリア・ひっさつ・たいれつ)・ロックオンを放つ
  act(dt) {
    const R = this.rate;
    // もうすぐ当たる → バリア
    // 金色の ボタン: 敵が 集まった時・ハートが へった時・ボス
    if (Baria.man()) { let n = 0; for (const e of Enemies.list) if (!e.part && !e.dead && e.z < -4) n++; kinT += dt; if (n >= 5 || S.hp < S.hpMax - 1 || kinT > 6) { kinT = 0; Pl.oshita(); } } else kinT = 0;
    // のこりが いっぱいの 時は どんどん 押す
    if (S.bariS >= C.BARIA.stock && R > 0.3) { osuT -= dt; if (osuT <= 0) { osuT = 1 + Math.random() * 2; Pl.roll(0); } }
    if (S.bariS > 0 && Pl.rollCd <= 0 && Pl.inv <= 0 && S.bariT <= 0) {
      for (const t of th) if (t.tt < 0.2 && bad1(t, Pl.x, Pl.y, 0.05)) { if (Math.random() < 0.25 + 0.75 * R) Pl.roll(0); break; }
    }
    // ひっさつ: ピンチ・弾だらけ・ボス
    if (S.ult >= 100 && (S.hp <= 2 || EB.list.length > 10 || (Boss.cur && Boss.cur.state === 'fight') || Enemies.list.length > 9)) Pl.ult();
    // たいれつ: 敵が多ければ「よこ」、ボス・少なければ「たて」、ピンチで弾が多ければ「わ」
    formT -= dt;
    const fix = hashValue('form');       // 確かめ用: #form=tate / yoko / wa で たいれつを 固定
    if (fix && C.FORMS[fix]) { if (Pl.form !== fix) { Pl.setForm(fix); if (S.onForm) S.onForm(fix); } }
    else if (formT <= 0 && R > 0.2) {
      formT = 2.5;
      let n = 0; for (const e of Enemies.list) if (!e.part && !e.dead && e.z < -8) n++;
      const want = (S.hp <= 2 && EB.list.length > 4 && R > 0.5) ? 'wa' : (n >= 4 ? 'yoko' : 'tate');
      if (want !== Pl.form) { Pl.setForm(want); if (S.onForm) S.onForm(want); }
    }
    // ロックオン: ねらいの中に まだ印の無い敵が いなければ 放つ(人が指をはなすのと同じ)
    if (Pl.marks.length) {
      fireT += dt;
      // 上手な人ほど、印を つけたまま 次の敵へ ねらいを動かして、まとめてから放つ
      const F = C.FORMS[Pl.form], reach = 1.5 + 10 * R * R * R; let more = false;
      for (const e of Enemies.list) if (!e.dead && e.lockable && e.marks < (e.mm || 1) && e.z < C.LOCK.z1 - 4 && e.z > C.LOCK.z0 && Math.abs(e.x - Pl.x) < F.rx + reach && Math.abs(e.y - Pl.y) < F.ry + reach * 0.7) { more = true; break; }
      if ((!more && fireT > 0.15) || fireT > 0.2 + 1.8 * R * R * R) { for (const e of Pl.marks) e.marks = 0; Pl.fireLocks(); fireT = 0; }
    } else fireT = 0;
  },
};

let kinT = 0, osuT = 2;
// あぶない物を集める。blind = 見おとす わりあい(人の「いま!」の しらべ = -1 なら 見おとさない)
function atume(out, look, R, blind) {
  out.length = 0; const see = blind >= 0;
  for (const b of EB.list) { if (b.z >= 0 || b.vz <= 0) continue; if (see && b.am == null) b.am = Math.random() < blind; if (see && b.am) continue; const tt = -b.z / b.vz; if (tt < look) out.push({ k: 0, x: b.x + b.vx * tt, y: Math.max(b.r, b.y + b.vy * tt - (b.g ? 0.5 * b.g * tt * tt : 0)), r: b.r + C.HIT_R, tt, win: 0.16 }); }
  for (const h of EB.traps) { if (see && h.am == null) h.am = Math.random() < blind * 0.6; if (see && h.am || h.done || h.t > h.follow + 0.1) continue; out.push(h.kind === 'v' ? { k: 3, c: h.c, hw: h.hw, tt: h.t, win: 0.25 } : { k: 0, x: h.x, y: h.y, r: h.r + C.HIT_R, tt: h.t, win: 0.25 }); }
  for (const o of Objs.obs) { if (o.passed || o.z == null) continue; if (see && o.am == null) o.am = Math.random() < blind * 0.5; if (see && o.am) continue; const tt = -o.z / Math.max(1, S.v); if (tt < look + 0.5) out.push({ k: 1, o, tt, win: 0.2 }); }
  for (const e of Enemies.list) {
    if (e.part || e.dead || e.hit || e.z < -22 * (0.4 + R) || e.z > 0) continue;
    if (e.beh === 'side' || ((e.beh === 'hover' || e.beh === 'behind') && e.st < 2)) continue;
    out.push({ k: 0, x: e.x, y: e.y, r: e.r * 0.8 + C.HIT_R + (e.beh === 'hop' ? 0.8 : 0.2), tt: Math.min(look, -e.z / 30), win: 0.5 });
  }
  for (const h of Boss.haz) {
    if (see && h.am == null) h.am = Math.random() < blind * 0.6; if (see && h.am || h.t > look + 0.3 || h.kind === 'mark') continue;
    if (KINDS[h.kind]) { out.push({ k: 9, h, tt: Math.max(0.05, h.kind === 'ten' ? h.t : h.t - h.D), win: 0.3 }); continue; }
    if (h.follow && h.kind !== 'slam' && h.t > h.follow + 0.1) continue;
    if (h.kind === 'rects') { out.push({ k: 5, rects: h.rects, tt: h.t, win: 0.3 }); continue; }
    if (h.kind === 'h') out.push({ k: 2, c: h.c, hw: h.hw, tt: h.t, win: 0.25 });
    else if (h.kind === 'd') out.push({ k: 6, h, hw: h.hw, tt: h.t, win: 0.25 });
    else if (h.kind === 'v') out.push({ k: 3, y1: h.y1, c: h.c, hw: h.hw, tt: h.t, win: 0.25 });
    else if (h.kind === 'slam' && h.t < h.follow + 0.1) out.push({ k: 0, x: h.x, y: h.y, r: h.r + C.HIT_R, tt: h.t, win: 0.3 });
    else if (h.kind === 'hole') out.push({ k: 4, x: h.x, y: h.y, r: h.r, tt: h.t, win: 0.3 });
  }
  // ボスの 大玉
  const oo = Boss.cur && Boss.cur.oo; if (oo && !oo.back && oo.gx != null) { const tt = oo.T - oo.t; if (tt < look) out.push({ k: 0, x: oo.gx, y: oo.gy, r: 4.2, tt: Math.max(0.02, tt), win: 0.3 }); }
}
// このままだと あと 何秒で 当たるか(sec 秒より 先なら 9)。バリアの ボタンの「いま!」に 使う
const th2 = [];
export function kiken(sec) { atume(th2, sec, 1, -1); let m = 9; for (const q of th2) if (q.tt < m && q.tt < sec && bad1(q, Pl.x, Pl.y, 0)) m = q.tt; return m; }

function bad1(t, x, y, m) {
  if (t.k === 0) { const dx = x - t.x, dy = y - t.y, r = t.r + m; return dx * dx + dy * dy < r * r; }
  if (t.k === 1) return Objs.hits(t.o, x, y, C.HIT_R + m, t.tt);
  if (t.k === 2) return Math.abs(y - t.c) < t.hw + m + 0.3;
  if (t.k === 5) { for (const q of t.rects) if (x > q[0] - m - 0.3 && x < q[1] + m + 0.3 && y > q[2] - m - 0.3 && y < q[3] + m + 0.3) return true; return false; }
  if (t.k === 4) return Math.hypot(x - t.x, y - t.y) > t.r - m - 0.25;
  if (t.k === 6) return Math.abs(-Math.sin(t.h.an) * (x - t.h.cx) + Math.cos(t.h.an) * (y - t.h.cy)) < t.hw + m + 0.3;
  if (t.k === 9) return KINDS[t.h.kind].bad(t.h, x, y, m + 0.15);
  if (t.y1 && y > t.y1 + m) return false;
  return Math.abs(x - t.c) < t.hw + m + 0.3;
}
