// エンディング(10面クリア): 城が くずれる → 朝の草原 → 仲間8人が ならぶ → 1人ずつ 手をふって ひとこと → 旅の写真(面の空の絵)→ クリア おめでとう(S と メダルの数)。約29秒。はじめては「とばす」ボタンで、2回目からは どこを押しても 飛ばせる。
//   絵は 面の空の絵(img/bg/ch10.jpg・ch01.jpg)と 仲間の体だけ。Ending.play(おわったら呼ぶ物)・毎コマ Ending.draw(dt)。
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine } from '../engine.js';
import { buildHero } from '../heroes.js';
import { canvasTex } from '../geo.js';
import { Sound } from '../audio.js';
import { Sfx } from '../sfx.js';
import { Fx } from './fx.js';
import { HEROES, LAST, Stg } from './save.js';
import { HERO_DEFS } from '../heroes.js';
import { STAGES, STAGE_NAMES } from './stages/index.js';
import { clamp, smooth } from '../util.js';

const $ = (id) => document.getElementById(id);
const CUT = 7.2, HI = 11.4, EACH = 0.86, PIC = HI + EACH * 8 + 0.1, PEACH = 0.78, FIN = PIC + PEACH * 6 + 0.5, END = FIN + 6;      // 城 → 朝 の かわり目 / 1人ずつ / 旅の写真 / おめでとう / おわり(秒。ぜんぶで 30秒より 短く)
// 1人ずつ 手をふる順と ひとこと
const SAY = [['garudo', 'よく がんばったな!'], ['mina', 'まほう すごかった?'], ['clif', 'けがは ないかい?'], ['leaf', 'かぜが きもちいい!'], ['jin', 'おみごと!'], ['lulu', 'おどっちゃおう!'], ['drako', 'りゅうも よろこんでる!'], ['allen', 'みんな ありがとう!']];
const PICS = [1, 3, 5, 6, 7, 9];                  // ふり返る面
const LINES = [[0.4, 'まおうゾルガを たおした!'], [3.4, 'しろが くずれていく…'], [8.2, 'あさが きた'], ...SAY.map((x, i) => [HI + EACH * i, '<small>' + ((HERO_DEFS[x[0]] || {}).name || '') + '</small>' + x[1]]), [PIC, 'たくさん とんだね'], [PIC + PEACH * 3, 'ぼうけんは まだまだ つづく'], [FIN, '']];
let on = false, t = 0, line = -1, cb = null, art = null, cx = null, blocks = null, scene = null, cam = null, heroes = [], bg = null, boomT = 0, cut = false, fin = false, picN = 0, now = null;
const look = { x: 0, y: 2.3, d: 16.4 };

// 城の絵の 中の 城の場所(絵の 横・たての 割合)
const CASTLE = { x0: 0.33, x1: 0.70, y0: 0.03, y1: 0.75, nx: 13, ny: 15 };
function load() { if (!art) { art = new Image(); art.src = 'img/bg/ch10.jpg'; } }
function makeBlocks() {
  blocks = []; const c = CASTLE, w = (c.x1 - c.x0) / c.nx, h = (c.y1 - c.y0) / c.ny;
  for (let j = 0; j < c.ny; j++) for (let i = 0; i < c.nx; i++) {
    const side = Math.abs(i - (c.nx - 1) / 2) / c.nx * 2;
    // 塔の形に 近い所だけ(下ほど 広い)
    if (side > 0.24 + (j / c.ny) * 0.86) continue;
    blocks.push({ u: c.x0 + i * w, v: c.y0 + j * h, w, h, t0: 2.0 + j * 0.13 + Math.random() * 1.3 + side * 0.5, vx: (i - c.nx / 2) * 0.006 + (Math.random() - 0.5) * 0.05, r: (Math.random() - 0.5) * 3 });
  }
}
function castle(dt) {
  const cv = $('endCv'), W = Math.round(Engine.w * 1.5), H = Math.round(Engine.h * 1.5); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  cx = cx || cv.getContext('2d'); if (!art.complete || !art.naturalWidth) { cx.fillStyle = '#2a0a14'; cx.fillRect(0, 0, W, H); return; }
  const k = H / art.naturalHeight, iw = art.naturalWidth * k, sk = t > 2 && Engine.shakeOn ? 5 : 0, ox = (W - iw) * 0.52 + (Math.random() - 0.5) * sk, oy = (Math.random() - 0.5) * sk;
  cx.drawImage(art, ox, oy, iw, H);
  if (t > 1.9) {
    // 城の うしろ: 赤い空と けむりで うめてから、かけらを 落とす
    const c = CASTLE, mx = ox + (c.x0 + c.x1) / 2 * iw, my = oy + H * 0.5, f = clamp((t - 1.9) / 1.2, 0, 1);
    cx.save(); cx.translate(mx, my); cx.scale(1, H * 0.42 / (iw * 0.24)); const g = cx.createRadialGradient(0, 0, 0, 0, 0, iw * 0.25);
    g.addColorStop(0, 'rgba(150,34,36,' + f + ')'); g.addColorStop(0.62, 'rgba(92,20,34,' + f + ')'); g.addColorStop(1, 'rgba(50,10,26,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, iw * 0.25, 0, 6.3); cx.fill(); cx.restore();
    // とがった てっぺんの うしろ(空の うずまきの 色)
    const ty = oy + H * 0.17, tg = cx.createRadialGradient(mx, ty, 0, mx, ty, H * 0.13); tg.addColorStop(0, 'rgba(196,70,52,' + f + ')'); tg.addColorStop(0.55, 'rgba(160,40,40,' + f + ')'); tg.addColorStop(1, 'rgba(150,34,36,0)'); cx.fillStyle = tg; cx.fillRect(mx - H * 0.13, ty - H * 0.13, H * 0.26, H * 0.26);
    for (const b of blocks) {
      const q = Math.max(0, t - b.t0), y = b.v + 0.62 * q * q, w = b.w * iw, h = b.h * H; if (y > 1.1) continue;
      cx.save(); cx.translate(ox + (b.u + b.w / 2 + b.vx * q) * iw, oy + (y + b.h / 2) * H); cx.rotate(b.r * q * 0.6);
      cx.drawImage(art, b.u * art.naturalWidth, b.v * art.naturalHeight, b.w * art.naturalWidth, b.h * art.naturalHeight, -w / 2 - 0.5, -h / 2 - 0.5, w + 1, h + 1); cx.restore();
    }
    // 土けむり
    for (let i = 0; i < 9; i++) { const u = (t * 0.35 + i * 0.31) % 1, px = ox + (0.28 + (i * 0.37 % 1) * 0.48) * iw, r = H * (0.05 + u * 0.13) * f; cx.fillStyle = 'rgba(' + (70 + i * 6) + ',38,46,' + (0.55 * (1 - u) * f) + ')'; cx.beginPath(); cx.arc(px, oy + H * (0.8 - u * 0.14), r, 0, 6.3); cx.fill(); }
    // すきまから もれる 朝の光
    const L = clamp((t - 4.4) / 2.6, 0, 1); if (L > 0) { cx.save(); cx.globalCompositeOperation = 'lighter'; cx.translate(mx, oy + H * 0.45); for (let i = 0; i < 9; i++) { cx.rotate(0.698); cx.fillStyle = 'rgba(255,190,90,' + 0.2 * L + ')'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(H * 0.9, -H * 0.05 * (1 + L)); cx.lineTo(H * 0.9, H * 0.05 * (1 + L)); cx.fill(); } cx.restore(); }
    boomT -= dt; if (boomT <= 0 && t < 5.6) { boomT = 0.55 + Math.random() * 0.5; Sfx.play(Math.random() < 0.5 ? 'boom' : 'explode'); }
  }
}
function build() {
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(40, 0.56, 0.5, 80); scene.background = new THREE.Color(0xffd9a8);
  scene.add(new THREE.HemisphereLight(0xfff0d8, 0x7a9a60, 2.1)); const s = new THREE.DirectionalLight(0xffc890, 1.7); s.position.set(4, 6, 8); scene.add(s);
  new THREE.TextureLoader().load('img/bg/ch01.jpg', (x) => { x.colorSpace = THREE.SRGBColorSpace; bg = x; scene.background = x; fit(); }, undefined, () => { /* 絵が無くても 色の空で動く */ });
  const st = canvasTex(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 1, 16, 16, 16); g.addColorStop(0, 'rgba(20,40,20,0.5)'); g.addColorStop(1, 'rgba(20,40,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); });
  const sg = new THREE.PlaneGeometry(1.7, 1.7), sm = new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false });
  // うしろの列が 立つ 小さな おか
  const oka = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12), new THREE.MeshLambertMaterial({ color: 0x8cbc4e })); oka.scale.set(5.6, 1.3, 1.9); oka.position.set(0, -0.02, -2.6); scene.add(oka);
  // 前の列 4人・うしろの列 4人(アレンは 前の まん中)
  const order = ['garudo', 'allen', 'mina', 'clif', 'leaf', 'jin', 'lulu', 'drako'];
  order.filter((id) => HEROES.includes(id)).forEach((id, i) => {
    const back = i >= 4, k = (i % 4) - 1.5, model = buildHero(id), x = k * (back ? 1.62 : 1.5), z = back ? -2.4 : 0.4, y = back ? 1.25 : 0;
    model.group.rotation.y = Math.PI + x * 0.1; const sh = new THREE.Mesh(sg, sm); sh.rotation.x = -Math.PI / 2; sh.position.set(x, y + 0.02, z);
    scene.add(model.group, sh); heroes.push({ id, model, x, y, z, i, side: x < 0 ? -1 : 1 });
  });
}
function fit() {
  const a = Engine.w / Engine.h; cam.aspect = a; const k = Math.max(1, 0.56 / a); cam.position.set(0, 2.9, 16.4 * k); cam.lookAt(0, 2.3, 0); cam.updateProjectionMatrix();
  if (bg) { const A = 1280 / 714, rx = a / A; bg.repeat.set(rx, 1); bg.offset.set(clamp(0.52 - rx / 2, 0, 1 - rx), 0); }
}
function morning(dt) {
  if (cam.aspect !== Engine.w / Engine.h) fit(); const m = t - CUT, who = t >= HI && t < PIC ? Math.min(7, Math.floor((t - HI) / EACH)) : -1, cheer = t >= PIC;
  for (const h of heroes) {
    const e = smooth(clamp((m - 0.8 - h.i * 0.3) / 0.9, 0, 1)), g = h.model, ph = t * 1.7 + h.i;      // 横から 歩いて来て 1人ずつ ならぶ
    const walk = e > 0 && e < 1 ? 1 : 0, me = who >= 0 && SAY[who][0] === h.id, q = me ? clamp((t - HI - EACH * who) / EACH, 0, 1) : 0, jump = cheer ? Math.max(0, Math.sin(t * 5.4 + h.i * 0.9)) * 0.4 * (t < FIN + 2 ? 1 : 0.35) : me ? Math.abs(Math.sin(q * Math.PI * 2)) * 0.55 : 0, wave = cheer || me;
    g.group.position.set(h.x + h.side * (1 - e) * 7, h.y + jump + Math.abs(Math.sin(t * 11)) * 0.06 * walk, h.z + (me ? Math.sin(Math.min(1, q * 1.6) * Math.PI / 2) * 0.5 : 0)); g.group.rotation.y = Math.PI + h.x * 0.1 + (walk ? -h.side * 1.2 * (1 - e) : 0);      // 体は もともと 奥を向いているので くるっと こちらへ
    g.legL.rotation.x = Math.sin(t * 11) * 0.7 * walk; g.legR.rotation.x = -g.legL.rotation.x; g.core.position.y = Math.sin(ph) * 0.015;
    // 手をふる(手は2本。ぶきを 持っていない ほうの 手)
    g.armR.rotation.x = -0.35 + Math.sin(ph) * 0.05; g.armL.rotation.x = wave ? -2.75 : -0.15; g.armL.rotation.z = wave ? -0.25 + Math.sin(t * (me ? 15 : 9) + h.i) * 0.34 : 0; if (me) now = h;
  }
  // 1人ずつの時は その人へ 少し よる
  const c = Math.max(0, 1 - m / 4), k = 1 - Math.exp(-dt * 6), near = who >= 0 && now, tx = near ? now.x * 0.72 : 0, ty = near ? now.y * 0.8 + 1.5 : cheer ? 3.1 : 2.3; look.x += (tx - look.x) * k; look.y += (ty - look.y) * k; look.d += ((near ? 10.2 : 16.4) - look.d) * k;
  cam.position.set(look.x, look.y + 0.6 + c * 1.6, look.d * Math.max(1, 0.56 / cam.aspect)); cam.lookAt(look.x, look.y + c * 2.2, 0);
  Engine.render(dt, scene, cam);
}

// 旅の写真: 面の空の絵を 1枚ずつ 重ねて 置く
function photo(i) {
  const n = PICS[i], th = STAGES[n] && STAGES[n].theme, d = document.createElement('figure'); if (!th) return;
  d.style.cssText = '--r:' + [-6, 5, -3, 7, -5, 2][i] + 'deg;--x:' + [-7, 7, -3, 8, -8, 0][i] + '%'; d.innerHTML = '<i style="background-image:url(' + th.bg + ')"></i><figcaption>' + n + '. ' + STAGE_NAMES[n] + '</figcaption>'; $('endPics').appendChild(d); Sfx.play('card');
}
// ランクの まとめ(むずかしさ3つの いちばん いい物)。cur = いま クリアした面の分(まだ 書きこむ前)
function matome(cur) {
  const a = Stg.bests(); if (cur) { const m = a[cur.no]; m.clear = true; m.nohit = m.nohit || cur.nohit; if (!m.rank || 'SABC'.indexOf(cur.rank) < 'SABC'.indexOf(m.rank)) m.rank = cur.rank; m.s = m.s || cur.rank === 'S'; }
  let s = 0, md = 0, rk = ''; for (let n = 1; n <= LAST; n++) { const m = a[n]; if (m.rank === 'S') s++; md += !!m.clear + !!m.nohit + !!m.s; rk += '<i class="kr r' + (m.rank || 'no') + '">' + (m.rank || '-') + '</i>'; }
  $('endSum').innerHTML = '<div class="rks">' + rk + '</div><div><span>ランクS <b>' + s + '</b> / ' + LAST + '</span><span>メダル <b>' + md + '</b> / ' + LAST * 3 + '</span></div>';
}

export const Ending = {
  get on() { return on; },
  // ask = 2回目から(みる / とばす を 先に聞く)
  play(done, ask, res) {
    on = true; cb = done; t = 0; line = -1; cut = fin = false; picN = 0; now = null; look.x = 0; look.y = 2.3; look.d = 16.4; boomT = 0; $('endPics').innerHTML = ''; matome(res); for (const n of PICS) if (STAGES[n]) new Image().src = STAGES[n].theme.bg; load(); makeBlocks(); if (!scene) build();
    const el = $('ending'); el.className = 'overlay' + (ask ? ' ask' : ''); $('endText').innerHTML = ''; $('endFin').className = 'hidden'; $('endPics').className = ''; $('endAsk').classList.toggle('hidden', !ask); $('endSkip').classList.add('hidden'); $('endSkip').textContent = 'とばす';
    this.first = !ask; this.waiting = !!ask; castle(0);
  },
  start() { this.waiting = false; $('ending').className = 'overlay'; $('endAsk').classList.add('hidden'); },
  finish() { if (!on) return; on = false; $('ending').className = 'overlay hidden'; const f = cb; cb = null; if (f) f(); },
  // どこを押しても とばせるのは 2回目から。はじめて見る時は「とばす」ボタンだけ(3秒たってから 出る)
  tap() { if (on && !this.waiting && !this.first && t > 0.7) this.finish(); },
  draw(dt) {
    if (this.waiting) { castle(0); Engine.tick(dt); return; }
    t += dt; if (t > (this.first ? 3 : 0.7)) $('endSkip').classList.remove('hidden');
    if (line < LINES.length - 1 && t >= LINES[line + 1][0]) { line++; const el = $('endText'); el.innerHTML = LINES[line][1] ? '<p>' + LINES[line][1] + '</p>' : ''; if (line >= 3 && line < 11) Sfx.play('shout'); }
    if (t > CUT - 0.9) $('endWhite').style.opacity = clamp(t < CUT ? (t - CUT + 0.9) / 0.9 : 1 - (t - CUT) / 1.6, 0, 1).toFixed(2);
    if (!cut && t >= CUT) { cut = true; $('ending').className = 'overlay asa'; Sound.bgm('mura'); }
    if (picN < PICS.length && t >= PIC + PEACH * picN) photo(picN++);
    if (!fin && t >= FIN - 0.35) { fin = true; $('endPics').classList.add('bye'); }
    if (t >= FIN && $('endFin').className) { $('endFin').className = ''; $('endSkip').textContent = 'けっかへ'; Sfx.play('clear'); }
    if (t < CUT) { castle(dt); Engine.tick(dt); } else morning(dt);
    if (t >= END) this.finish();
  },
};
