// レベルアップの3択(力)と 合体わざ。力は章ごとにリセット。
//   力を足すときは SKILLS に1行、ききめは recalc()(数字の力)か update()(動く物)に書く。
import { CONFIG } from './config.js';
import { G } from './state.js';
import { Engine } from './engine.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Party } from './party.js';
import { Enemies } from './enemies.js';
import { Shots } from './bullets.js';
import { Save } from './save.js';
import { pick, shuffle, rnd, wpick } from './util.js';

// icon = [形, 色]。形: circle / diamond / tri / star / plus / ring / drop / square
export const SKILLS = {
  tsuyoi: { name: 'つよいちから', max: 5, icon: ['tri', '#ff6a4a'], desc: 'みんなの こうげき +15%' },
  hayate: { name: 'はやて', max: 5, icon: ['tri', '#4ad0ff'], desc: 'こうげきが はやくなる +12%' },
  bunshin: { name: 'ぶんしん', max: 3, icon: ['plus', '#ffd24a'], desc: 'アレンの たまが 1つ ふえる' },
  tsuranuki: { name: 'つらぬき', max: 3, icon: ['diamond', '#c0e0ff'], desc: 'こうげきが てきを つらぬく +1' },
  kaishin: { name: 'かいしん', max: 5, icon: ['star', '#ffe04a'], desc: 'かいしんの いちげきが でやすい +8%' },
  bakuretsu: { name: 'ばくれつ', max: 3, icon: ['circle', '#ff9a3a'], desc: 'たおした てきが ばくはつする' },
  honoo: { name: 'ほのおのつるぎ', max: 3, icon: ['drop', '#ff5a2a'], desc: 'もやして つづけて ダメージ' },
  koori: { name: 'こおりのや', max: 3, icon: ['diamond', '#7ad8ff'], desc: 'あたると おそくなる。たまに こおる' },
  ikazuchi: { name: 'いかずち', max: 3, icon: ['star', '#fff06a'], desc: 'ちかくの てきへ いなずまが とぶ' },
  hikari: { name: 'ひかりのわ', max: 3, icon: ['ring', '#fff6b0'], desc: 'まわりを ひかりの たまが まわる' },
  tate: { name: 'まもりのたて', max: 3, icon: ['square', '#7ab0ff'], desc: 'ときどき 1ぱつ ふせぐ' },
  inochi: { name: 'いのちのみ', max: 3, icon: ['circle', '#ff7a9a'], desc: 'さいだいHP +15% と かいふく' },
  iyashi: { name: 'いやしのかぜ', max: 3, icon: ['plus', '#7affb0'], desc: 'すこしずつ HP が もどる' },
  subayasa: { name: 'すばやさ', max: 3, icon: ['tri', '#b0ff7a'], desc: 'さゆうに はやく うごける' },
  jishaku: { name: 'じしゃく', max: 3, icon: ['ring', '#ff7ab0'], desc: 'ひかりと たからを ひきよせる' },
  izumi: { name: 'まほうのいずみ', max: 3, icon: ['drop', '#4a8aff'], desc: 'MP が たまりやすい' },
  toushi: { name: 'とうし', max: 3, icon: ['star', '#ff8a4a'], desc: 'ひっさつが たまりやすい' },
  otakara: { name: 'おたから', max: 3, icon: ['circle', '#ffd24a'], desc: 'G が ふえる +35%' },
  purun: { name: 'ともだちプルン', max: 3, icon: ['circle', '#7affc0'], desc: 'ちいさな プルンが たいあたり' },
  kotori: { name: 'ことりの うた', max: 3, icon: ['tri', '#ffe06a'], desc: 'ことりが てきの たまを けす' },
  garudo: { name: 'かいてんぎり', max: 3, icon: ['ring', '#c0c8d8'], desc: 'ガルドの かいてんぎりが つよく はやく', need: 'garudo' },
  mina: { name: 'まほうのたま', max: 3, icon: ['circle', '#b06af0'], desc: 'ミーナの たまが 1つ ふえる', need: 'mina' },
  clif: { name: 'キュア', max: 3, icon: ['plus', '#5ad8a0'], desc: 'テオの かいふくが つよく はやく', need: 'clif' },
};
// 合体わざ: 2つの力を どちらも Lv3 以上にすると、次の3択に金色の札で必ず出る
export const FUSIONS = {
  rekka: { name: 'れっかざん', mats: ['honoo', 'tsuranuki'], desc: 'ほのおの ざんげきが みちの はしまで つらぬく', icon: ['drop', '#ff5a2a'] },
  fubuki: { name: 'ふぶきのあめ', mats: ['koori', 'bunshin'], desc: 'こおりの やの あめ。ひろく こおらせる', icon: ['diamond', '#7ad8ff'] },
  raijin: { name: 'らいじんのやり', mats: ['ikazuchi', 'kaishin'], desc: 'かいしんの たびに かみなりが おちる', icon: ['star', '#fff06a'] },
  taiyou: { name: 'たいようのわ', mats: ['hikari', 'honoo'], desc: 'まわる たまが たいように。ちかづく てきを やく', icon: ['ring', '#ffb03a'] },
  seinaru: { name: 'せいなるたて', mats: ['tate', 'iyashi'], desc: 'ひかりの かべ。ふせぐ たびに かいふく', icon: ['square', '#fff6b0'] },
  daibaku: { name: 'だいばくはつ', mats: ['bakuretsu', 'tsuyoi'], desc: 'ばくはつが つぎつぎ つながる', icon: ['circle', '#ff7a2a'] },
  purunking: { name: 'でかプルン', mats: ['purun', 'inochi'], desc: 'おともの プルンが とても おおきく なる', icon: ['circle', '#4affb0'] },
  takara: { name: 'たからのあらし', mats: ['otakara', 'jishaku'], desc: 'てきが G を まきちらす。G の ぶん こうげき+', icon: ['star', '#ffd24a'] },
};
const FUSE_LV = 3;
const lv = (id) => G.skills[id] || 0;

let orbA = 0, orbTick = 0, pet = null, birdCd = 0, rekkaCd = 0, fubukiCd = 0, birdA = 0;

export const Skills = {
  reset() { orbA = 0; orbTick = 0; pet = null; birdCd = 2; rekkaCd = 1; fubukiCd = 1.5; this.recalc(); },
  lv,
  canGain(id) { const s = SKILLS[id]; return !!s && lv(id) < s.max && (!s.need || Party.has(s.need)); },

  // いまの力から、こうげきなどの倍率を作りなおす
  recalc() {
    const g = G.gateMods || { atk: 0, rate: 0, multi: 0 }, f = Save.data.forge, F = G.fusions;
    const m = {
      atk: Math.max(0.3, 1 + 0.15 * lv('tsuyoi') + g.atk + f.atk * 0.04 + (F.takara ? Math.min(0.5, G.gold / 400) : 0)),
      rate: Math.max(0.4, 1 + 0.12 * lv('hayate') + g.rate + (Party.canCast('lulu') ? 0.1 : 0)),
      multi: lv('bunshin') + g.multi, pierce: lv('tsuranuki'),
      crit: CONFIG.CRIT + 0.08 * lv('kaishin'),
      boom: lv('bakuretsu'), burn: lv('honoo'), ice: lv('koori'), chain: lv('ikazuchi'), orbit: lv('hikari'),
      shield: lv('tate'), shieldCd: (14 - 2.5 * lv('tate')) * (F.seinaru ? 0.5 : 1),
      maxHp: 1 + 0.15 * lv('inochi'), regen: 0.008 * lv('iyashi'),
      move: 1 + 0.15 * lv('subayasa'), hitR: 1 - 0.08 * lv('subayasa'),
      magnet: 1 + 0.5 * lv('jishaku'), mpGain: 1 + 0.35 * lv('izumi'), ultGain: 1 + 0.25 * lv('toushi'), gold: 1 + 0.35 * lv('otakara') + (Party.canCast('jin') ? 0.2 : 0),
      pet: lv('purun'), bird: lv('kotori'), garudo: lv('garudo'), mina: lv('mina'), clif: lv('clif'),
      spellPow: 1,
    };
    const hpChanged = !G.mods || G.mods.maxHp !== m.maxHp;
    G.mods = m;
    if (hpChanged && Party.members.length) Party.refreshMaxHp();
    return m;
  },

  addXp(v) {
    G.xp += v;
    while (G.xp >= G.xpNeed) { G.xp -= G.xpNeed; G.level++; G.xpNeed = CONFIG.XP_BASE + CONFIG.XP_STEP * G.level; G.pendingLevels++; }
  },

  // 合体できる物(材料が そろっていて まだ持っていない)
  fusable() { const a = []; for (const k in FUSIONS) { const f = FUSIONS[k]; if (!G.fusions[k] && lv(f.mats[0]) >= FUSE_LV && lv(f.mats[1]) >= FUSE_LV) a.push(k); } return a; },
  // 札にする(id = 力 / 'f:合体' / 特別な札)
  card(id) {
    if (id.startsWith('f:')) { const f = FUSIONS[id.slice(2)]; return { id, name: f.name, desc: f.desc, icon: f.icon, fusion: true, lvText: 'がったいわざ', hint: SKILLS[f.mats[0]].name + ' + ' + SKILLS[f.mats[1]].name }; }
    if (id === 'star') return { id, name: 'ぶき ★+1', desc: 'アレンの ぶきが つよくなる', icon: ['star', '#e8f0ff'], lvText: '★' + G.weaponStar + ' → ★' + (G.weaponStar + 1), hint: G.weaponStar === 2 || G.weaponStar === 4 ? 'つぎで たまが 1つ ふえる' : '' };
    if (id.startsWith('w:')) { const w = id.slice(2), n = { ken: 'けん', yumi: 'ゆみ', boom: 'ブーメラン' }[w], d = { ken: 'まえに ひろがる ざんげきの なみ', yumi: 'つらぬく はやい や', boom: 'てきを おって もどってくる' }[w]; return { id, name: n + 'に もちかえる', desc: d, icon: ['diamond', '#ffb03a'], lvText: 'ぶき', hint: '' }; }
    if (id === 'heal') return { id, name: 'ひとやすみ', desc: 'みんなの HP が 30% もどる', icon: ['plus', '#7affb0'], lvText: '', hint: '' };
    const s = SKILLS[id], cur = lv(id);
    // 合体の作り方を 小さく見せる
    let hint = '';
    for (const k in FUSIONS) { const f = FUSIONS[k]; if (G.fusions[k]) continue; const i = f.mats.indexOf(id); if (i >= 0) { const o = f.mats[1 - i]; if (SKILLS[o].need && !Party.has(SKILLS[o].need)) continue; hint = SKILLS[o].name + ' と あわせると ' + f.name; if (lv(o) > 0) break; } }
    return { id, name: s.name, desc: s.desc, icon: s.icon, lvText: cur ? 'Lv ' + cur + ' → ' + (cur + 1) : 'あたらしい ちから', hint };
  },
  // 3枚の札(1枚は必ず「いま持っている力」に関係する物・合体できる時は金色の札が必ず出る)
  offer(n = 3) {
    const out = [];
    for (const k of this.fusable()) if (out.length < 1) out.push('f:' + k);
    const pool = Object.keys(SKILLS).filter((id) => this.canGain(id));
    const owned = pool.filter((id) => lv(id) > 0);
    // 関係する物: 持っている力を伸ばす か 合体の相手
    const partner = [];
    for (const k in FUSIONS) { if (G.fusions[k]) continue; const f = FUSIONS[k]; f.mats.forEach((m, i) => { if (lv(m) > 0 && pool.includes(f.mats[1 - i]) && lv(f.mats[1 - i]) < FUSE_LV) partner.push(f.mats[1 - i]); }); }
    const related = partner.length && Math.random() < 0.6 ? pick(partner) : owned.length ? pick(owned) : null;
    if (related && out.length < n) out.push(related);
    const t = {};
    for (const id of pool) if (!out.includes(id)) t[id] = lv(id) > 0 ? 1.6 : 1;
    if (G.weaponStar < CONFIG.WEAPON_STAR_MAX) t.star = 1.3;
    if (G.level >= 2 && G.level <= 5 && Party.has('allen')) { const others = ['ken', 'yumi', 'boom'].filter((w) => w !== G.weapon); t['w:' + pick(others)] = 0.7; }
    while (out.length < n && Object.keys(t).length) { const id = wpick(t); delete t[id]; out.push(id); }
    while (out.length < n) out.push('heal');
    return shuffle(out).map((id) => this.card(id));
  },

  // 力をもらう
  take(id, quiet) {
    if (id.startsWith('f:')) { const k = id.slice(2); G.fusions[k] = true; Save.see('fusion', k); Sfx.play('fusion'); Fx.flash('#ffe06a', 0.5, 500); Engine.shake(0.5); const l = Party.leader(); if (l) { Fx.pillar(l.x, l.z, '#ffe06a', 1, 2.4, 12); Fx.num(l.x, 2.6, l.z, FUSIONS[k].name + '!', 'gate'); } }
    else if (id === 'star') this.weaponUp(true);
    else if (id.startsWith('w:')) { G.weapon = id.slice(2); const a = Party.get('allen'); if (a) for (const w in a.model.weapons) a.model.weapons[w].visible = w === G.weapon; }
    else if (id === 'heal') Party.healAll(0.3);
    else {
      G.skills[id] = lv(id) + 1; Save.see('skill', id);
      if (id === 'inochi') { this.recalc(); Party.healAll(0.3); }
    }
    this.recalc();
    if (!quiet) Sfx.play('card');
  },
  weaponUp(quiet) {
    if (G.weaponStar >= CONFIG.WEAPON_STAR_MAX) { G.gold += 10; return; }
    G.weaponStar++;
    const l = Party.leader(); if (l) { Fx.pillar(l.x, l.z, '#e8f0ff', 0.6, 1.6, 9); Fx.num(l.x, 2.4, l.z, 'ぶき ★' + G.weaponStar, 'gate'); }
    if (!quiet) Sfx.play('chest');
  },
  // ランダムに1つ(宝箱・ほこら 用)。もらった力の名前を返す
  grantRandom(preferMats) {
    let pool = Object.keys(SKILLS).filter((id) => this.canGain(id));
    if (!pool.length) { Party.healAll(0.3); return 'ひとやすみ'; }
    if (preferMats) {      // 合体の材料が出やすい
      const mats = []; for (const k in FUSIONS) if (!G.fusions[k]) for (const m of FUSIONS[k].mats) if (pool.includes(m) && lv(m) > 0) mats.push(m);
      if (mats.length && Math.random() < 0.7) pool = mats;
    }
    const id = pick(pool); this.take(id, true);
    return SKILLS[id].name + ' Lv' + lv(id);
  },

  update(dt) {
    const M = G.mods, l = Party.leader(); if (!l || G.mode !== 'play') return;
    const atk = M.atk * (G.buffs.atkT > 0 ? 1.3 : 1);
    // ひかりのわ(合体: たいようのわ)
    if (M.orbit > 0) {
      const sun = !!G.fusions.taiyou, n = sun ? 2 : 1 + M.orbit, rad = sun ? 2.7 : 1.9;
      orbA += dt * (sun ? 2.4 : 3.4); orbTick -= dt;
      if (orbTick <= 0) { orbTick = 0.25; for (let i = 0; i < n; i++) { const a = orbA + i / n * 6.283; Enemies.hitCircle(l.x + Math.cos(a) * rad, l.z + Math.sin(a) * rad, sun ? 1.5 : 0.75, (sun ? 9 + 3 * M.orbit : 4 + 1.5 * M.orbit) * atk, { burn: sun ? 2 : 0 }); } }
    }
    // ともだちプルン(合体: でかプルン)
    if (M.pet > 0) {
      if (!pet) pet = { x: l.x + 1.2, z: l.z + 0.8, y: 0, st: 0, cd: 1, t: 0, tg: null };
      const king = !!G.fusions.purunking; pet.t += dt;
      if (pet.st === 0) {
        pet.x += (l.x + 1.3 - pet.x) * Math.min(1, dt * 6); pet.z += (l.z + 0.9 - pet.z) * Math.min(1, dt * 6); pet.cd -= dt;
        if (pet.cd <= 0) { const t = Enemies.nearest(l.x, l.z - 3, king ? 13 : 9); if (t) { pet.st = 1; pet.tg = t; } else pet.cd = 0.3; }
      } else {
        const t = pet.tg; if (!t || t.dead) { pet.st = 0; pet.cd = 0.4; } else {
          const dx = t.x - pet.x, dz = t.z - pet.z, d = Math.hypot(dx, dz) || 0.01, sp = 22 * dt;
          if (d < sp + t.r) { if (king) Enemies.hitCircle(t.x, t.z, 2.4, 60 * M.pet * atk, { kb: 5 }); else Enemies.damage(t, 16 * M.pet * atk, { kb: 3 }); Fx.burst(t.x, 0.6, t.z, '#7affc0', 8, 4, 0.5, 0.3); pet.st = 0; pet.cd = king ? 1.6 : 2.4 - 0.4 * M.pet; }
          else { pet.x += dx / d * sp; pet.z += dz / d * sp; }
        }
      }
      pet.y = Math.abs(Math.sin(pet.t * 9)) * 0.4;
    }
    // ことりの うた
    if (M.bird > 0) {
      birdA += dt * 2.5; birdCd -= dt;
      if (birdCd <= 0) {
        let best = -1, bd = 81;
        for (let i = 0; i < G.ebullets.length; i++) { const b = G.ebullets[i], d = (b.x - l.x) ** 2 + (b.z - l.z) ** 2; if (d < bd && b.z < 1) { bd = d; best = i; } }
        if (best >= 0) { const b = G.ebullets[best]; Fx.burst(b.x, b.y, b.z, '#ffe06a', 6, 3, 0.4, 0.3); Fx.bolt(l.x, 2.4, l.z, b.x, b.y, b.z, '#ffe06a', 0.15, 0.2); G.ebullets.splice(best, 1); Sfx.play('pick'); birdCd = 5.2 - 1.2 * M.bird; } else birdCd = 0.2;
      }
    }
    // 合体: れっかざん
    if (G.fusions.rekka) { rekkaCd -= dt * M.rate; if (rekkaCd <= 0) { rekkaCd = 1.3; Shots.fire({ kind: 'slash', x: l.x, z: l.z - 1, vz: -26, dmg: 24 * atk, hw: 2.3, hd: 0.7, pierce: 99, life: 2.2, color: '#ff6a2a', el: true }); Sfx.play('fire'); } }
    // 合体: ふぶきのあめ
    if (G.fusions.fubuki) {
      fubukiCd -= dt;
      if (fubukiCd <= 0) {
        fubukiCd = 2.6;
        for (let i = 0; i < 8; i++) { const x = rnd(-4.5, 4.5), z = l.z - rnd(4, 24); Fx.pillar(x, z, '#bff0ff', 0.35, 0.9, 9); for (const e of G.enemies) if (!e.dead && !e.big && Math.hypot(e.x - x, e.z - z) < 1.5 + e.r) e.frozenT = Math.max(e.frozenT, 1.6); Enemies.hitCircle(x, z, 1.4, 13 * atk, { quiet: false }); }
        Sfx.play('ice');
      }
    }
  },

  draw() {
    const M = G.mods, l = Party.leader(); if (!M || !l) return;
    if (M.orbit > 0) {
      const sun = !!G.fusions.taiyou, n = sun ? 2 : 1 + M.orbit, rad = sun ? 2.7 : 1.9, c = sun ? [1, 0.55, 0.15] : [1, 0.95, 0.6];
      for (let i = 0; i < n; i++) { const a = orbA + i / n * 6.283, x = l.x + Math.cos(a) * rad, z = l.z + Math.sin(a) * rad; Fx.g(x, 0.9, z, sun ? 3.2 : 1.3, c, 1); Fx.g(x, 0.9, z, sun ? 1.4 : 0.55, [1, 1, 1], 1); }
    }
    if (M.pet > 0 && pet) { const s = G.fusions.purunking ? 1.5 : 0.6, b = Enemies.batch('purun'); b.add(pet.x, pet.y, pet.z, s, s, s, Math.PI, 0, 0, 0.6, 1.5, 0.9); Fx.shadow.add(pet.x, 0.03, pet.z, s * 1.3, 1, s * 1.3); }
    if (M.bird > 0) { const x = l.x + Math.cos(birdA) * 1.4, z = l.z + Math.sin(birdA) * 1.4, b = Enemies.batch('hanetori'); b.add(x, 2.3 + Math.sin(birdA * 3) * 0.1, z, 0.3, 0.3, 0.3, -birdA, 0, 0, 1.3, 1.3, 0.8); }
  },
};
