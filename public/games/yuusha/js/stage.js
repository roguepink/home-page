// 1章の流れ: みち① → 門 → みち② → 中ボス → 宝箱 → わかれ道 → できごと → 育つ門 → みち③ → 門 → ボス → けっか
//   章ごとの中身は js/chapters/chNN.js。ここは どの章でも同じ「流れ」と、敵の出し方の部品。
import { CONFIG } from './config.js';
import { G, after } from './state.js';
import { Engine } from './engine.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Sound } from './audio.js';
import { Party } from './party.js';
import { Enemies } from './enemies.js';
import { Pickups } from './pickups.js';
import { Hazards } from './hazards.js';
import { Gates } from './gates.js';
import { Skills, SKILLS } from './skills.js';
import { Bosses } from './bosses/index.js';
import { HERO_DEFS, buildHero, animHero } from './heroes.js';
import { UI } from './ui.js';
import { Save } from './save.js';
import { pick, rnd, ri, clamp, shuffle, wpick, hashValue } from './util.js';

const SEQ = ['road1', 'gate', 'road2', 'mid', 'chest', 'fork', 'event', 'grow', 'road3', 'gate2', 'boss', 'end'];
const PT = CONFIG.PHASE_TIME;
const DUR = { road1: PT.road, gate: PT.gate, road2: PT.road, mid: PT.mid, chest: PT.chest, fork: PT.fork, event: PT.event, grow: PT.grow, road3: PT.road, gate2: PT.gate, boss: PT.boss, end: 1 };
const TOTAL = SEQ.reduce((a, k) => a + DUR[k], 0);

// 1回だけ出す案内(1行)
const HINTS = {
  move: 'ゆびで さゆうに なぞって よけよう',
  yoko: 'てきが よこに ひろい → 「たいれつ」で よこ に',
  tate: 'ころがる てき・ほそい すきま → たて が らく',
  gate: 'もんを くぐると つよくなる。あかい もんは よけよう',
  grow: 'うつと かずが ふえる もん! たて で ねらおう',
  spell: 'MP が たまった。「じゅもん」を つかおう',
  ult: 'ひっさつ まんたん! ボタンを おそう',
  coffin: 'たおれた なかまは ひつぎに。やどや や もんで ふっかつ',
  weak: 'ひかる じゃくてんを ねらえ! ダメージ 2ばい',
  kusabi: 'くさび は せんとうが まもる(ダメージ -30%)',
  // 4〜10章
  grave: 'はかいしが せりあがる! あいだを ぬけよう',
  kinoko: 'キノコンに ちかづくと ほうしが でる',
  lava: 'ようがんの かわ! みぎ か ひだり へ よけよう',
  yoroi: 'ヨロイムシは まえが かたい。よこ に ひろがろう',
  ice: 'こおりの ゆかは すべる。はやめに うごこう',
  madou: 'マドウシは とおくから うつ。さきに たおそう',
  bridge: 'ほそい はし! たて に なって わたろう',
  gust: 'とっぷう! かぜに さからって うごこう',
  swamp: 'どくの ぬま は ふまずに よけよう',
  arrows: 'やの あめ! あかくない れつ へ',
};

// わかれ道の行き先
export const FORKS = {
  kyouteki: { name: 'きょうてき', desc: 'つよい てき → いい たからばこ', icon: ['tri', '#ff5a4a'] },
  yadoya: { name: 'やどや', desc: 'かいふく か さいだいHP アップ', icon: ['plus', '#7affb0'] },
  omise: { name: 'おみせ', desc: 'G で ちからを かう', icon: ['circle', '#ffd24a'] },
  izumi: { name: 'いずみ', desc: 'MP ぜんかいふく。じゅもん つよく', icon: ['drop', '#4a8aff'] },
  hokora: { name: 'なぞの ほこら', desc: 'なにが おこるかは おたのしみ', icon: ['star', '#b06af0'] },
  kunren: { name: 'くんれんじょ', desc: 'ちからを 1つ Lv+1', icon: ['diamond', '#ff9a3a'] },
};

let npc = null;       // 道の途中で待っている仲間

export const Stage = {
  idx: 0, phase: 'road1', pt: 0, st: 0, spawnT: 0, hazT: 0, evDone: null, roadNo: 1, wait: 0, eventKind: null, ended: false,

  start() {
    this.clearNpc(); this.hintT = -9; this.idx = 0; this.ended = false; this.eventKind = null;
    // うらのせかい: 敵の HP・こうげき・数が上がる(速さと色は enemies.js、霧は world.js、MP は main.js)
    if (G.ura) { const U = CONFIG.URA; G.scale.hp *= U.hp; G.scale.dmg *= U.dmg; G.scale.count *= U.count; }
    // どこまでも: 国を1つ こえるたびに ボスも強くなる(ふつうの敵の強さは main.js の endlessNext が G.scale に入れる)
    G.bossMul = G.endless ? 1 + CONFIG.ENDLESS.bossHpPerLoop * G.endlessLoop : 1;
    this.enter(SEQ[0]);
  },
  // 確かめ用: とちゅうの場面へ とぶ(#play&ch=2&at=boss)。name = road1 / gate / road2 / mid / chest / fork / event / grow / road3 / gate2 / boss
  jump(name) { const i = SEQ.indexOf(name); if (i >= 0) { this.idx = i; this.enter(name); } },
  clearNpc() { if (npc) { Engine.scene.remove(npc.model.group); npc = null; } },
  // 進み具合(0〜1)と、線の上の印
  progress() { let a = 0; for (let i = 0; i < this.idx; i++) a += DUR[SEQ[i]]; return clamp((a + Math.min(1, this.pt / DUR[this.phase]) * DUR[this.phase]) / TOTAL, 0, 1); },
  marks() { const out = []; let a = 0; for (const k of SEQ) { if (k === 'gate' || k === 'grow' || k === 'gate2') out.push({ k: 'gate', p: a / TOTAL }); else if (k === 'mid') out.push({ k: 'mid', p: a / TOTAL }); else if (k === 'fork') out.push({ k: 'fork', p: a / TOTAL }); else if (k === 'boss') out.push({ k: 'boss', p: a / TOTAL }); a += DUR[k]; } return out; },
  canLevelUp() { return !this.ended && (!G.boss || (G.boss.state === 'fight')) && this.phase !== 'end'; },

  hint(id) {
    if (Save.data.hints[id] || G.hintSeen[id]) return;
    if (G.time - (this.hintT || -9) < 4.5 && G.time >= (this.hintT || 0)) return;      // 前の案内が まだ出ている(つぎの機会に出す)
    this.hintT = G.time;
    G.hintSeen[id] = true; Save.data.hints[id] = 1; Save._dirty = true;
    UI.toast(HINTS[id], 3600);
  },

  next() { this.idx++; this.enter(SEQ[Math.min(this.idx, SEQ.length - 1)]); },
  enter(p) {
    this.phase = p; this.pt = 0; this.st = 0; this.wait = 0;
    G.tl.push([p, Math.round(G.time), G.hits, Math.round(G.dmgDone)]);      // 確かめ用の記録(いつ・何回うけた・与えたダメージ)
    const ch = G.ch;
    if (p.startsWith('road')) {
      this.roadNo = +p.slice(4); this.spawnT = 1.2; this.evDone = new Set();
      this.hazT = ch.hazards ? rnd(5, 8) : 1e9;
      if (this.roadNo === 1) { UI.banner(ch.no + 'しょう  ' + ch.name, ch.sub || ''); this.hint('move'); }
    } else if (p === 'gate' || p === 'gate2') { Gates.spawnRow(p === 'gate2' ? 'final' : 'normal'); this.hint('gate'); }
    else if (p === 'grow') { Gates.spawnRow('grow'); this.hint('grow'); }
    else if (p === 'mid') { UI.banner('つよい まものだ!', ''); }
    else if (p === 'boss') { /* 少し待ってから出す */ }
    else if (p === 'end') { this.ended = true; if (G.hook.win) G.hook.win(); }
  },

  // ---- 敵の出し方の部品(章のファイルからも使える)
  // type の敵を「いつもの形」で1組出す。form を書くと形を選べる: 'row' 横一列 / 'col' たて一列 / 'vee' / 'blob'
  group(type, form, o = {}) {
    const road = this.phase.startsWith('road') ? this.roadNo - 1 : 1;
    const Z = CONFIG.SPAWN_Z, c = G.scale.count * CONFIG.ROAD_COUNT[road], X = 4.3, S = (x, z, oo) => Enemies.spawn(type, clamp(x, -4.5, 4.5), z, Object.assign({ hpMul: CONFIG.ROAD_HP[road] }, o, oo));
    if (type === 'purun') {
      const f = form || pick(['row', 'row', 'col', 'vee', 'blob']), cx = rnd(-2.5, 2.5);
      if (f === 'row') { const n = Math.round(6 * c + rnd(-0.5, 1.5)); for (let i = 0; i < n; i++) S(-X + 2 * X * (i / (n - 1)), Z + rnd(-0.4, 0.4)); this.hint('yoko'); }
      else if (f === 'col') { const n = Math.round(5 * c); for (let i = 0; i < n; i++) S(cx, Z - i * 1.6); }
      else if (f === 'vee') { const n = c > 1.2 ? 7 : 5, h = (n - 1) / 2; for (let i = 0; i < n; i++) S(cx + (i - h) * 1.2, Z - Math.abs(i - h) * 1.5); }
      else { const n = Math.round(7 * c); for (let i = 0; i < n; i++) S(cx + rnd(-1.8, 1.8), Z - rnd(0, 4.5)); }
    } else if (type === 'basaky') { const n = Math.round(ri(2, 3) * c); for (let i = 0; i < n; i++) S(rnd(-X, X), Z - i * 2.5); }
    else if (type === 'kozuchi') { const n = Math.round(ri(2, 3) * c), x0 = rnd(-X, X - 2 * (n - 1) * 0.9); for (let i = 0; i < n; i++) S(clamp(x0 + i * 2.2, -X, X), Z - rnd(0, 2)); }
    else if (type === 'yurei') { const n = ri(1, 2); for (let i = 0; i < n; i++) S(rnd(-X, X), Z + 10 - i * 4); }
    else if (type === 'hanetori') { S(Math.random() < 0.5 ? -4.5 : 4.5, Z + 6); }
    else if (type === 'iwakoro') { const lanes = shuffle([-3.6, -1.2, 1.2, 3.6]), n = ri(1, 2); for (let i = 0; i < n; i++) S(lanes[i], Z - i * 6); this.hint('tate'); }
    else if (type === 'mimikka') { S(rnd(-3.5, 3.5), Z); }
    else if (type === 'kinokon') { const n = Math.round(ri(2, 3) * c), xs = shuffle([-4, -2.4, -0.8, 0.8, 2.4, 4]); for (let i = 0; i < n; i++) S(xs[i % 6] + rnd(-0.3, 0.3), Z - (i % 3) * 3.2); }      // 動かない。あいだを ぬける
    else if (type === 'yoroimushi') { const n = Math.round(ri(2, 3) * c), x0 = rnd(-3.2, 3.2 - (n - 1) * 1.5); for (let i = 0; i < n; i++) S(x0 + i * 1.5, Z - (i % 2) * 1.4); this.hint('yoroi'); }      // 正面が固い → よこ に広がって横から
    else if (type === 'madoushi') { const n = c > 1.25 ? 2 : ri(1, 2), xs = shuffle([-3.4, -1.2, 1.2, 3.4]); for (let i = 0; i < n; i++) S(xs[i], Z + 4 - i * 3); this.hint('madou'); }
    else S(rnd(-X, X), Z);
  },

  update(dt) {
    if (this.ended) return;
    const ch = G.ch, p = this.phase;
    this.pt += dt;
    if (G.endless) G.endlessDist = Math.floor(G.dist);      // どこまでも: 進んだ距離(m)
    G.scrollMul += ((G.boss && !G.boss.dead ? CONFIG.BOSS_SCROLL : 1) - G.scrollMul) * Math.min(1, dt * 2);
    if (G.mp >= 8 && G.time > 15) this.hint('spell');
    if (G.ult >= CONFIG.ULT_MAX) this.hint('ult');
    if (npc) this.updateNpc(dt);

    if (p.startsWith('road')) {
      const r = this.roadNo, T = G.endless ? CONFIG.ENDLESS.road : CONFIG.ROAD_TIME, t = this.pt;
      if (t < T - 5) {
        // ふつうの敵(章の mix の おもみで選ぶ)
        this.spawnT -= dt;
        if (this.spawnT <= 0) { const dens = (ch.density ? ch.density[r - 1] : 1); this.spawnT = CONFIG.SPAWN_GAP / dens * rnd(0.8, 1.2); this.group(wpick(ch.mix[r - 1])); }
        // 章のしかけ
        if (ch.hazards) { this.hazT -= dt; if (this.hazT <= 0) { const h = pick(ch.hazards.filter((x) => !x.roads || x.roads.includes(r))); if (h) { this.hazT = rnd(h.gap[0], h.gap[1]); for (const it of h.make()) Hazards.add(h.kind, it[0], it[1] || {}); if (h.hint) this.hint(h.hint); } else this.hazT = 1e9; } }
      }
      // 章ごとの出来事(時間で1回ずつ)
      if (ch.events) ch.events.forEach((e, i) => { if (e.road === r && t >= e.t && !this.evDone.has(i)) { this.evDone.add(i); this.doEvent(e); } });
      // 仲間の加入
      if (ch.join && !G.endless && ch.join.road === r && t >= ch.join.t && !this.evDone.has('join')) { this.evDone.add('join'); if (!Party.has(ch.join.hero) && Party.members.length < 6) this.spawnNpc(ch.join.hero); }
      if (t >= T && !npc) this.next();
    } else if (p === 'gate' || p === 'gate2' || p === 'grow') {
      if (!Gates.row) { this.wait += dt; if (this.wait > 0.6) this.next(); }
    } else if (p === 'mid') {
      if (this.st === 0 && this.pt > 1.2) { this.st = 1; G.boss = Bosses.spawn(ch.mid); Sound.bgm(Sound.bgmMissing.midboss ? 'boss' : 'midboss'); if (!Party.has('allen') || Party.members.length > 1) this.hint('kusabi'); }
      // たおした後は G.hook.bossDown → this.bossDown()
    } else if (p === 'chest') {
      if (!G.pickups.some((x) => x.kind === 'chest') || this.pt > 7) { this.wait += dt; if (this.wait > 1.3) this.next(); }
    } else if (p === 'fork') {
      if (this.st === 0 && this.pt > 0.5) { this.st = 1; this.openFork(); }
    } else if (p === 'event') { this.updateEvent(dt); }
    else if (p === 'boss') {
      if (this.st === 0 && (this.pt > 2.5 || (this.pt > 1 && Enemies.count() < 3))) {
        this.st = 1; G.boss = Bosses.spawn(ch.boss);
        UI.banner(G.boss.name, 'ボス'); Sound.bgm(ch.bossBgm || 'boss'); this.hint('weak');
      }
    }
  },

  doEvent(e) {
    if (e.hint) this.hint(e.hint);
    if (e.spawn) this.group(e.spawn[0], e.spawn[1], e.o || {});
    if (e.chest) Pickups.drop('chest', rnd(-3.5, 3.5), CONFIG.SPAWN_Z + 8, 0);
    if (e.say) UI.toast(e.say, 3000);
    if (e.fn) e.fn(this);
  },

  // ---- 仲間の加入(道の途中で待っていて、追いつくと仲間になる)
  spawnNpc(id) {
    const model = buildHero(id); model.group.rotation.y = Math.PI;
    Engine.scene.add(model.group);
    npc = { id, model, x: rnd(-2, 2), z: CONFIG.SPAWN_Z + 6, t: 0 };
    UI.toast('みちの さきに だれか いる!', 2600);
  },
  updateNpc(dt) {
    npc.t += dt; npc.z += G.scroll * dt;
    const g = npc.model.group; g.position.set(npc.x, 0, npc.z);
    animHero(npc.model, 0, 0, 0); npc.model.armR.rotation.x = Math.PI + Math.sin(npc.t * 10) * 0.5;   // 手をふる
    Fx.beam.add(npc.x, 0, npc.z, 1.2, 9, 1, 0, 0, 0, 0.5, 0.45, 0.2); Fx.shadow.add(npc.x, 0.03, npc.z, 1.2, 1, 1.2);
    if (npc.z >= -1.2) {
      const def = HERO_DEFS[npc.id];
      Engine.scene.remove(g);
      const m = Party.add(npc.id, npc.x, npc.z); m.inv = 2;
      if (!Save.data.heroes.includes(npc.id)) { Save.data.heroes.push(npc.id); Save._dirty = true; }
      Skills.recalc();
      Fx.pillar(npc.x, npc.z, '#fff6b0', 1, 2, 12); Fx.flash('#fff6b0', 0.4, 500); Fx.ringOut(npc.x, npc.z, 0.5, 5, 0.5, '#fff6b0');
      Engine.slow(0.35, 0.6); Sfx.play('join');
      UI.banner(def.name + 'が なかまに なった!', def.role);
      npc = null;
    }
  },

  // ---- 中ボス・ボスをたおした
  bossDown(b) {
    G.boss = null;
    if (b.mid) { Pickups.drop('chest', b.x, clamp(b.z, -12, -5), 1); Sound.bgm(G.ch.bgm || 'field'); this.next(); }
    else {
      // たおした: 宝と G が ふき出す → けっか
      for (let i = 0; i < 16; i++) Pickups.drop('gold', b.x + rnd(-2, 2), b.z + rnd(-2, 2), 3);
      if (G.endless) {      // どこまでも: 終わらない。少し元気になって 次の国へ(main.js の endlessNext が 景色と強さを入れかえる)
        Party.healAll(0.3); Sfx.play('heal'); this.phase = 'end'; this.idx = SEQ.length - 1; this.pt = 0;
        after(1.8, () => { if (G.endless && G.mode === 'play' && Party.alive().length) { this.ended = true; if (G.hook.win) G.hook.win(); } });
        return;
      }
      Sound.bgm('clear', false); Sfx.play('clear');
      this.phase = 'end'; this.idx = SEQ.length - 1; this.pt = 0;
      after(2.8, () => { this.ended = true; if (G.hook.win) G.hook.win(); });
    }
  },

  // ---- 宝箱(value: 0 = 道の小さい箱 / 1 = 中ボス / 2 = きょうてき・ミミッカ の良い箱)
  openChest(value, x, z) {
    Sfx.play('chest'); Fx.pillar(x, z, '#ffe06a', 0.9, 2.2, 13); Fx.burst(x, 1, z, '#ffe06a', 16, 5, 0.6, 0.7); Engine.shake(0.3);
    if (value === 0) { const g = ri(12, 26); G.gold += g; UI.toast('たからばこ: ' + g + 'G', 2000); return; }
    let n = value === 2 ? (Math.random() < 0.4 ? 3 : 2) : (Math.random() < 0.15 ? 3 : Math.random() < 0.45 ? 2 : 1);
    if (G.buffs.curse) n = Math.min(3, n + 1);
    const got = []; for (let i = 0; i < n; i++) got.push(Skills.grantRandom(value === 2));
    if (n === 3) { Fx.flash('#ffe06a', 0.5, 500); UI.toast('おおあたり! ' + got.join('・'), 3600); Sfx.play('fusion'); }
    else UI.toast('たからばこ: ' + got.join('・'), 3000);
    G.gold += 10 * n;
  },

  // ---- わかれ道
  openFork() {
    const keys = shuffle(Object.keys(FORKS).filter((k) => !(G.ch.noFork || []).includes(k))).slice(0, 3);
    const want = hashValue('fork'); if (want && FORKS[want] && !keys.includes(want)) keys[0] = want;      // 確かめ用: &fork=omise
    UI.cards({
      kind: 'fork', title: 'わかれみち', sub: 'どこへ いく?',
      cards: keys.map((k) => Object.assign({ id: k, lvText: '' }, FORKS[k])),
      cb: (i) => { this.eventKind = keys[i]; Sfx.play('card'); this.next(); },
    });
  },
  updateEvent(dt) {
    const k = this.eventKind;
    if (this.st === 0) {
      this.st = 1;
      if (k === 'kyouteki') {
        UI.banner('きょうてき!', 'たおすと いい たからばこ');
        const strong = G.ch.elite || 'kozuchi';
        Enemies.spawn(strong, 0, CONFIG.SPAWN_Z + 14, { elite: true, drop: 'chest', set: { goodChest: true } });
        for (let i = 0; i < 5; i++) Enemies.spawn('purun', -4 + i * 2, CONFIG.SPAWN_Z + 10);
        this.st = 2;
      } else if (k === 'yadoya') {
        const dead = Party.members.some((m) => !m.alive);
        UI.cards({ kind: 'choice', title: 'やどや', sub: 'ゆっくり やすもう', cards: [
          { name: 'みんな かいふく', desc: dead ? 'HP ぜんかいふく+たおれた なかまも ふっかつ' : 'HP ぜんかいふく', icon: ['plus', '#7affb0'], lvText: '' },
          { name: 'ごちそうを たべる', desc: 'さいだいHP +15%(この しょうの あいだ)', icon: ['circle', '#ff7a9a'], lvText: '' },
        ], cb: (i) => { if (i === 0) { Party.reviveAll(1); Party.healAll(1); Sfx.play('heal'); } else { Party.hpBonus *= 1.15; Party.refreshMaxHp(); Party.healAll(0.15); Sfx.play('herb'); } this.st = 3; } });
      } else if (k === 'omise') {
        const ids = shuffle(Object.keys(SKILLS).filter((id) => Skills.canGain(id))).slice(0, 3), cheap = Party.has('jin') ? 0 : -1;
        const cards = ids.map((id, i) => { const c = Skills.card(id), price = Math.round((18 + 9 * Skills.lv(id)) * (i === cheap ? 0.6 : 1)); return Object.assign(c, { price, disabled: G.gold < price }); });
        cards.push({ name: 'なにも かわない', desc: '', icon: ['ring', '#8890b0'], lvText: '' });
        UI.cards({ kind: 'choice', title: 'おみせ', sub: 'もっている G: ' + G.gold, cards, cb: (i) => { const c = cards[i]; if (c.price) { G.gold -= c.price; Skills.take(c.id); } this.st = 3; } });
      } else if (k === 'izumi') {
        G.mp = G.mpMax; G.buffs.spellPow = 1.3; Sfx.play('heal'); Fx.flash('#4a8aff', 0.35, 500);
        UI.banner('ふしぎな いずみ', 'MP ぜんかいふく・じゅもん +30%'); for (const m of Party.alive()) Fx.rise(m.x, m.z, '#7ab0ff', 10);
        this.st = 3;
      } else if (k === 'hokora') {
        const r = Math.random();
        if (r < 0.2) { const n = Skills.grantRandom(true); UI.banner('ほこらの めぐみ', n); Sfx.play('chest'); }
        else if (r < 0.36) { G.gold += 45; UI.banner('ほこらの めぐみ', '45G を みつけた'); Sfx.play('gold'); }
        else if (r < 0.52) { Party.reviveAll(0.6); Party.healAll(1); UI.banner('ほこらの めぐみ', 'みんな げんきに なった'); Sfx.play('heal'); }
        else if (r < 0.62) { Skills.weaponUp(); UI.banner('ほこらの めぐみ', 'ぶきが つよくなった'); }
        else if (r < 0.7) { G.mp = G.mpMax; G.ult = CONFIG.ULT_MAX; UI.banner('ほこらの めぐみ', 'MP と ひっさつが まんたん'); Sfx.play('heal'); }
        else if (r < 0.86) { UI.banner('まものの むれだ!', 'たおせば たからばこ'); for (let i = 0; i < 9; i++) Enemies.spawn(i % 3 === 0 ? (G.ch.elite || 'kozuchi') : 'purun', -4 + i, CONFIG.SPAWN_Z + 10 - (i % 3) * 3, i === 4 ? { drop: 'chest', set: { goodChest: true } } : {}); Sfx.play('warn'); this.st = 2; return; }
        else { for (const m of Party.alive()) m.hp = Math.max(1, Math.round(m.hp * 0.6)); G.gateMods.atk += 0.25; Skills.recalc(); UI.banner('あやしい ちから', 'HP が へった… でも こうげき +25%'); Sfx.play('gatebad'); }
        Fx.flash('#b06af0', 0.3, 500); this.st = 3;
      } else if (k === 'kunren') {
        let ids = shuffle(Object.keys(G.skills).filter((id) => Skills.canGain(id))).slice(0, 3);
        if (!ids.length) ids = shuffle(Object.keys(SKILLS).filter((id) => Skills.canGain(id))).slice(0, 3);
        const cards = ids.map((id) => Skills.card(id));
        UI.cards({ kind: 'choice', title: 'くんれんじょ', sub: 'どの ちからを のばす?', cards, cb: (i) => { Skills.take(cards[i].id); this.st = 3; } });
      } else this.st = 3;
    } else if (this.st === 2) {
      // たたかい: みんな たおす か 通りすぎるまで
      if (this.pt > 3 && (Enemies.count() === 0 || this.pt > 16) && !G.pickups.some((x) => x.kind === 'chest')) this.st = 3;
    } else if (this.st === 3) { this.wait += dt; if (this.wait > 1.2) this.next(); }
  },
};
