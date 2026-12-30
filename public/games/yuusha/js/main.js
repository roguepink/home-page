// ゆうしゃの たいれつ 3D — 入口。画面の切りかえ・1コマの流れ(update → draw)・勝ち負け・セーブ
//   アドレスの # : #mura(すぐ むら) #mura=kajiya(窓も開く) &ura(うら) &endless(どこまでも) #play&ch=2(すぐ2章) &auto(自動で遊ぶ) &rate=0.6(上手さ) &speed=3(早回し) &diff=0〜2 &party=4(4人そろえる) &unlock(全部の章) &allspells &at=boss(とちゅうから) &lv=6(レベルアップ6回ぶん)
import { CONFIG, scaleFor } from './config.js';
import { G, resetRun } from './state.js';
import { Engine } from './engine.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { Sfx } from './sfx.js';
import { Save } from './save.js';
import { Fx } from './fx.js';
import { World } from './world.js';
import { Party } from './party.js';
import { Enemies } from './enemies.js';
import { Shots, EBullets, Zones } from './bullets.js';
import { Pickups } from './pickups.js';
import { Hazards } from './hazards.js';
import { Gates } from './gates.js';
import { Skills } from './skills.js';
import { Ult } from './ultimate.js';
import { Stage } from './stage.js';
import { UI } from './ui.js';
import { Mura } from './mura.js';
import { MuraScene } from './murascene.js';
import { Zukan } from './zukan.js';
import { Share } from './share.js';
import { Auto } from './auto.js';
import { CHAPTERS } from './chapters/index.js';
import { HERO_DEFS, HERO_ORDER } from './heroes.js';
import { hashFlag, hashNum, hashValue, clamp } from './util.js';

const speed = clamp(Math.round(hashNum('speed', 1)), 1, 8);
let paused = false, endT = -1, endKind = null, last = 0, booted = false, histArmed = false;
let startCh = 1, zukanAt = null;      // この ぼうけんを始めた章(もういちど 用)・始めた時の ずかん(新しく見つけた物を出す用)

const Game = {
  // 章 n を始める。opt = { ura: うらのせかい, endless: どこまでも }(敵の強さなどの中身は 章・敵の係のファイルが G.ura・G.endless を見て決める)
  start(n, opt = {}) {
    const ch = CHAPTERS[n]; if (!ch) return;
    clearField(); resetRun();
    G.ura = !!opt.ura && !opt.endless; G.endless = !!opt.endless; G.endlessDist = 0; G.endlessLoop = 0;
    startCh = n; zukanAt = Zukan.snapshot();
    G.chNo = n; G.ch = ch; G.diff = clamp(Math.round(hashNum('diff', Save.data.diff)), 0, 2);
    G.scale = scaleFor(n, G.diff);
    // 2回つづけて負けた章は、少しだけ やさしく(せってい の「たすけ」が あり の時)
    const streak = Save.data.settings.help && !G.endless ? (Save.data.loseStreak[lsKey(n)] || 0) : 0;
    if (streak >= 2) { const k = Math.pow(0.9, Math.min(3, streak - 1)); G.scale.hp *= k; G.scale.dmg *= k; }
    G.mode = 'play'; paused = false; endT = -1; endKind = null;
    G.mods = null;
    const np = hashNum('party', 0);
    // 隊: へんせい で決めた人(アレンが先頭)。決めていなければ その章までに出会う仲間
    const own = Array.isArray(Save.data.party) ? ['allen'].concat(Save.data.party.filter((id, i, a) => id !== 'allen' && HERO_DEFS[id] && Save.data.heroes.includes(id) && a.indexOf(id) === i)).slice(0, 6) : null;
    const ids = np > 0 ? HERO_ORDER.slice(0, clamp(np, 1, 6)) : (own || HERO_ORDER.filter((id) => HERO_DEFS[id].joinCh < n).slice(0, 6));
    Party.setup(ids.length ? ids : ['allen']);
    Skills.reset();
    const f = Save.data.forge;
    G.mpMax = CONFIG.MP_MAX + f.mp * 3 + (G.ura && CONFIG.URA ? CONFIG.URA.mp || 0 : 0); G.rerolls = CONFIG.REROLLS + f.reroll;
    G.weapon = Save.data.weapon || 'ken'; G.weaponStar = clamp(1 + (f.weapon || 0), 1, CONFIG.WEAPON_STAR_MAX - 1);     // かじや の「さいしょの ぶき」
    const a = Party.get('allen'); if (a) for (const w in a.model.weapons) a.model.weapons[w].visible = w === G.weapon;
    World.setTheme(ch.theme);
    Stage.start(); Auto.reset();
    if (hashValue('at')) Stage.jump(hashValue('at'));          // 確かめ用: #play&ch=2&at=boss&lv=6
    G.pendingLevels = clamp(Math.round(hashNum('lv', 0)), 0, 30);
    UI.screen('play'); UI.startStage(Stage.marks());
    if (streak >= 2) UI.toast('まものが すこし よわく なった', 3000);
    Sound.bgm(ch.bgm || 'field');
    Save.data.stats.plays++; Save.save();
    armHistory();
  },
  // どこまでも: 1つの国を こえたら 次の国へ(章の係の流れが 自分で続けない時の そなえ。隊と力は そのまま)
  endlessNext() {
    const list = Object.keys(CHAPTERS).map(Number).filter((k) => CHAPTERS[k]).sort((x, y) => x - y);
    const n = list[(list.indexOf(G.chNo) + 1) % list.length] || 1;
    G.endlessLoop++; endKind = null; endT = -1;
    G.chNo = n; G.ch = CHAPTERS[n];
    const E = CONFIG.ENDLESS || {}, L = G.endlessLoop;
    G.scale = scaleFor(1, G.diff); G.scale.hp *= Math.pow(1.6, L); G.scale.dmg *= Math.pow(1.3, L); G.scale.count *= 1 + (E.countPerLoop || 0.04) * Math.min(L, 8);     // こちらも育つので、国を こえるごとに ぐんと強く(いつかは たおれる)
    World.setTheme(G.ch.theme); Stage.start(); UI.startStage(Stage.marks());
    Sound.bgm(G.ch.bgm || 'field');
    UI.banner('つぎの くにへ', Math.round(G.endlessDist) + 'm');
  },

  title() {
    G.mode = 'title'; paused = false;
    clearField();
    idleParty();
    G.ch = CHAPTERS[1]; G.chNo = 1; World.setTheme(CHAPTERS[1].theme);
    UI.screen('title'); Sound.bgm('title');
  },
  mura() {
    G.mode = 'mura'; paused = false;
    clearField(); idleParty();
    Mura.close(); Mura.render(); UI.screen('mura'); Sound.bgm('mura');
    armHistory();
  },

  pause(on) {
    if (G.mode !== 'play' || endKind) return;
    paused = on; UI.pause(on);
    if (on) { G.spellOpen = false; UI.toggleSpell(false); Sound.suspend(); } else { Sound.resume(); last = performance.now(); }
  },

  // 全滅した(少し ゆっくり見せてから 負けの画面)
  lose() { if (endKind) return; endKind = 'lose'; endT = 1.4; Engine.slow(0.3, 1.4); Sound.bgm(null); Sfx.play('over'); },
  win() { if (endKind) return; if (G.endless) { Game.endlessNext(); return; } endKind = 'win'; endT = 0.2; },

  finish() {
    const n = G.chNo, d = Save.data, win = endKind === 'win';
    const gold = G.gold;            // 負けても 拾った G は ぜんぶ持ち帰る
    d.gold += gold; d.stats.kills += G.kills; d.stats.maxCombo = Math.max(d.stats.maxCombo, G.maxCombo);
    const dist = Math.round(G.endlessDist || (G.endless ? G.dist : 0));
    const res = { result: win ? 'win' : 'lose', ch: n, diff: G.diff, ura: G.ura, endless: G.endless, dist, loop: G.endlessLoop, time: +G.time.toFixed(1), progress: +Stage.progress().toFixed(3), phase: Stage.phase, level: G.level, kills: G.kills, deaths: G.deaths, maxCombo: G.maxCombo, gold: G.gold,
      tl: G.tl.map((x) => x.join(':')).join(' '), hits: G.hits, hp: +Party.hpRate().toFixed(2), spells: G.spellsUsed, gates: G.gatesPassed, party: Party.members.length, alive: Party.alive().length, skills: Object.assign({}, G.skills), fusions: Object.keys(G.fusions), fps: Engine.fps, calls: Engine.calls };
    G.result = res;
    for (const m of Party.members) if (!d.heroes.includes(m.id)) d.heroes.push(m.id);
    Save.flush();
    const finds = zukanAt ? Zukan.newSince(zukanAt) : [];
    if (win) {
      const news = [], first = !G.ura && d.cleared < n;
      if (G.ura) d.uraCleared = Math.max(d.uraCleared, n); else d.cleared = Math.max(d.cleared, n);
      d.loseStreak[lsKey(n)] = 0; d.stats.clears = (d.stats.clears || 0) + 1;
      const book = G.ura ? d.uraMedals : d.medals, md = book[n] || (book[n] = {});
      const got = { clear: true, nodown: G.deaths === 0, hard: G.diff === 2 }, newMedals = {};
      for (const k in got) if (got[k] && !md[k]) { md[k] = true; newMedals[k] = true; }
      // 5〜8章をクリアすると、新しい仲間が むら に来る(へんせい で選べる)
      if (!G.ura) for (const id of HERO_ORDER) { const h = HERO_DEFS[id]; if (h && h.joinCh === n && n >= 5 && !d.heroes.includes(id)) { d.heroes.push(id); news.push(h.name + '(' + h.role + ')が むらに きた! むらで なかまに できるよ'); } }
      if (first && n >= 10 && !d.news.ura) { d.news.ura = 1; news.push('まおうを たおした! おめでとう!'); news.push('「うらのせかい」と「どこまでも」が ひらいた'); }
      G.mode = 'result';
      UI.result({ ch: n, name: G.ch.name, ura: G.ura, time: G.time, kills: G.kills, maxCombo: G.maxCombo, gold, level: G.level, medals: { clear: !!md.clear, nodown: !!md.nodown, hard: !!md.hard }, newMedals, hasNext: !!CHAPTERS[n + 1], news, finds,
        note: CHAPTERS[n + 1] || n >= 10 ? '' : 'つづきの しょうは じゅんびちゅう。おたのしみに!' });
    } else if (G.endless) {
      const isBest = dist > d.endlessBest; if (isBest) d.endlessBest = dist;
      G.mode = 'over';
      const o = { endless: true, dist, best: d.endlessBest, isBest, kills: G.kills, maxCombo: G.maxCombo, level: G.level, loop: G.endlessLoop, gold, finds, tip: G.endlessLoop > 0 ? G.endlessLoop + 'つの くにを こえた' : '',
        party: Party.members.map((m) => ({ name: m.def.name, color: m.def.chip, alive: m.alive })) };
      UI.over(o); Share.prepare(o);
    } else {
      d.loseStreak[lsKey(n)] = (d.loseStreak[lsKey(n)] || 0) + 1;
      G.mode = 'over';
      const tips = ['あかい よこくは すぐ よけよう', 'たいれつを かえると らくに なる ことが ある', 'じゅもんは ためずに どんどん つかおう', 'あおい もんで つよく なろう', 'いのちのみ や まもりのたて も たよりに なる', 'むらの かじや で すこし つよく なれる'];
      UI.over({ ch: n, name: G.ch.name, ura: G.ura, progress: Stage.progress(), kills: G.kills, gold, finds, tip: d.settings.help && d.loseStreak[lsKey(n)] >= 2 ? 'つぎは まものが すこし よわく なるよ' : tips[Math.floor(Math.random() * tips.length)] });
    }
    Save.save();
    console.log('RESULT ' + JSON.stringify(res));
  },

  // 1コマぶん 世界を進める
  update(dtReal) {
    if (G.auto) Auto.ui(dtReal);
    if (paused || G.modal) { Input.take(dtReal); return; }
    let dt = Engine.step(dtReal);
    if (G.spellOpen) dt *= CONFIG.SPELL_SLOW;
    G.time += dt;
    G.scroll = CONFIG.SPEED * G.scrollMul; G.dist += G.scroll * dt;
    if (G.endless) G.endlessDist = Math.max(G.endlessDist || 0, Math.floor(G.dist));
    let move = Input.take(dtReal);
    if (G.auto && !endKind) { move = Auto.move(dt); Auto.act(dt); }
    if (endKind === 'lose') move = 0;
    Party.update(dt, move);
    if (!endKind) Stage.update(dt);
    Enemies.update(dt); Shots.update(dt); EBullets.update(dt); Zones.update(dt); Hazards.update(dt); Pickups.update(dt); Gates.update(dt); Skills.update(dt);
    const fxs = G.effects; for (let i = fxs.length - 1; i >= 0; i--) if (fxs[i](dt) === false) fxs.splice(i, 1);
    Fx.update(dt, G.scroll); World.update(dt, G.scroll, Party.x);
    if (G.freezeT > 0) G.freezeT -= dt;
    Ult.update(dtReal);
    // レベルアップの3択(たまっていたら 1つずつ)
    if (G.pendingLevels > 0 && !G.modal && !endKind && Stage.canLevelUp() && !Ult.active()) Game.levelUp();
    if (endT >= 0) { endT -= dtReal; if (endT < 0) Game.finish(); }
  },
  levelUp() {
    G.pendingLevels--; G.levelUps++;
    Sfx.play('levelup');
    for (const m of Party.alive()) Fx.rise(m.x, m.z, '#fff6a0', 8);
    const sub = 'Lv ' + (G.level - G.pendingLevels) + '  ちからを 1つ えらぼう';
    const open = () => {
      const cards = Skills.offer(3);
      UI.cards({
        kind: 'levelup', title: 'レベルアップ!', sub, cards, reroll: G.rerolls,
        onReroll: () => { G.rerolls--; open(); },
        cb: (i) => {
          Skills.take(cards[i].id);
          const l = Party.leader(); if (l) Fx.ringOut(l.x, l.z, 0.4, 3, 0.4, '#fff6a0');
          Party.formInv = Math.max(Party.formInv, 0.6);      // えらんだ直後は 少しだけ無敵(札で手が止まるので)
        },
      });
    };
    open();
  },

  // 描く(止まっていても描く)
  draw(dtReal) {
    World.draw(G.dist);
    Party.draw();
    Enemies.draw(); Pickups.draw(); Skills.draw(); Enemies.end();
    Shots.draw(); EBullets.draw(); Zones.draw(); Hazards.draw(); Gates.draw();
    Fx.draw(); Fx.end();
    Engine.updateCamera(dtReal, Party.x, Party.vx);
    Engine.render(dtReal);
    UI.update(dtReal, G.mode === 'play' ? Stage.progress() : 0);
  },
};

function clearField() {
  for (const e of G.enemies) if (e.big && e.dispose) e.dispose(e);
  G.enemies.length = 0; G.shots.length = 0; G.ebullets.length = 0; G.pickups.length = 0; G.zones.length = 0; G.hazards.length = 0; G.effects.length = 0; G.boss = null;
  G.scrollMul = 1; G.scroll = CONFIG.SPEED; G.freezeT = 0; G.buffs = { atkT: 0, barrier: 0, barrierT: 0, spellPow: 1, curse: false };
  Gates.clear(); Fx.clear(); Stage.clearNpc();
  Engine.cine = null; Engine.slowT = 0; Engine.hitStopT = 0;
}

// 負けた回数を数える鍵(うら は 別に数える)
function lsKey(n) { return G.ura ? 'u' + n : n; }

// タイトル・むら の間の隊(見えない。あそぶ時に作りなおす)
function idleParty() { G.mods = null; G.gateMods = { atk: 0, rate: 0, multi: 0 }; G.skills = {}; G.fusions = {}; Party.setup(['allen']); Skills.reset(); }

// スマホの「戻る」で ゲームが閉じないように(あそんでいる間は 中断メニューを出す)
function armHistory() { if (G.auto || histArmed) return; try { history.pushState({ yt3d: 1 }, ''); histArmed = true; } catch (e) { /* */ } }
addEventListener('popstate', () => {
  histArmed = false;
  if (G.mode === 'play' && !endKind) { if (!paused) Game.pause(true); armHistory(); }
  else if (G.mode === 'result' || G.mode === 'over') { Game.mura(); }
  else if (G.mode === 'mura') { if (Mura.close()) armHistory(); else Game.title(); }
});

function frame(now) {
  requestAnimationFrame(frame);
  const dtReal = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
  Fx.begin(); Enemies.begin();
  if (G.mode === 'play') { for (let i = 0; i < speed && G.mode === 'play'; i++) Game.update(dtReal); Game.draw(dtReal); }
  else if (G.mode === 'title') { Input.take(dtReal); Engine.tick(dtReal); UI.update(dtReal, 0); }       // タイトルは絵だけ(3D は描かない = 電池を使わない)
  else if (G.mode === 'mura') { Input.take(dtReal); MuraScene.draw(dtReal); UI.update(dtReal, 0); }       // むら: たき火を かこむ隊
  else {
    // けっか・負け: 景色だけ流す
    Input.take(dtReal);
    const dt = dtReal; G.time += dt; G.scroll = G.mode === 'over' ? 0 : CONFIG.SPEED * 0.6; G.dist += G.scroll * dt;
    if (G.mods) Party.update(dt, Math.sin(G.time * 0.5) * 0.02);
    const fxs = G.effects; for (let i = fxs.length - 1; i >= 0; i--) if (fxs[i](dt) === false) fxs.splice(i, 1);
    Pickups.update(dt); Fx.update(dt, G.scroll); World.update(dt, G.scroll, Party.x);
    Game.draw(dtReal);
  }
  const st = window.__stats;
  st.fps = Engine.fps; st.calls = Engine.calls; st.tris = Engine.tris; st.mode = G.mode; st.ch = G.chNo; st.t = +G.time.toFixed(1);
  st.enemies = G.enemies.length; st.progress = G.mode === 'play' ? +Stage.progress().toFixed(3) : 0; st.phase = Stage.phase; st.level = G.level; st.result = G.result;
  st.party = Party.members.length; st.alive = Party.alive().length; st.hp = +Party.hpRate().toFixed(2); st.form = Party.form; st.modal = G.modal; st.mp = Math.floor(G.mp); st.ult = Math.floor(G.ult); st.gold = G.gold; st.combo = G.combo; st.boss = G.boss ? +(G.boss.hp / G.boss.maxHp).toFixed(2) : null;
  st.fpsMin = Math.min(st.fpsMin, G.time > 3 ? Engine.fps : 99); st.callsMax = Math.max(st.callsMax, Engine.calls);
}

function boot() {
  if (booted) return; booted = true;
  window.__stats = { fps: 0, calls: 0, fpsMin: 99, callsMax: 0, result: null };
  Save.load();
  if (!Engine.init(document.getElementById('app'))) { window.__showFallback('no-webgl'); return; }
  applySettings();
  Fx.init(); World.init(); Enemies.init(); Shots.init(); Pickups.init(); Gates.init(); UI.init(); Mura.init();
  Input.init(document.getElementById('touch'));
  Input.onFirst = () => Sound.init();
  Input.onKey = (c) => {
    if (UI.key(c)) return;
    if (G.mode !== 'play') { if ((c === 'Enter' || c === 'Space') && G.mode === 'title') UI.on.start(); else if (c === 'Escape' && G.mode === 'mura') Mura.close(); return; }
    if (c === 'Escape' || c === 'KeyP') Game.pause(!paused);
    else if (paused || G.modal) return;
    else if (c === 'KeyC') Party.nextForm();
    else if (c === 'KeyX') UI.toggleSpell();
    else if (c === 'Space') { if (!Ult.fire()) Sfx.play('ng'); }
    else if (c === 'Digit1') Party.setForm('tate'); else if (c === 'Digit2') Party.setForm('yoko'); else if (c === 'Digit3') Party.setForm('kusabi');
  };
  // ボタンを押した時も 音の用意(スマホは 最初の タッチで 音が出せるようになる)
  addEventListener('pointerdown', () => Sound.init(), { once: true, capture: true });
  G.hook.lose = () => Game.lose(); G.hook.win = () => Game.win();
  G.hook.bossDown = (b) => { if (b && b.type) Save.see('enemy', b.type); Stage.bossDown(b); };
  G.hook.openChest = (v, x, z) => Stage.openChest(v, x, z);
  G.hook.onDown = (m) => { Stage.hint('coffin'); };
  G.hook.gatePassed = () => {};
  G.hook.spellCast = (d) => UI.banner(d.name, '');
  G.hook.ultCast = (name) => UI.banner(name, 'ひっさつ!');
  UI.on = {
    start: () => { Sound.init(); Sfx.play('btn'); if (Save.data.cleared === 0 && !Save.data.stats.plays) Game.start(1); else Game.mura(); },
    chapter: (n) => Game.start(n),
    resume: () => Game.pause(false),
    retry: () => { Sound.resume(); Sfx.play('btn'); Game.start(G.endless ? startCh : G.chNo, { ura: G.ura, endless: G.endless }); },
    mura: () => { Sound.resume(); Sfx.play('btn'); Game.mura(); },
    next: () => { Sfx.play('btn'); if (CHAPTERS[G.chNo + 1]) Game.start(G.chNo + 1, { ura: G.ura }); else Game.mura(); },
    pauseOpen: () => Game.pause(true),
    settings: applySettings,
    share: () => { const b = document.getElementById('oShare'); Share.send().then((r) => { if (r === 'saved') { b.textContent = 'がぞうを ほぞんした'; setTimeout(() => { b.textContent = 'けっかを おくる'; }, 2500); } }); },
  };
  Mura.onChapter = (n, opt) => Game.start(n, opt);
  Mura.onTitle = () => Game.title();
  Mura.onSettings = () => { applySettings(); UI.settings(); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (G.mode === 'play' && !G.auto && !paused) Game.pause(true); Sound.suspend(); Save.flush(); }
    else if (!paused) Sound.resume();
  });
  G.auto = hashFlag('auto'); Auto.rate = G.autoRate = clamp(hashNum('rate', 0.6), 0, 1);
  // 代わりの画面が出ていたら消す(読みこみが おそかっただけ の時)
  const fb = document.getElementById('fallback'); if (fb && window.__fbReason !== 'hash') fb.classList.add('hidden');
  window.__game = { G, Game, Party, Stage, Engine, Save, UI, Auto, Mura, Share };
  if (hashFlag('play')) { const n = clamp(Math.round(hashNum('ch', 1)), 1, 10); Game.start(CHAPTERS[n] ? n : 1, { ura: hashFlag('ura'), endless: hashFlag('endless') }); }
  else if (hashFlag('mura')) { Game.mura(); if (hashValue('mura')) Mura.open(hashValue('mura')); }
  else Game.title();
  last = performance.now();
  requestAnimationFrame(frame);
}

// せってい を 3D と 字の大きさに うつす
function applySettings() { const s = Save.data.settings; Engine.shakeOn = s.shake; Engine.setOptions(s.quality, s.big ? 1.14 : 1); }

try { if (!window.__fbReason || window.__fbReason === 'timeout') boot(); } catch (e) { console.error(e); if (window.__showFallback) window.__showFallback('boot-error'); }
