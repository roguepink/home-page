// むら(メニュー): ぼうけんに でる / かじや / へんせい / ずかん / きろく / せってい
//   うしろの 3D(たき火を かこむ隊)は js/murascene.js。ここは ボタンと 窓の中身だけ。
//   ゲーム本体への知らせ: Mura.onChapter(n, { ura, endless }) / Mura.onTitle() / Mura.onSettings()(main.js が入れる)
import { CHAPTERS, CHAPTER_NAMES } from './chapters/index.js';
import { CONFIG } from './config.js';
import { HERO_DEFS, HERO_ORDER } from './heroes.js';
import { Save } from './save.js';
import { Sfx } from './sfx.js';
import { Sound } from './audio.js';
import { Zukan } from './zukan.js';
import { MuraScene } from './murascene.js';
import { hashFlag } from './util.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const unlockAll = hashFlag('unlock');
const pips = (n, max) => '<span class="pips">' + '●'.repeat(n) + '<s>' + '●'.repeat(Math.max(0, max - n)) + '</s></span>';
const medals = (md, cls) => '<span class="md' + (cls ? ' ' + cls : '') + '">' + [md.clear, md.nodown, md.hard].map((v) => (v ? '●' : '<s>●</s>')).join('') + '</span>';

// かじや: G で ずっと残る強化(ひかえめ。全部 Lv0 でも 最後まで遊べる)。効き目の数字は party.js・skills.js・main.js と同じにしてある
export const FORGE = [
  { id: 'hp', name: 'さいだいHP', max: 5, base: 150, eff: (l) => 'みんなの HP +' + l * 6 + '%' },
  { id: 'atk', name: 'こうげき', max: 5, base: 200, eff: (l) => 'みんなの こうげき +' + l * 4 + '%' },
  { id: 'mp', name: 'さいだいMP', max: 5, base: 120, eff: (l) => 'MP の うえ +' + l * 3 },
  { id: 'reroll', name: 'ひきなおし', max: 5, base: 180, eff: (l) => '3たくの ひきなおし +' + l + 'かい' },
  { id: 'weapon', name: 'さいしょの ぶき', max: 3, base: 400, eff: (l) => 'アレンの ぶきが ★' + (1 + l) + ' で はじまる' },
];
export const forgeCost = (f, lv) => f.base * (lv + 1);
const WEAPONS = [['ken', 'けん', 'まえに ひろがる ざんげき'], ['yumi', 'ゆみ', 'つらぬく はやい や'], ['boom', 'ブーメラン', 'てきを おって もどる']];
const SETTINGS = [
  ['bgm', 'おんがく', ''], ['sfx', 'こうかおん', ''], ['shake', 'がめんの ゆれ', ''],
  ['help', 'たすけ', 'まけが つづくと まものが すこし よわくなる'], ['big', 'じを おおきく', ''],
];

let panel = null, zukanTab = 'enemy', wipeStep = 0;

export const Mura = {
  onChapter: null, onTitle: null, onSettings: null,     // main.js が入れる
  init() {
    $('mGo').addEventListener('click', () => this.open('go'));
    for (const b of document.querySelectorAll('#muraMenu .mcell')) b.addEventListener('click', () => this.open(b.dataset.p));
    $('mpBack').addEventListener('click', () => { Sfx.play('cursor'); this.close(); });
    $('muraPanel').addEventListener('click', (e) => { if (e.target === $('muraPanel')) this.close(); });
  },
  uraOpen() { return unlockAll || Save.data.cleared >= 10; },
  // 章 n を 今 えらべるか(うら は うら の進み具合で)
  canPlay(n, ura) { return !!CHAPTERS[n] && (unlockAll || n <= (ura ? Save.data.uraCleared : Save.data.cleared) + 1); },
  // いまの隊(へんせい で決めた人。まだ決めていなければ 仲間になった順に6人まで)
  partyIds() {
    const d = Save.data, own = (id) => HERO_DEFS[id] && d.heroes.includes(id);
    let ids = Array.isArray(d.party) ? d.party.filter(own) : HERO_ORDER.filter(own);
    ids = ids.filter((id, i) => ids.indexOf(id) === i && id !== 'allen');
    return ['allen'].concat(ids).slice(0, 6);
  },
  isOpen() { return !!panel; },

  // むら に入った時(と、中身が変わった時)
  render() {
    const d = Save.data, tip = $('muraTip');
    $('mGold').textContent = d.gold + 'G';
    // 1回だけの案内: G が たまったら かじや を教える
    const t = !d.hints.forge && d.gold >= Math.min(...FORGE.map((f) => f.base)) ? 'G が たまった。「かじや」で つよく なれる' : '';
    tip.textContent = t; tip.classList.toggle('hidden', !t);
    MuraScene.set(this.partyIds(), Save.data.weapon || 'ken');
    if (panel) this.draw();
  },
  open(p) { panel = p; wipeStep = 0; Sfx.play('btn'); if (p === 'kajiya' && !Save.data.hints.forge) { Save.data.hints.forge = 1; Save.save(); $('muraTip').classList.add('hidden'); } $('muraPanel').classList.remove('hidden'); this.draw(); $('mpBody').scrollTop = 0; },
  close() { if (!panel) return false; panel = null; $('muraPanel').classList.add('hidden'); return true; },

  draw() {
    const d = Save.data, body = $('mpBody'), T = { go: 'ぼうけんに でる', kajiya: 'かじや', hensei: 'へんせい', zukan: 'ずかん', kiroku: 'きろく', settei: 'せってい' };
    $('mpTitle').textContent = T[panel] || '';
    const top = body.scrollTop;
    body.innerHTML = this['p_' + panel] ? this['p_' + panel](d) : '';
    body.scrollTop = top;
    for (const el of body.querySelectorAll('[data-a]')) el.addEventListener('click', () => this.act(el.dataset.a, el.dataset.v));
  },

  // ---- 窓の中身(HTML)
  p_go(d) {
    const ura = this.uraOpen() && d.ura;
    let h = '<div class="seg">' + CONFIG.DIFF.map((df, i) => '<button type="button" class="sbtn' + (d.diff === i ? ' on' : '') + '" data-a="diff" data-v="' + i + '">' + df.name + '</button>').join('') + '</div>';
    if (this.uraOpen()) h += '<div class="seg ura"><button type="button" class="sbtn' + (ura ? '' : ' on') + '" data-a="ura" data-v="0">おもて</button><button type="button" class="sbtn' + (ura ? ' on' : '') + '" data-a="ura" data-v="1">うらのせかい</button></div>';
    h += '<div id="chList">';
    for (let n = 1; n <= 10; n++) {
      const ok = this.canPlay(n, ura), made = !!CHAPTERS[n], md = (ura ? d.uraMedals : d.medals)[n] || {};
      const sub = ok ? (md.clear ? medals(md) : 'まだ クリアしていない') : made ? 'まえを クリアで ひらく' : 'じゅんびちゅう';
      h += '<button type="button" class="chbtn' + (ok ? '' : ' lock') + (ura ? ' ura' : '') + '" data-a="ch" data-v="' + n + '">' + n + '. ' + CHAPTER_NAMES[n] + '<small>' + sub + '</small></button>';
    }
    if (this.uraOpen()) h += '<button type="button" class="chbtn endless" data-a="endless">どこまでも<small>' + (d.endlessBest > 0 ? 'さいこう ' + d.endlessBest + 'm' : 'おわりの ない みち。どこまで いける?') + '</small></button>';
    return h + '</div>';
  },
  p_kajiya(d) {
    let h = '<p class="note">もっている G: <b style="color:#ffe06a">' + d.gold + '</b></p>';
    for (const f of FORGE) {
      const lv = Math.min(f.max, d.forge[f.id] || 0), full = lv >= f.max, cost = forgeCost(f, lv), can = !full && d.gold >= cost;
      h += '<div class="item"><span class="txt"><b>' + f.name + pips(lv, f.max) + '</b><small>' + (lv ? 'いま: ' + f.eff(lv) : 'まだ きたえていない') + (full ? '' : '<br>つぎ: ' + f.eff(lv + 1)) + '</small></span>' +
        '<button type="button" class="sbtn' + (full ? ' off' : can ? ' buy' : ' off') + '" data-a="forge" data-v="' + f.id + '">' + (full ? 'さいだい' : cost + 'G') + '</button></div>';
    }
    return h;
  },
  p_hensei(d) {
    const party = this.partyIds(), own = HERO_ORDER.filter((id) => HERO_DEFS[id] && d.heroes.includes(id));
    let h = '<p class="note">つれていく なかま(' + party.length + ' / 6)</p>';
    for (const id of party.concat(own.filter((x) => !party.includes(x)))) {
      const def = HERO_DEFS[id], on = party.includes(id), no = party.indexOf(id) + 1;
      h += '<button type="button" class="item' + (on ? ' on' : '') + (id === 'allen' ? ' fixed' : '') + '" data-a="hero" data-v="' + id + '"><i style="background:' + def.chip + '"></i><span class="txt"><b>' + def.name + '</b><small>' + def.role + '</small></span><span class="mark">' + (id === 'allen' ? 'せんとう' : on ? no + 'ばんめ' : 'おやすみ') + '</span></button>';
    }
    if (own.length < 2) h += '<p class="note">なかまは ぼうけんの とちゅうで ふえていく</p>';
    const w = d.weapon || 'ken';
    h += '<p class="note" style="margin-top:0.3rem">アレンの さいしょの ぶき</p><div class="seg">' + WEAPONS.map(([id, name]) => '<button type="button" class="sbtn' + (w === id ? ' on' : '') + '" data-a="weapon" data-v="' + id + '">' + name + '</button>').join('') + '</div>';
    h += '<p class="note">' + (WEAPONS.find((x) => x[0] === w) || WEAPONS[0])[2] + '</p>';
    return h;
  },
  p_zukan() {
    let h = '<div class="tabs">' + Zukan.TABS.map(([k, name]) => '<button type="button" class="sbtn' + (zukanTab === k ? ' on' : '') + '" data-a="ztab" data-v="' + k + '">' + name + '</button>').join('') + '</div>';
    const list = Zukan.list(zukanTab), seen = list.filter((x) => x.seen).length;
    h += '<p class="note">みつけた かず ' + seen + ' / ' + list.length + '</p><div class="zlist">';
    for (const x of list) h += x.seen ? '<div class="zcell"><b>' + esc(x.name) + '</b><small>' + (x.tag ? '<span style="color:#ffe06a">' + esc(x.tag) + '</span><br>' : '') + esc(x.desc) + '</small></div>' : '<div class="zcell no"><b>???</b><small>まだ みつけていない</small></div>';
    return h + '</div>';
  },
  p_kiroku(d) {
    const ura = this.uraOpen();
    let h = '<p class="note">メダル: クリア / だれも たおれない<br>/「むずかしい」で クリア' + (ura ? '(あかは うら)' : '') + '</p>';
    for (let n = 1; n <= 10; n++) {
      if (!CHAPTERS[n] && n > d.cleared + 1) continue;
      h += '<div class="krow"><span>' + n + '. ' + CHAPTER_NAMES[n] + '</span><span>' + medals(d.medals[n] || {}) + (ura ? ' ' + medals(d.uraMedals[n] || {}, 'ura') : '') + '</span></div>';
    }
    const st = d.stats;
    h += '<div class="krow"><span>いちばんの コンボ</span><b>' + st.maxCombo + '</b></div><div class="krow"><span>たおした かず</span><b>' + st.kills + '</b></div><div class="krow"><span>ぼうけんに でた かず</span><b>' + st.plays + '</b></div>';
    if (ura || d.endlessBest > 0) h += '<div class="krow"><span>どこまでも さいこう</span><b>' + d.endlessBest + 'm</b></div>';
    return h;
  },
  p_settei(d) {
    if (wipeStep > 0) {
      return '<p class="note" style="color:#ffb0b0;font-size:0.9rem">' + (wipeStep === 1 ? 'すすんだ しょう・G・なかま・ずかんが ぜんぶ きえます。けしますか?' : 'もとには もどせません。ほんとうに けしますか?') + '</p>' +
        '<div class="row2"><button type="button" class="mbtn" data-a="wipeNo">やめる</button><button type="button" class="sbtn" data-a="wipeYes">' + (wipeStep === 1 ? 'けす' : 'ぜんぶ けす') + '</button></div>';
    }
    const s = d.settings, t = (b) => (b ? 'あり' : 'なし');
    let h = '';
    for (const [k, name, sub] of SETTINGS) h += '<div class="item"><span class="txt"><b>' + name + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><button type="button" class="sbtn' + (s[k] ? ' buy' : '') + '" data-a="set" data-v="' + k + '">' + t(s[k]) + '</button></div>';
    h += '<div class="item"><span class="txt"><b>がしつ</b><small>うごきが おもい ときは「かるい」に</small></span><button type="button" class="sbtn" data-a="quality">' + (s.quality === 'low' ? 'かるい' : 'ふつう') + '</button></div>';
    h += '<div class="row2" style="margin-top:0.3rem"><button type="button" class="sbtn" data-a="title">タイトルへ</button><button type="button" class="sbtn" data-a="wipe">セーブを けす</button></div>';
    return h;
  },

  // ---- 押した時
  act(a, v) {
    const d = Save.data;
    if (a === 'diff') { d.diff = +v; Sfx.play('cursor'); }
    else if (a === 'ura') { d.ura = v === '1'; Sfx.play('cursor'); }
    else if (a === 'ch') {
      const n = +v, ura = this.uraOpen() && d.ura;
      if (!this.canPlay(n, ura)) { Sfx.play('ng'); return; }
      Save.save(); this.close(); Sfx.play('btn'); if (this.onChapter) this.onChapter(n, { ura, endless: false }); return;
    } else if (a === 'endless') { Save.save(); this.close(); Sfx.play('btn'); if (this.onChapter) this.onChapter(1, { ura: false, endless: true }); return; }
    else if (a === 'forge') {
      const f = FORGE.find((x) => x.id === v), lv = d.forge[v] || 0;
      if (!f || lv >= f.max || d.gold < forgeCost(f, lv)) { Sfx.play('ng'); return; }
      d.gold -= forgeCost(f, lv); d.forge[v] = lv + 1; Sfx.play('chest');
    } else if (a === 'hero') {
      if (v === 'allen') { Sfx.play('ng'); return; }
      const p = this.partyIds(), i = p.indexOf(v);
      if (i >= 0) p.splice(i, 1); else if (p.length >= 6) { Sfx.play('ng'); return; } else p.push(v);
      d.party = p; Sfx.play('cursor');
    } else if (a === 'weapon') { d.weapon = v; Sfx.play('cursor'); }
    else if (a === 'ztab') { zukanTab = v; Sfx.play('cursor'); $('mpBody').scrollTop = 0; }
    else if (a === 'set') { d.settings[v] = !d.settings[v]; Sound.applySettings(); if (this.onSettings) this.onSettings(); Sfx.play('btn'); }
    else if (a === 'quality') { d.settings.quality = d.settings.quality === 'low' ? 'normal' : 'low'; if (this.onSettings) this.onSettings(); Sfx.play('btn'); }
    else if (a === 'title') { this.close(); if (this.onTitle) this.onTitle(); return; }
    else if (a === 'wipe') { wipeStep = 1; Sfx.play('ng'); }
    else if (a === 'wipeNo') { wipeStep = 0; Sfx.play('cursor'); }
    else if (a === 'wipeYes') {
      if (wipeStep === 1) { wipeStep = 2; Sfx.play('ng'); }
      else { const keep = d.settings; Save.reset(); Save.data.settings = keep; Save.save(); wipeStep = 0; Sfx.play('down'); this.close(); if (this.onTitle) this.onTitle(); return; }
    }
    Save.save(); this.render();
  },
};
