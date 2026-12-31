// ゆうしゃの たいれつ 3D シューティング版 — 入口。1コマの流れ(update → draw)・点・勝ち負け・セーブ。
//   アドレスの # : #play(すぐ始める) &auto(自動で遊ぶ) &rate=0.6(上手さ) &speed=3(早回し) &diff=0〜2 &at=mid / boss / 秒(とちゅうから) &mute &noinstall
//            &pw=kaminari:2,koori(ちからを 持って始める) &ending(エンディングだけ見る)
//            &mura(むらから) &unlock(面・仲間・あそび方を ぜんぶ開ける)
//   面を足すときは: stages/stNN.js を作って stages/index.js に入れる。&stage=N で その面から始まる。
import { Engine } from '../engine.js';
import { Sound } from '../audio.js';
import { Sfx } from '../sfx.js';
import { Save } from '../save.js';
import { hashFlag, hashNum, hashValue, clamp, damp, rnd } from '../util.js';
import { C } from './cfg.js';
import { S, View, bend } from './core.js';
import { Fx } from './fx.js';
import { Scene } from './scene.js';
import { Objs } from './objs.js';
import { Enemies, EB } from './enemy.js';
import { Pl, In } from './player.js';
import { Boss } from './boss.js';
import { Stage } from './stage.js';
import { Hud } from './hud.js';
import { ic, fade, more, show as uiShow } from './ui.js';
import { Auto, kiken } from './auto.js';
import { Baria } from './baria.js';
import { STAGES, STAGE_NAMES } from './stages/index.js';
import { URA_HP, URA_SHOOT, URA_TT, URA_SAKA, URA_NO, menName, omoteOf } from './stages/uramen.js';
import { Stg, JOIN, LAST } from './save.js';
import { Mura, SENS_NAME } from './mura.js';
import { HERO_DEFS } from '../heroes.js';
import { Zukan, spotsOf } from './zukan.js';
import { Share } from './share.js';
import { Pow, POWERS } from './power.js';
import { Ashi } from './ashi.js';
import { Sugata } from './sugata.js';
import { Ending } from './ending.js';

const $ = (id) => document.getElementById(id);
const show = (id, on) => uiShow($(id), on);
const speedMul = clamp(Math.round(hashNum('speed', 1)), 1, 8);
const SENS = [0.8, 1, 1.3];
const HITS = [2, 4, 9];      // ランク S・A・B は 当たった数も ここまで(点の線は 面の表の rank)。1回も 当たらなければ 点に かかわらず S
// 点と 当たりの数から ランク(勝った時だけ)
const rankOf = (sc) => { if (S.hits === 0) return 'S'; const R = stage.rank || [60000, 40000, 22000]; for (let i = 0; i < 3; i++) if (sc >= R[i] && S.hits <= HITS[i]) return 'SAB'[i]; return 'C'; };
let playN = 0;
let last = 0, booted = false, endT = -1, endKind = null, stage = STAGES[clamp(Math.round(hashNum('stage', 1)), 1, 10) + (hashFlag('ura') ? 100 : 0)] || STAGES[1], cardT = 0, tut = 0, tutT = 0, tipT0 = -99, moved = 0, dropN = 0, drawT = 0, orbT = 0;
// run = 'ぜんめん とおし'・'ボスラッシュ' の いま { kind, list 面の番号, i, score, gold, cleared, carry }(ふつうの面では null)
// got = この面で もらった ごほうびの数(1 = 中ボスのあと、2 = ボスの前)
let got = 0, bossT = 1e9, run = null, pow = { atk: 1, lockDmg: 1, ult: 1, inv: 0 }, keep = 0, lvWas = 1, spots = [], finds = [], warm = 0;

// ---- セーブは save.js(Stg)、むらは mura.js、ずかんは zukan.js
const saveSave = () => Stg.save();
// ずかんに 見つけた物を足す(けっかの画面で 知らせる)
function find(kind, id) { if (id && Zukan.see(kind, id)) finds.push([kind, id]); }

function addScore(n) { S.score += Math.round(n); }
// 最初の案内: 前の字を 消して 1.2秒 あけてから 次を 出す
// 見分けの 約束(はじめの 何回かだけ 面の はじめに 出す。ちゅうだんの画面にも 同じ物): 赤い とげ = よける / みどりの泡 = とる / 金の輪 = くぐる
const MIWAKE = '<span class="mk"><i class="mk-toge"></i>よける</span><span class="mk"><i class="mk-awa"></i>とる</span><span class="mk"><i class="mk-wa"></i>くぐる</span>';
function tutSay(html) { const k = tut, n = S.time; Hud.tip(''); setTimeout(() => { if (tut === k && S.time >= n) Hud.tip(html, 0); }, 1200); }
function ultGain(n) { n *= pow.ult * Pow.ultK(); if (!Pl.ulting()) { const was = S.ult; S.ult = Math.min(100, S.ult + n); if (was < 100 && S.ult >= 100) { Sfx.play('ultready'); if (!S.ultTip && !tut) { S.ultTip = 1; tipT0 = S.time; Hud.tip('<b>ひっさつ</b> が つかえる!', 2.2); } } } }
let nowT = 0, osie = 0, kosie = 0, osieCd = 0;      // バリアの「いま!」/ はじめての おしえ
function heal(n, x, y) { if (S.hp < S.hpMax) { S.hp = Math.min(S.hpMax, S.hp + n); Sfx.play('heal'); Fx.num(x, y + 1.2, 0, 'ハート +' + n, 'heal'); return true; } return false; }

const Game = {
  // t0 = 面のこの秒から始める。cont = つづきから(1回だけ)。no = 面の番号(書かなければ 今の面)。inRun = とおし・ラッシュの つぎの面
  start(t0 = 0, cont = false, no = 0, inRun = false) {
    playN++;                                          // 遊びの通し番号(前の回のタイマーを 見分ける)
    const d = Save.data.stg, keepPw = cont ? S.pw : null, keepGot = cont ? got : 0;
    if (!inRun) run = null;
    S.ura = !!(STAGES[no] || stage).ura; S.uraNo = no > 100 ? no - 100 : 0;      // 隊の 姿も かわるので 先に 決める
    d.party = Stg.fixParty(d.party); Pl.setParty(hashValue('party') ? hashValue('party').split(',') : d.party);
    pow = Stg.power(); keep = pow.keep;
    if (no && STAGES[no] && STAGES[no] !== stage) { stage = STAGES[no]; if (Scene.setTheme) Scene.setTheme(stage.theme); }
    S.stageNo = stage.no; S.ura = !!stage.ura; S.uraNo = stage.no > 100 ? stage.no - 100 : 0;
    S.diff = clamp(Math.round(hashNum('diff', d.diff)), 0, 2); S.D = C.DIFF[S.diff];
    if (S.ura) S.D = Object.assign({}, S.D, { hp: S.D.hp * URA_HP, shoot: S.D.shoot * URA_SHOOT[S.diff] * (S.diff === 1 ? URA_SAKA[S.uraNo][0] : 1), tt: S.D.tt * URA_TT[S.diff] });      // うら: 敵の 体力 1.3倍・すこし 多く はやく 撃つ
    if (inRun && run && run.kind === 'all' && run.i) S.D = Object.assign({}, S.D, { hp: S.D.hp * (1 + 0.05 * run.i), shoot: S.D.shoot * (1 + 0.04 * run.i) });      // とおし: ちからが たまる分、面が 進むほど 敵も 少し 強く
    Object.assign(S, {
      mist: -3, mistTo: -3, wind: 0, phase: 'fly', modal: null, t: t0, time: 0, dist: 0, speed: 1, speedTo: 1, v: C.V, yMax: C.Y1, yMaxTo: C.Y1,
      score: 0, combo: 0, comboT: 0, maxCombo: 0, kills: 0, hits: cont ? S.hits : 0, rings: 0, ringsAll: 0, maxLock: 0, graze: 0, passes: 0,
      hp: C.HEARTS[S.diff] + pow.hearts, hpMax: C.HEARTS[S.diff] + pow.hearts, lv: Math.max(pow.lv, t0 > 30 ? Math.max(3, Stage.wantLv(t0, stage) - 1) : 1), ult: t0 > 30 ? 60 : 0, shards: 0,
      lockMax: C.LOCK.max + Pl.trait.lock + pow.lock, rollCd: C.BARIA.cd + Pl.trait.roll, bariS: C.BARIA.stock, bariC: 0, bariG: 0, coin: 0, coinG: cont ? S.coinG || 0 : 0, kiraN: 0, bossB: null, bariHeal: 0, bariBlock: 0, bariNow: false, pierce: 0, extra: 0, route: null, continued: cont, checkT: cont ? t0 : 0,
      result: null, lvLog: null, bossLog: null, hitBy: {}, bossHits: {}, fillN: 0, lowBonus: false, lowN: 0, reflects: 0, blocks: 0, dmgBoss: 0, flat: false, wipes: 0, lockKills: 0, volleys: 0, chains: 0, chainPts: 0, maxChain: 0, tipSeen: {}, ultTip: 0, volPts: 0, bannerOn: false, foot: 0, fk: 0, launch: 0, atk: 0, goldAdd: 0, gates: 0,
    });
    // ちから(ごほうび): つづきからは 取った物を もう一度つける。とおし・ラッシュは 引きつぐ
    Pow.reset(); if (keepPw) Pow.restore(keepPw); const bev = stage.events.find((x) => x.boss); bossT = bev ? bev.t : 1e9; got = keepGot;
    if (keepPw) S.hp = S.hpMax; for (const q of (hashValue('pw') || '').split(',')) { const [id, n] = q.split(':'); for (let i = 0; i < (+n || 1); i++) Pow.take(id); }
    if (inRun && run.carry) { Object.assign(S, run.carry, { hp: Math.min(run.carry.hpMax, run.carry.hp + 1), pw: Object.assign({}, run.carry.pw) }); }      // ハート・ぶき などは 引きつぐ(面のあいだで ハートが 1つ もどる)
    nowT = osie = kosie = osieCd = 0; Hud.osie(false);
    endT = -1; endKind = null; cardT = 0; dropN = 0; orbT = 0; View.low = View.lowTo = 0; lvWas = S.lv;
    if (!cont && !(inRun && run.i > 0)) finds = []; spots = run && run.kind === 'rush' ? [] : spotsOf(stage.no).filter((x) => !d.zukan.spot[x.id]);
    bend.value.set(0, 0);
    Engine.slowT = 0; Engine.hitStopT = 0; Engine.shakeAmt = 0; Ashi.reset();
    Enemies.reset(); EB.clear(); Objs.reset(); Boss.reset(); Fx.clear(); Pl.reset(); Scene.reset(); Sugata.ready(Pl.ids);
    Stage.load(stage); Stage.reset(t0); Auto.reset(); if (S.foot) { Pl.y = S.py = C.FOOT.y; }
    for (const id of ['title', 'mura', 'result', 'over', 'pause', 'cards']) show(id, false);
    Hud.show(true); Hud.setForm(Pl.form); Hud.tip(''); Hud.fork(null, null);
    // 最初の案内(動かしながら 3つ)。はじめの2回だけ
    tut = (t0 === 0 && stage.no === 1 && !run && d.plays < 2 && !S.auto) ? 1 : 0; tutT = 0; moved = 0;
    tipT0 = -99; if (tut) Hud.tip('ゆびを <b>すべらせて</b> うごこう', 0);
    else if (!S.auto && (d.hints.miwake || 0) < 6) { d.hints.miwake = (d.hints.miwake || 0) + 1; Hud.tip(MIWAKE, 8); tipT0 = S.time + 4; }
    d.plays++; saveSave();
    Sound.bgm(stage.bgm || 'field'); Sound.warm(['midboss', stage.bossBgm || 'boss', 'clear', 'mura']);
    window.__stats.result = null;
  },

  // 'ぜんめん とおし'(kind = 'all')・'ボスラッシュ'('rush')を はじめる
  startRun(kind) { run = { kind, list: Stg.allStages(), i: 0, score: 0, gold: 0, cleared: 0, bosses: 0, carry: null }; Game.nextRun(); },
  nextRun() {
    const no = run.list[run.i], ev = STAGES[no].events.find((x) => x.boss);
    Game.start(run.kind === 'rush' && ev ? Math.max(0, ev.t - 2) : 0, false, no, true);
    if (run.i > 0) Fx.flash('#ffffff', 0.8, 600);
  },

  // 遊んでいない画面へ(phase = 'title' か 'mura')
  rest(phase) {
    run = null; S.ura = !!stage.ura;
    Ashi.reset(); Enemies.reset(); EB.clear(); Objs.reset(); Boss.reset(); Fx.clear(); Pl.reset();
    Object.assign(S, { foot: 0, fk: 0, launch: 0, atk: 0, mist: -3, mistTo: -3, wind: 0, phase, modal: null, t: 0, time: 0, dist: 0, speed: 1, speedTo: 1, v: C.V * 0.8, yMax: C.Y1, yMaxTo: C.Y1, flat: false, lowBonus: false, hitBy: {}, combo: 0, score: 0 });
    bend.value.set(0, 0); Scene.reset(); Stage.load(stage); Stage.reset(0);
    endT = -1; endKind = null; View.lowTo = 0; warm = 0;
    for (const id of ['title', 'mura', 'result', 'over', 'pause', 'cards']) show(id, false);
    Hud.show(false); Hud.fork(null, null); Hud.drawFork(); show(phase, true);
    Sound.bgm(phase);
  },
  title() { Game.rest('title'); refreshTitle(); },
  mura() { Mura.close(); Game.rest('mura'); Mura.render(); },

  pause(on) {
    if (S.phase === 'title' || S.phase === 'mura' || endKind || S.modal === 'choice') return;
    S.modal = on ? 'pause' : null; show('pause', on); Hud.ura(on);
    if (on) { Sound.suspend(); refreshPause(); } else { Sound.resume(); last = performance.now(); }
  },

  // ---- 1コマ(dt = ゲームの時間、dtReal = 本当の時間)
  update(dtReal) {
    let dt = Engine.step(dtReal);
    S.time += dt;
    const live = S.phase === 'fly' || S.phase === 'mid' || S.phase === 'boss';
    // 速さ: はやい所で上がる。ボス戦の間も 止まらない(にげるボスを 追いかける)
    S.speed = damp(S.speed, S.speedTo, 1.6, dt);
    let v = C.V * S.speed;
    // 橋の下・木のトンネルでは カメラを 低くかまえる(橋に めりこまない・速さが出る)
    let low = S.yMax < 8 ? 0.6 : 0;
    for (const o of Objs.obs) if (o.def.low && o.z != null && o.z > -60 && o.z < 10) low = 1;
    View.lowTo = S.phase === 'title' ? 0 : low;
    if (S.phase === 'dead') v = damp(S.v, 0, 3, dt);
    S.v = v; S.dist += v * dt;
    if (S.phase === 'fly') S.t += dt;
    // 2つめの ごほうび: ボスの すぐ前
    if (S.phase === 'fly' && got < 2 && S.t >= bossT - 1.3 && !endKind) { Game.gift(2); return; }
    if (spots.length && S.t >= spots[0].t && live) find('spot', spots.shift().id);
    if (S.lv !== lvWas) (S.lvLog = S.lvLog || []).push(Math.round(S.t) + ':' + S.lv); lvWas = S.lv;      // 確かめ用: ぶきが 変わった秒

    let mv = In.take(dtReal);
    if (S.phase === 'title') mv = [(Math.sin(S.time * 0.7) * 3 - Pl.x) * dt * 2, (4.4 + Math.sin(S.time * 1.1) * 1.2 - Pl.y) * dt * 2];
    else if (S.auto && live) { mv = Auto.move(dt); Auto.act(dt); }
    else if (!live) mv = [0, 0];
    // バリアの「いま!」: このままだと すぐ 当たる・バリアが 使える
    { const k = live && Baria.can() && S.bariT <= 0 && Pl.inv <= 0 && !Pl.ulting() && !S.hush ? kiken(C.BARIA.now) : 9; if (k < 9) nowT = 0.16; else if (nowT > 0) nowT -= dt; S.bariNow = nowT > 0 && Baria.can() && S.bariT <= 0 && live; }
    // はじめての「いま!」: 時間を ゆっくりにして 押す所を おしえる(1回 はじけたら おわり。4回まで)
    const hb = Save.data.stg.hints;
    if (osie > 0) { osie -= dtReal; if (S.bariT > 0 || osie <= 0 || !live) { if (S.bariT <= 0) hb.bariaN = (hb.bariaN || 0) + 1; osie = 0; osieCd = 6; Engine.slowT = 0; Hud.osie(false); } }
    else if (osieCd > 0) osieCd -= dtReal;
    else if (S.bariNow && !S.auto && !hb.baria && (hb.bariaN || 0) < 4 && tut !== 1 && tut !== 2) { osie = 3; Engine.slow(0.07, 3); Hud.osie(true); Sfx.play('warn'); }
    if (kosie > 0) { kosie -= dtReal; if (!Baria.man() || kosie <= 0 || !live) { if (Baria.man()) hb.kiraN = (hb.kiraN || 0) + 1; kosie = 0; Engine.slowT = 0; Hud.osie(false); osieCd = 5; } }
    else if (live && !S.auto && Baria.man() && osie <= 0 && osieCd <= 0 && (hb.kira || 0) < 1 && (hb.kiraN || 0) < 3 && !S.hush && Enemies.list.filter((e) => !e.part && !e.dead && e.z < -6).length >= 3) { kosie = 3; Engine.slow(0.12, 3); Hud.osie(true, true); Sfx.play('kinok'); }
    if (In.flick && live && !S.auto) { Pl.roll(In.flick, In.flickX); } In.flick = 0;
    moved += Math.abs(mv[0]) + Math.abs(mv[1]);
    if (tut === 2 && In.released && Pl.marks.length) In.letGo = true;

    if (S.phase !== 'title') Stage.update(dt); else { bend.value.x = damp(bend.value.x, Math.sin(S.time * 0.3) * 0.0008, 1, dt); }
    Ashi.blend(dt); Pl.update(dt, dtReal, mv); Ashi.update(dt, Pl.shots);
    Enemies.update(dt); Objs.update(dt, Pl.x, Pl.y); Boss.update(dt); S.bossB = Boss.cur;
    Fx.update(dt); Scene.update(dt, dtReal, View.x, View.y);

    if (live && S.mist > 0 && Pl.y < S.mist - 0.2 && Pl.hurt('mist')) Fx.num(Pl.x, Pl.y + 1.5, 0, 'どくの きり! うえへ', 'hurt');

    if (S.comboT > 0) { S.comboT -= dt; if (S.comboT <= 0) S.combo = 0; }
    // 3つから1つ(自動のときは 少し待って 1つめを えらぶ)
    if (S.modal === 'choice' && S.auto) { cardT += dtReal; if (cardT > 0.7) { const b = $('cardsList').firstElementChild; if (b) b.click(); } }
    // 最初の案内(ロックオンの説明は 自分で 指をはなして 放つまで のこす)
    if (tut) {
      tutT += dt;
      if (tut === 1 && ((moved > 9 && tutT > 1.8) || tutT > 6)) { tut = 2; tutT = 0; In.letGo = false; tutSay('<b>ねらい</b>を てきに かさねると ロックオン!<br>ゆびを <b>はなす</b>と はっしゃ'); }
      else if (tut === 2 && ((S.maxLock >= 1 && In.letGo && tutT > 3.5) || tutT > 12)) { tut = 3; tutT = 0; tutSay('みぎの <b>バリア</b>を おしてみよう!<br>なんども おせるよ'); Hud.glowBaria(); }
      else if (tut === 3 && (S.bariT > 0 || tutT > 7)) { tut = 0; Hud.tip(MIWAKE, 7); tipT0 = S.time + 3; }
    }
    if (endT >= 0) { endT -= dtReal; if (endT < 0) Game.ended(); }
  },

  draw(dtReal) {
    const t = (drawT += dtReal);
    Scene.draw(t); Objs.draw(t, Pl.x, Pl.y); Enemies.draw(t); Boss.draw(t); Ashi.draw(t); Pl.draw(t);
    Fx.draw(); Fx.end();
    View.update(dtReal, Pl.x, Pl.y, Pl.vx, Pl.vy);
    Engine.render(dtReal);
    if (S.phase !== 'title') { Hud.update(dtReal, t); Hud.drawFork(); }
  },

  // ごほうび: 3つから1つ(時間が止まる)。n = 1 中ボスのあと / 2 ボスの前
  gift(n) {
    got = n; if (!Pow.pick3().length) return;         // 全部 最大なら 出さない
    S.modal = 'choice'; cardT = 0; Sfx.play('levelup');
    Hud.ura(true); Hud.cards(n, (p, lv) => { S.modal = null; Hud.ura(false); Pl.inv = Math.max(Pl.inv, 1.5); Sfx.play('card'); if (Zukan.see('power', p.id)) finds.push(['power', p.id]); if (n < 2) Hud.banner(p.name, lv > 1 ? 'Lv' + lv + ' に つよくなった!' : 'を てにいれた!'); last = performance.now(); });
  },
  // 勝ち負けが 決まった: 10面を クリアしたら エンディングを はさむ(自動プレイの時は はさまない)
  ended() {
    const d = Save.data.stg;
    if (endKind === 'win' && stage.no === LAST && (!run || (run.kind === 'all' && run.i === run.list.length - 1)) && (!S.auto || hashFlag('ending'))) { d.pendingClear = stage.no; Game.ending(() => { S.phase = 'clear'; show('hud', true); Game.finish(); }, !!d.hints.ending, run ? null : { no: stage.no, nohit: S.hits === 0, rank: rankOf(S.score + Math.max(0, C.SCORE.nomiss - C.SCORE.miss * S.hits)) }); d.hints.ending = 1; saveSave(); return; }
    Game.finish();
  },
  ending(done, ask, res) { S.phase = 'ending'; show('hud', false); Fx.clear(); Hud.fork(null, null); Hud.drawFork(); Sound.bgm('castle'); Ending.play(done, ask, res); },

  finish() {
    const win = endKind === 'win', d = Save.data.stg, key = stage.no + '-' + S.diff, st = window.__stats;
    // 当たらなかった ごほうび(1回も当たらないと いちばん多い)
    const bonus = win ? Math.max(0, C.SCORE.nomiss - C.SCORE.miss * S.hits) : 0; S.score = Math.round((S.score + bonus) / 10) * 10;
    const R = stage.rank || [60000, 40000, 22000];
    const rank = win ? rankOf(S.score) : '-';
    const res = { result: win ? 'win' : 'lose', stage: stage.no, diff: S.diff, rate: S.auto ? Auto.rate : null, time: +S.time.toFixed(1), t: +S.t.toFixed(1), phase: S.phase, score: Math.round(S.score), rank, bonus, kira: S.kiraN || 0, coin: S.coin || 0, hits: S.hits, hitBy: S.hitBy,
      maxCombo: S.maxCombo, maxLock: S.maxLock, lockKills: S.lockKills, volleys: S.volleys, chains: S.chains, chainPts: S.chainPts, maxChain: S.maxChain, rings: S.rings, ringsAll: S.ringsAll, passes: S.passes, kills: S.kills, wipes: S.wipes, graze: S.graze, nice: S.nice, pw: S.pw, reflects: S.reflects, blocks: S.blocks, low: S.lowN, lv: S.lv, hp: S.hp, route: S.route, continued: S.continued,
      boss: Boss.cur ? +(Boss.cur.hp / Boss.cur.maxHp).toFixed(2) : null, fps: Engine.fps, fpsMin: st.fpsMin, calls: Engine.calls, callsMax: st.callsMax };
    // つぎの ランクまで あと なにが足りないか
    const ri = 'SABC'.indexOf(rank) - 1; if (win && !run && ri >= 0) res.want = { rank: 'SABC'[ri], score: Math.max(0, R[ri] - res.score), hits: S.hits > HITS[ri] ? HITS[ri] : -1 };
    const T = d.stats; T.kills += S.kills; T.maxCombo = Math.max(T.maxCombo, S.maxCombo); T.maxLock = Math.max(T.maxLock, S.maxLock);
    console.log('RESULT ' + JSON.stringify(res));
    Hud.tip('');
    if (run) { if (Game.finishRun(win, res, d)) return; }
    else {
      res.news = [];
      if (win) {
        T.clears++;
        res.best = !S.continued && S.score > (d.best[key] || 0);
        if (res.best) d.best[key] = Math.round(S.score);
        if (!d.ranks[key] || 'SABC'.indexOf(rank) < 'SABC'.indexOf(d.ranks[key])) d.ranks[key] = rank;
        const m = d.medals[key] || (d.medals[key] = {});
        m.clear = true; if (S.hits === 0) m.nohit = true; if (rank === 'S') m.s = true;
        // はじめて クリアした面: 仲間が ふえる・あそび方が ふえる
        if (stage.ura) { if (!d.ura[omoteOf(stage.no)]) { const was = Stg.uraOpen(LAST); d.ura[omoteOf(stage.no)] = 1; res.news.push(['hero', stage.no === URA_NO + LAST ? 'うらステージを ぜんぶ せいは した!' : menName(stage.no) + 'を せいは した!']); if (stage.no === URA_NO + LAST) res.news.push(['hero', 'もう ひとりの ゆうしゃは ひかりに かえった']); else if (!was && Stg.uraOpen(LAST)) res.news.push(['hero', '「うら' + LAST + 'めん」が ひらいた…']); } }
        else if (stage.no > d.cleared) {
          const id = JOIN[stage.no]; d.cleared = stage.no;
          if (id && Stg.hasHero(id)) { res.news.push(['hero', HERO_DEFS[id].name + 'が なかまに なった!']); d.hints.hensei = 0; }
          if (STAGES[URA_NO + stage.no] && Stg.uraOpen(stage.no)) res.news.push(['hero', '「うら' + stage.no + 'めん」が ひらいた…']);
          if (stage.no === LAST) res.news.push(['hero', '「ぜんめん とおし」「ボスラッシュ」が ひらいた!']);
        }
        S.phase = 'clear';
      }
      res.gold = Math.round(Stg.goldFor(res, R, omoteOf(stage.no)) * (stage.ura ? 1.3 : 1)) + (S.goldAdd || 0); d.gold += res.gold;
      res.next = win && Stg.canPlay(stage.no + 1) ? stage.no + 1 : 0;
      res.head = menName(stage.no) + ' ' + (STAGE_NAMES[stage.no] || stage.name);
    }
    if (finds.length) { const n = finds.map((x) => Zukan.nameOf(x[0], x[1])).filter(Boolean); if (n.length) res.news.push(['find', 'ずかん: ' + n.slice(0, 3).join('・') + (n.length > 3 ? ' ほか' + (n.length - 3) : '')]); finds = []; }
    delete d.pendingClear;
    saveSave();
    S.result = res; window.__result = res; st.result = res.result;
    if (win) { Hud.result(res); Sfx.play(res.news.some((x) => x[0] === 'hero') ? 'join' : 'rank'); }
    else { Sound.bgm('mura'); Hud.over(res, !run && !S.continued && S.checkT > 0); }
    if (win || run) Share.prepare({ head: res.head, diff: S.D.name, big: run ? '' : rank, score: res.score, isBest: res.best, sub: (run ? run.cleared + 'めん クリア ・ ' : '') + 'さいだいコンボ ×' + res.maxCombo + ' ・ どうじ ×' + res.maxLock, medals: run ? null : [true, S.hits === 0, rank === 'S'] });
  },
  // とおし・ラッシュの 1面が終わった。つづくなら true(すぐ つぎの面へ)
  finishRun(win, res, d) {
    const R = stage.rank || [60000, 40000, 22000], add = S.score - (run.carry ? run.carry.score : 0);
    run.score = S.score;
    run.gold += run.kind === 'rush' ? (win ? 60 : 0) : Stg.goldFor({ result: 'lose', score: add }, R, stage.no);
    run.gold += S.goldAdd || 0;                       // 門の「おかね」と コインの分(コインは とおしの 合計で 40 まで)
    if (win) run.cleared++;
    if (win && run.i < run.list.length - 1) {
      run.i++; run.carry = {}; for (const k of ['score', 'hp', 'hpMax', 'lv', 'ult', 'lockMax', 'rollCd', 'bariG', 'coin', 'coinG', 'kiraN', 'pierce', 'pw', 'maxCombo', 'maxLock']) run.carry[k] = S[k];
      saveSave(); Game.nextRun(); return true;
    }
    if (win) S.phase = 'clear';
    const old = d.modes[run.kind][S.diff] || { score: 0, n: 0 };
    res.mode = run.kind; res.cleared = run.cleared; res.best = res.score > old.score;
    if (res.best) d.modes[run.kind][S.diff] = { score: res.score, n: win || !old.clear ? run.cleared : old.n, clear: win || !!old.clear };
    res.gold = run.gold; d.gold += run.gold; res.next = 0; res.news = [];
    res.head = run.kind === 'all' ? 'ぜんめん とおし' : 'ボスラッシュ';
    return false;
  },
};

const d1 = () => Save.data.stg.plays < 4;
// ---- つなぎ: 敵・弾・よける物・ボス からの知らせ
function wire() {
  // かじやの「こうげき」「ロックオンの ひかり」: 敵に当たる時に 強さを かける
  const dmg0 = Enemies.damage; Enemies.damage = function (e, dmg, src, info) { return dmg0.call(this, e, dmg * pow.atk * (1 + S.atk) * (src === 'lock' ? pow.lockDmg : 1), src, info); };
  Enemies.onDamage = (e, dmg, src, info) => {
    if (src === 'shot') { ultGain(C.ULT.hit); if (info && info.id === 'clif' && ++S.shards >= C.CLIF_SHARDS * S.K.care) { S.shards = 0; heal(1, Pl.x, Pl.y); } }
  };
  Enemies.onKill = (e, src, info, wipe) => {
    if (src === 'kira') { S.kills++; S.combo++; S.comboT = C.COMBO_T; if (S.combo > S.maxCombo) S.maxCombo = S.combo; find('enemy', e.type); addScore(Math.round((e.pts || e.def.score) / 10) * 10); ultGain(C.ULT.kill * 0.4); return; }      // 金色で はじけた: ごほうびは コイン
    S.kills++; S.combo++; S.comboT = C.COMBO_T; if (S.combo > S.maxCombo) S.maxCombo = S.combo;
    find('enemy', e.type);
    // ロックオンで倒すと得: 点は 同時の数 倍(1つでも 1.5倍)・ひっさつゲージ・ちからの玉が 多い
    //   ちからを 持っている時: ちからが 印のついた敵を 先に倒しても ロックオンと同じ点。印なしを ちからが 倒した分は 2.5倍(ちからを取って 点が 下がらないように)
    const own = Pow.any() && src !== 'lock' && (src !== 'shot' || !!(info && info.pw)), aimed = own && !e.part ? (e.aim && !e.counted ? e.aim.n : e.marks > 0 ? Math.max(2, Pl.markN()) : 0) : 0;
    const lock = src === 'lock' || aimed > 0, n = aimed || (src === 'lock' && info ? info.n : 1), byPow = own ? C.POW_PTS : 1; e.byPow = own;
    const pts = Math.round((e.pts || e.def.score) * (lock ? (n >= 2 ? n : C.LOCK.pts1) : byPow) * Pow.ptsK() * (1 + Math.min(S.combo, 50) * 0.02) / 10) * 10;
    addScore(pts); ultGain(C.ULT.kill + (lock ? C.ULT_LOCK * n : 0));
    if (lock) S.lockKills++;
    dropN += lock ? 2 : 1;
    Sfx.play(e.def.hard ? 'bigkill' : 'kill');
    if (S.combo % 10 === 0) Sfx.play('combo');
    if (n >= 2) S.volPts = (S.volPts || 0) + pts; else Fx.pts(e.x, e.y + 0.8, e.z, pts);      // まとめて倒した点は「×5!」の下に 1つで出す(player.js の volleyEnd)
    if (e.z < -12) { Engine.shake(0.06); }
    if (wipe) { S.wipes++; addScore(500); Fx.num(e.x, e.y + 2.2, e.z, 'ぜんめつ! +500', 'nice'); if (S.wipes % 4 === 2) Objs.addPick('orb', e.x, clamp(e.y, 1.5, 9), e.z); }
    else if (dropN >= C.DROP_N) { dropN = 0; Objs.addPick(S.hp < S.hpMax && Math.random() < 0.4 ? 'heart' : 'orb', e.x, clamp(e.y, 1.5, 9), e.z); }
    if (e.def.hard) Objs.addPick('orb', e.x, 2, e.z);
  };
  Enemies.onContact = () => { Pl.hurt('enemy'); };
  EB.onHit = (b) => { Pl.hurt('bullet'); return true; };
  EB.onGraze = (b) => { if (Pl.inv > 0) return; S.graze++; addScore(C.SCORE.graze); ultGain(1.2); Pow.onGraze(); Sfx.play('graze'); Fx.spark(b.x, b.y, 0, '#ffffff', 1.2, 0.2); if (S.graze % 5 === 1) Fx.num(Pl.x, Pl.y + 1.4, 0, 'すれすれ!', 'pt'); };
  Objs.onHit = (o) => { if (Pl.hurt(o.kind)) Fx.num(Pl.x, Pl.y + 1.5, 0, 'ごつん!', 'hurt'); };
  Objs.onRing = (o, how) => {
    if (how === 'pass') { S.passes++; addScore(200); ultGain(2); Fx.num(Pl.x, Pl.y + 1.6, 0, 'くぐった! +200', 'nice'); return; }
    Fx.g(o.x, o.y, 0, o.r * 5, [1, 0.9, 0.4], 1); Fx.burst(o.x, o.y, 0, '#ffe06a', 10, 8, 0.8, 0.4);
    if (o.kind === 'a' || o.kind === 'b') { S.route = o.kind; addScore(C.SCORE.forkring); Sfx.play('gate'); Hud.banner(o.kind === 'a' ? 'てきの みち' : 'たからの みち', o.kind === 'a' ? 'てきが いっぱい! かせごう' : 'わっかと たから'); return; }
    S.rings++; S.combo++; S.comboT = C.COMBO_T; if (S.combo > S.maxCombo) S.maxCombo = S.combo;
    const center = how === 'center'; addScore(C.SCORE.ring * (center ? 2 : 1)); if (!Fx.hold('ring', 0.5)) {
    if (center) Fx.num(o.x, o.y + 2.6, 0, 'まんなか! +' + C.SCORE.ring * 2, 'nice'); else Fx.num(o.x, o.y + 2.6, 0, '+' + C.SCORE.ring, 'pt'); }
    ultGain(C.ULT.ring); Sfx.play('ring');
  };
  Objs.lvCap = () => Stage.wantLv();
  Objs.onPick = (o) => {
    if (o.kind === 'heart') { if (!heal(1, Pl.x, Pl.y)) { addScore(C.SCORE.heart); Fx.num(Pl.x, Pl.y + 1.2, 0, '+' + C.SCORE.heart, 'nice'); Sfx.play('pick'); } return; }
    if (o.kind === 'gem') { addScore(C.SCORE.gem); Sfx.play('pick'); Fx.num(Pl.x, Pl.y + 1.2, 0, '+' + C.SCORE.gem, 'pt'); ultGain(2); return; }
    if (S.lv < C.WEAPON_MAX) { S.lv++; Sfx.play('power'); Fx.num(Pl.x, Pl.y + 1.4, 0, 'パワーアップ! Lv' + S.lv, 'big'); Fx.g(Pl.x, Pl.y, 0, 8, [1, 0.9, 0.4], 1); }
    else { addScore(C.SCORE.orb); Sfx.play('pick'); Fx.num(Pl.x, Pl.y + 1.2, 0, '+' + C.SCORE.orb, 'pt'); }
    ultGain(3);
  };
  // バリア・キラキラ: はじめての 時に ひとことで おしえる
  Baria.onHaji = (n) => { ultGain(n * 0.6); Hud.haji(); const h = Save.data.stg.hints; if (!S.auto && !h.baria) { h.baria = 1; saveSave(); tipT0 = S.time; Hud.tip('はじいた! ゲージが いっぱいに なると<br>ボタンが <b>きんいろ</b>に なるよ', 4.5); } };
  Baria.onKira = () => { S.kiraKill = 0; Hud.haji(); const h = Save.data.stg.hints; if (!S.auto && (h.kira || 0) < 2) { h.kira = (h.kira || 0) + 1; h.baria = 1; saveSave(); } };
  Baria.onHeal = () => { Hud.kaifuku(); };
  Enemies.onKira = (e) => { S.kiraKill = (S.kiraKill || 0) + 1; Sfx.kin && Sfx.kin(S.kiraKill); Baria.coin(e.x, e.y, e.z, S.kiraKill > 10 ? 4 : C.BARIA.coin, 8 + e.r * 2); Engine.shake(0.12); };
  Pl.onHurt = () => { Pl.inv += pow.inv; if (keep > 0 && S.lv < lvWas) { keep--; S.lv = lvWas; } if (S.hp === 1) Hud.tip('ピンチ! <b>きんいろの ボタン</b>で ハートが もどるよ', 3); };
  Pl.onDead = () => { if (endKind) return; S.phase = 'dead'; endKind = 'lose'; endT = 1.5; Engine.slow(0.3, 1.5); Sound.bgm(null); Sfx.play('over'); };
  Boss.onHit = (src) => { Pl.hurt(src); };
  Boss.onHurt = (b, d, src) => { addScore(d * 2); if (src === 'shot') ultGain(C.ULT.hit * 0.6); };
  Boss.onKakusei = (b) => { Hud.tip(''); if (b.def.gift) for (let i = 0; i < 3; i++) Objs.addPick(i === 1 && S.hp < S.hpMax && (S.diff < 1 || S.diff < 2 && !(b.def.forms && b.phase > 2)) ? 'heart' : 'orb', -3.4 + i * 3.4, 4.8, -46 - i * 8); Hud.banner('かくせい!', ((b.def.forms || [])[b.phase - 2] || {}).text || b.def.kakuseiText || '', true, !!b.def.forms); if (b.def.forms) { Engine.hitStop(0.25); View.pullBack(1, 2); } Sfx.play('bossin'); Engine.shake(1); Fx.flash('#ff6aa0', 0.18, 420); };
  Boss.onDown = (b, killed) => {
    if (endKind) return;                              // やられた後・クリアの後は 何もしない(相打ちで 負けたのにクリア、を防ぐ)
    if (b.def.mid) {
      if (killed) { addScore(b.def.score); S.combo += 5; Fx.num(0, 6, -20, 'げきは! +' + b.def.score, 'big'); for (let i = 0; i < 3; i++) Objs.addPick(i === 1 && S.hp < S.hpMax ? 'heart' : 'orb', -3 + i * 3, 4.5, -40 - i * 6); }
      else Hud.banner('にげられた…', '');
      S.phase = 'fly'; Sound.bgm(stage.bgm || 'field');
      // 3つから1つ(時間が止まる)
      const n0 = playN;
      const open = () => {
        if (n0 !== playN || S.phase !== 'fly' || endKind) return;
        if (S.modal === 'pause') { setTimeout(open, 300); return; }        // ちゅうだん中は 待つ
        Game.gift(1);
      };
      setTimeout(open, S.auto ? 300 : 1100);
      return;
    }
    addScore(b.def.score + S.hp * 1000);
    S.speedTo = 1; S.phase = 'clear'; endKind = 'win'; endT = 2.6; Sound.bgm('clear', false); Sfx.play('clear');
    Hud.banner('やったね!', b.def.name + 'を たおした');
  };
  Stage.hooks.banner = (a, b) => Hud.banner(a, b);
  Stage.hooks.tip = (t, glow) => { if (!tut) { tipT0 = S.time; Hud.tip(t, 3.6); if (glow) Hud.glowForm(); } };
  Stage.hooks.fork = (a, b) => Hud.fork(a, b);
  // 地面 ⇔ 空
  Stage.hooks.foot = (f) => { if (f) { Hud.banner('ちじょうへ!', 'はしって あつめろ'); return; } Ashi.tobu(); Hud.banner('とべ!!', Ashi.matome()); if (!tut && d1()) setTimeout(() => { if (!S.foot && S.phase === 'fly') { tipT0 = S.time; Hud.tip('そらは <b>うえ・した</b>にも うごけるよ', 3.4); } }, 2300); };
  Ashi.onPower = (id) => { find('power', id); };
  Stage.hooks.check = (t) => { S.checkT = t; };
  Stage.hooks.mid = (id) => { find('boss', id); S.phase = 'mid'; Boss.start(id); Sound.bgm('midboss'); Sfx.play('warn'); Hud.banner(Boss.cur.def.name, 'ちゅうボスが あらわれた!', true); };
  // ボス: 川の上を にげる。止まらずに 追いかけながら戦う
  Stage.hooks.boss = (id) => { find('boss', id); Boss.start(id); S.phase = 'boss'; S.speedTo = 1.2; Sound.bgm(stage.bossBgm || 'boss'); Sfx.play('bossin'); Hud.banner(Boss.cur.def.name, Boss.cur.def.intro || 'ボスが あらわれた!', true); Hud.tip(Boss.cur.def.tip || 'ひかる <b>じゃくてん</b>に ねらいを かさねよう', 4.5); View.pullBack(1, 2.5); };
  S.tip = (t) => { if (!S.tipSeen) S.tipSeen = {}; if (S.tipSeen[t] || tut || S.time - tipT0 < (stage.no === 1 && S.t < 60 ? 9 : 4)) return; S.tipSeen[t] = 1; tipT0 = S.time; Hud.tip(t, 3); };      // 案内は 間を あけて 1つずつ
  // ロックオンの 1回ぶんが 当たりおわった(v.n = 同時の数、v.kills = 倒した数): まとめて倒すと ボーナスと ちからの玉
  S.onVolley = (v) => {
    S.volleys++;
    let more = 0; if (v.kills >= 2) { const pts = v.kills * v.kills * C.SCORE.chain; addScore(pts); S.chainPts += pts; if (v.kills >= 3) S.chains++; S.maxChain = Math.max(S.maxChain, v.kills); more = pts; }
    if (v.kills >= C.CHAIN_ORB && S.time - orbT > 5) { orbT = S.time; Objs.addPick(S.hp < S.hpMax && Math.random() < 0.3 ? 'heart' : 'orb', clamp(v.x, -C.X, C.X), clamp(v.y, 1.5, 9), Math.min(v.z, -24)); }
    return more;
  };
  // ボスの なみの輪の まん中を くぐった
  S.onHole = () => { S.passes++; addScore(300); ultGain(3); Sfx.play('ring'); Fx.num(Pl.x, Pl.y + 1.6, 0, 'くぐった! +300', 'nice'); };
  S.onForm = (f) => Hud.setForm(f);
  S.onUlt = (id, name) => Hud.ult(id, name);
}

// はじめての人は「はじめる」だけ。2回目からは「つづきから ◯めん」が 主、「むらへ」が 副
function refreshTitle() { const again = Save.data.stg.plays > 0; $('tStart').innerHTML = again ? 'つづきから<small>' + Stg.nextNo() + 'めん</small>' : 'はじめる'; show('tMura', again); }
function refreshPause() {
  $('pPow').innerHTML = Hud.powers();
  const s = Save.data.settings, d = Save.data.stg;
  more($('pPow'));
  const tile = (id, icon, name, v, off) => { const b = $(id); b.innerHTML = ic(icon) + name + '<b>' + v + '</b>'; b.classList.toggle('no', !!off); };
  tile('pBgm', 'music', 'おんがく', s.bgm ? 'あり' : 'なし', !s.bgm); tile('pSfx', 'sound', 'こうかおん', s.sfx ? 'あり' : 'なし', !s.sfx); tile('pSens', 'speed', 'うごき', SENS_NAME[d.sens]);
}
function applySettings() {
  const s = Save.data.settings, d = Save.data.stg;
  Engine.shakeOn = s.shake; In.sens = SENS[d.sens] || 1;
  Engine.setOptions(s.quality, s.big ? 1.14 : 1); View.fit();
  Sound.applySettings();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dtReal = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
  // 題名・むら: 遊ぶ場面は 描かない(はじめの 少しだけ 描いて、遊びはじめに つっかえないように 用意しておく)
  if (S.phase === 'ending') { Ending.draw(dtReal); In.take(dtReal); In.flick = 0; In.released = false; const s3 = window.__stats; s3.fps = Engine.fps; s3.calls = Engine.calls; s3.phase = 'ending'; return; }
  if (S.phase === 'mura' || (S.phase === 'title' && warm >= 40)) {
    if (S.phase === 'mura') { Sugata.step(); Mura.scene(dtReal); } else Engine.tick(dtReal);
    In.take(dtReal); In.flick = 0; In.released = false; const s2 = window.__stats; s2.fps = Engine.fps; s2.calls = Engine.calls; s2.phase = S.phase; return;
  }
  warm++;
  Fx.begin();
  if (!S.modal) for (let i = 0; i < speedMul && !S.modal; i++) Game.update(dtReal);
  else { In.take(dtReal); In.flick = 0; In.released = false; if (S.modal === 'choice' && S.auto) { cardT += dtReal; if (cardT > 0.7) { const b = $('cardsList').firstElementChild; if (b) b.click(); } } }
  Game.draw(dtReal);
  const st = window.__stats, b = Boss.cur;
  st.fps = Engine.fps; st.calls = Engine.calls; st.tris = Engine.tris; st.phase = S.phase; st.t = +S.t.toFixed(1); st.time = +S.time.toFixed(1); st.hp = S.hp; st.score = Math.round(S.score); st.combo = S.combo; st.lv = S.lv; st.ult = Math.floor(S.ult);
  st.enemies = Enemies.list.length; st.bullets = EB.list.length; st.lock = S.maxLock; st.form = Pl.form; st.modal = S.modal; st.boss = b ? +(b.hp / b.maxHp).toFixed(2) : null; st.hits = S.hits;
  if (S.time > 3 && S.phase !== 'title') st.fpsMin = Math.min(st.fpsMin, Engine.fps); st.callsMax = Math.max(st.callsMax, Engine.calls);
}

function boot() {
  if (booted) return; booted = true;
  window.__stats = { fps: 0, calls: 0, fpsMin: 99, callsMax: 0, result: null };
  Stg.load();
  { const d0 = Save.data.stg; if (d0.pendingClear) { d0.cleared = Math.max(d0.cleared || 0, d0.pendingClear); delete d0.pendingClear; Stg.save(); } }   // エンディングの途中で閉じた時: クリアだけは残す
  if (!Engine.init($('app'))) { window.__showFallback('no-webgl'); return; }
  View.fit(); addEventListener('resize', () => View.fit());
  S.auto = hashFlag('auto'); Auto.rate = S.rate = clamp(hashNum('rate', 0.6), 0, 1);
  if (hashValue('party')) Pl.setParty(hashValue('party').split(','));      // 確かめ用: #party=allen,leaf,jin,lulu
  Scene.init(stage.theme); Fx.init(); Objs.init(); Enemies.init(); Pl.init(); Baria.init(); Pow.init(); Ashi.init(); Boss.init(); Hud.init(); Mura.init();
  In.init($('touch'));
  In.onFirst = () => Sound.init();
  addEventListener('pointerdown', () => Sound.init(), { once: true, capture: true });
  wire(); applySettings();

  const live = () => (S.phase === 'fly' || S.phase === 'mid' || S.phase === 'boss') && !S.modal;
  const press = (id, fn) => $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); Sound.init(); fn(); });
  press('btnForm', () => { if (live()) Hud.setForm(Pl.nextForm()); });
  const osuBaria = () => { if (Pl.oshita()) Hud.osu(true); else { Hud.osu(false); Sfx.play('ng'); } };      // 右下のボタンも X キーも 同じ動き
  press('btnRoll', () => { if (live()) osuBaria(); });
  press('btnUlt', () => { if (live() && !Pl.ult()) Sfx.play('ng'); });
  press('btnPause', () => Game.pause(true));
  const click = (id, fn) => $(id).addEventListener('click', () => { Sound.init(); Sfx.play('btn'); fn(); });
  click('pResume', () => Game.pause(false));
  const again = () => { if (run) Game.startRun(run.kind); else Game.start(0); };
  const go2 = (id, fn) => click(id, () => fade(fn));      // 画面が 切りかわる ボタン(短い暗転)
  click('pRetry', () => { Sound.resume(); fade(again); });      // 音の再開は 押した その時に(iPhone は あとからだと 鳴らないことがある)
  click('pMura', () => { Sound.resume(); fade(() => Game.mura()); });
  click('pBgm', () => { const s = Save.data.settings; s.bgm = !s.bgm; applySettings(); saveSave(); refreshPause(); });
  click('pSfx', () => { const s = Save.data.settings; s.sfx = !s.sfx; applySettings(); saveSave(); refreshPause(); });
  click('pSens', () => { const d = Save.data.stg; d.sens = (d.sens + 1) % 3; applySettings(); saveSave(); refreshPause(); });
  // はじめての人は すぐ1面へ。2回目からは つづきの面へ(むらへは 下のボタン)
  const go = () => Game.start(0, false, Save.data.stg.plays > 0 ? Stg.nextNo() : 1);
  go2('tStart', go); go2('tMura', () => Game.mura());
  Mura.onStage = (n) => fade(() => Game.start(0, false, n)); Mura.onMode = (k) => fade(() => Game.startRun(k)); Mura.onTitle = () => fade(() => Game.title()); Mura.onSettings = applySettings;
  go2('rNext', () => { const r = S.result; if (r && r.next) Game.start(0, false, r.next); else Game.mura(); });
  go2('rRetry', again); go2('rMura', () => Game.mura());
  go2('oCont', () => Game.start(S.checkT, true)); go2('oRetry', again); go2('oMura', () => Game.mura());
  $('ending').addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) Ending.tap(); });
  click('endSkip', () => Ending.finish()); click('endSee', () => Ending.start()); click('endNo', () => Ending.finish());
  for (const id of ['rShare', 'oShare']) click(id, () => { Share.send().then((r) => { $(id).textContent = r === 'saved' ? 'えを ほぞんした' : r === 'none' ? 'もういちど おしてね' : 'おくる'; }); });
  In.onKey = (c) => {
    if (S.phase === 'ending') { if (Ending.waiting) { if (c === 'Enter') Ending.start(); } else Ending.tap(); return; }
    if (S.phase === 'title') { if (c === 'Enter' || c === 'Space') fade(go); return; }
    if (S.phase === 'mura') { if (c === 'Escape') Mura.close(); return; }
    if (c === 'Escape' || c === 'KeyP') { Game.pause(S.modal !== 'pause'); return; }
    if (!live()) return;
    if (c === 'KeyC') Hud.setForm(Pl.nextForm());
    else if (c === 'KeyX' || c === 'ShiftLeft') osuBaria();
    else if (c === 'Space') { if (!Pl.ult()) Sfx.play('ng'); }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (live() && !S.auto) Game.pause(true); Sound.suspend(); }
    else if (S.modal !== 'pause') Sound.resume();
  });

  // 代わりの画面が出ていたら消す(読みこみが おそかっただけ の時)
  const fb = $('fallback'); if (fb && window.__fbReason !== 'hash') fb.classList.add('hidden');
  show('loading', false);
  window.__game = { S, Game, Pl, Stage, Engine, Save, Hud, Auto, Boss, Enemies, EB, Objs, Scene, Stg, Mura, Zukan, Share, Pow, POWERS, Ending, In, Fx, Sugata };
  const at = hashValue('at');
  if (hashFlag('ending') && !S.auto) { Game.rest('title'); show('title', false); Game.ending(() => Game.title(), false); }
  else if (S.auto || hashFlag('play') || at) {
    // とちゅうから: boss / mid は 面の表から さがして 3秒前。river は 1面の川。数字は その秒
    const ev = (k) => { const e = stage.events.find((x) => x[k]); return e ? Math.max(0, e.t - 3) : 0; };
    Game.start(at === 'boss' ? ev('boss') : at === 'mid' ? ev('mid') : at === 'river' ? 92 : clamp(parseFloat(at) || 0, 0, stage.length - 5));
  }
  else if (hashFlag('mura')) Game.mura(); else Game.title();
  last = performance.now();
  requestAnimationFrame(frame);
}

try { boot(); } catch (e) { console.error(e); if (!window.__game && window.__showFallback) window.__showFallback('boot-error'); }
