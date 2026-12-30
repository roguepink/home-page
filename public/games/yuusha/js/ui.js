// 画面の表示(HTML の部品): 上の HP・MP・進み具合 / 下のボタン / じゅもんの一覧 / 3択・わかれ道の札 / 中断 / タイトル / けっか / 負け
//   ゲーム本体への知らせは UI.on.xxx(main.js が入れる)
import { CONFIG } from './config.js';
import { G } from './state.js';
import { Party } from './party.js';
import { FORMS } from './formation.js';
import { Spells } from './spells.js';
import { Ult, ULT_NAMES } from './ultimate.js';
import { Sfx } from './sfx.js';
import { Sound } from './audio.js';
import { Save } from './save.js';
import { SKILLS, FUSIONS } from './skills.js';

const $ = (id) => document.getElementById(id);
const show = (el, on) => el.classList.toggle('hidden', !on);
const tap = (el, fn) => el.addEventListener('click', (e) => { e.preventDefault(); fn(e); });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let cur = null, openAt = 0, toastT = 0, bannerT = 0, chipN = -1, chipEls = [];
const cache = {};
// 同じ中身なら 書きかえない(毎コマ呼んでも軽いように)
function put(key, el, prop, v) { if (cache[key] !== v) { cache[key] = v; if (prop === 'text') el.textContent = v; else if (prop === 'html') el.innerHTML = v; else if (prop === 'class') el.className = v; else el.style[prop] = v; } }

export const UI = {
  on: {},              // start / chapter(n) / resume / retry / mura / next / title / pauseOpen / settings
  current() { return cur; },   // いま出ている札(自動プレイが読む): { kind, cards, … }

  init() {
    tap($('btnForm'), () => { if (G.mode === 'play' && !G.modal) Party.nextForm(); });
    tap($('btnUlt'), () => { if (G.mode === 'play' && !G.modal) { if (!Ult.fire()) Sfx.play('ng'); } });
    tap($('btnSpell'), () => this.toggleSpell());
    tap($('btnPause'), () => this.on.pauseOpen && this.on.pauseOpen());
    tap($('pResume'), () => this.on.resume()); tap($('pRetry'), () => this.on.retry()); tap($('pMura'), () => this.on.mura());
    tap($('tStart'), () => this.on.start()); tap($('tClassic'), () => { location.href = 'index.html#noinstall'; });
    tap($('rNext'), () => this.on.next()); tap($('rRetry'), () => this.on.retry()); tap($('rMura'), () => this.on.mura());
    tap($('oRetry'), () => this.on.retry()); tap($('oMura'), () => this.on.mura()); tap($('oShare'), () => this.on.share && this.on.share());
    tap($('cardsReroll'), () => this.reroll());
    for (const [id, key] of [['pBgm', 'bgm'], ['pSfx', 'sfx'], ['pShake', 'shake']]) tap($(id), () => { Save.data.settings[key] = !Save.data.settings[key]; Save.save(); this.settings(); if (this.on.settings) this.on.settings(); Sfx.play('btn'); });
    this.settings();
  },
  settings() {
    const s = Save.data.settings, t = (b) => (b ? 'あり' : 'なし');
    $('pBgm').textContent = 'おんがく: ' + t(s.bgm);
    $('pSfx').textContent = 'こうかおん: ' + t(s.sfx);
    $('pShake').textContent = 'ゆれ: ' + t(s.shake);
    Sound.applySettings();
  },

  // どの画面を出すか: 'title' / 'mura' / 'play' / 'result' / 'over'
  screen(name) {
    show($('loading'), false);
    if (name === 'title') $('tStart').textContent = Save.data.stats.plays > 0 || Save.data.cleared > 0 ? '▶ つづきから' : '▶ はじめる';
    show($('title'), name === 'title'); show($('mura'), name === 'mura'); show($('hud'), name === 'play');
    show($('result'), name === 'result'); show($('over'), name === 'over');
    show($('pause'), false); show($('cards'), false); show($('gateLabels'), name === 'play'); show($('floats'), name === 'play' || name === 'result');
    if (name !== 'play') { cur = null; G.modal = null; G.spellOpen = false; show($('spellMenu'), false); }
  },
  // 中断の窓。いまの ちから(3択・合体・門でもらった物)が見える
  pause(on) {
    if (on) {
      const sk = Object.keys(G.skills).filter((id) => SKILLS[id] && G.skills[id] > 0).map((id) => '<span>' + esc(SKILLS[id].name) + '<b>Lv' + G.skills[id] + '</b></span>');
      const fu = Object.keys(G.fusions).filter((id) => FUSIONS[id]).map((id) => '<span class="f">' + esc(FUSIONS[id].name) + '</span>');
      const gm = G.gateMods || {}, ex = ['<span>ぶき<b>★' + G.weaponStar + '</b></span>'];
      if (gm.atk) ex.push('<span>もんの こうげき<b>' + (gm.atk > 0 ? '+' : '') + Math.round(gm.atk * 100) + '%</b></span>');
      if (gm.rate) ex.push('<span>もんの れんしゃ<b>' + (gm.rate > 0 ? '+' : '') + Math.round(gm.rate * 100) + '%</b></span>');
      if (gm.multi) ex.push('<span>たま<b>+' + gm.multi + '</b></span>');
      const where = G.endless ? 'どこまでも ' + Math.round(G.endlessDist || G.dist) + 'm' : (G.ura ? 'うら ' : '') + G.chNo + 'しょう ' + (G.ch ? G.ch.name : '');
      $('pInfo').innerHTML = esc(where) + ' / Lv ' + G.level + '<div class="pl">' + fu.concat(sk, ex).join('') + '</div>';
    }
    show($('pause'), on);
  },

  // ---- あそんでいる間
  startStage(marks) {
    $('progMarks').innerHTML = marks.map((m) => '<i class="' + m.k + '" style="left:' + (m.p * 100).toFixed(1) + '%"></i>').join('');
    chipN = -1; show($('toast'), false); show($('banner'), false); show($('bossBar'), false); show($('combo'), false);
    for (const k in cache) delete cache[k];
  },
  toast(text, ms = 2600) { const el = $('toast'); el.textContent = text; show(el, true); toastT = ms / 1000; },
  banner(title, sub = '') {
    const el = $('banner'); el.firstElementChild.textContent = title; el.lastElementChild.textContent = sub;
    show(el, true); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; bannerT = 2.4;
  },

  // 毎コマ(dtReal = 本当の時間)
  update(dtReal, progress) {
    if (toastT > 0) { toastT -= dtReal; if (toastT <= 0) show($('toast'), false); }
    if (bannerT > 0) { bannerT -= dtReal; if (bannerT <= 0) show($('banner'), false); }
    if (G.mode !== 'play') return;
    // 仲間の HP
    const ms = Party.members;
    if (ms.length !== chipN) {
      chipN = ms.length;
      $('chips').innerHTML = ms.map((m) => '<div class="chip"><i style="background:' + m.def.chip + '"></i><div class="hp"' + (ms.length > 4 ? ' style="width:1.4rem"' : '') + '><b></b></div></div>').join('');
      chipEls = Array.from($('chips').children);
    }
    ms.forEach((m, i) => {
      const el = chipEls[i], r = m.alive ? m.hp / m.maxHp : 0;
      put('chw' + i, el.lastChild.firstChild, 'width', Math.round(r * 100) + '%');
      put('chc' + i, el, 'class', 'chip' + (!m.alive ? ' dead' : r < 0.3 ? ' pinch' : r < 0.6 ? ' low' : ''));
    });
    put('mpw', $('mpBar').firstChild, 'width', Math.round(G.mp / G.mpMax * 100) + '%');
    put('mpt', $('mpBar').lastChild, 'text', 'MP ' + Math.floor(G.mp) + '/' + G.mpMax);
    put('lvw', $('lvBar').firstChild, 'width', Math.round(G.xp / G.xpNeed * 100) + '%');
    put('lvt', $('lvBar').lastChild, 'text', 'Lv ' + G.level);
    put('gold', $('gold'), 'text', (G.endless ? Math.round(G.endlessDist || G.dist) + 'm  ' : '') + G.gold + 'G');
    const p = (progress * 100).toFixed(1) + '%';
    put('pf', $('progFill'), 'width', p); put('pm', $('progMe'), 'left', p);
    // ボスの HP
    const b = G.boss && !G.boss.dead ? G.boss : null;
    put('bs', $('bossBar'), 'class', b ? (b.weak ? 'weak' : '') : 'hidden');
    if (b) { put('bn', $('bossName'), 'text', b.name); put('bw', $('bossBar').lastElementChild.firstChild, 'width', Math.max(0, b.hp / b.maxHp * 100).toFixed(1) + '%'); }
    // コンボ
    put('cb', $('combo'), 'class', G.combo >= 5 ? '' : 'hidden');
    if (G.combo >= 5) put('cbt', $('combo'), 'html', G.combo + '<small>コンボ</small>');
    // ボタン
    const f = Party.form;
    put('fc', $('btnForm'), 'class', 'rbtn f-' + f); put('ft', $('btnForm').children[1], 'text', FORMS[f].name);
    const ur = Math.min(1, G.ult / CONFIG.ULT_MAX);
    const ug = Math.round(ur * 100) + '%'; if (cache.ug !== ug) { cache.ug = ug; $('btnUlt').style.setProperty('--g', ug); }
    put('uc', $('btnUlt'), 'class', 'rbtn' + (ur >= 1 ? ' ready' : ''));
    put('ut', $('btnUlt').lastElementChild, 'text', ur >= 1 ? ULT_NAMES[f] : Math.round(ur * 100) + '%');
    const can = Spells.list().some((s) => s.ok);
    put('sc', $('btnSpell'), 'class', 'rbtn' + (can ? ' can' : ''));
    put('st', $('btnSpell').lastElementChild, 'text', 'MP ' + Math.floor(G.mp));
  },

  // ---- じゅもんの一覧(開いている間は 時間がゆっくり)
  toggleSpell(force) {
    if (G.mode !== 'play' || G.modal) return;
    const open = force != null ? force : !G.spellOpen;
    if (open) {
      const list = Spells.list();
      if (!list.length) { this.toast('まだ じゅもんを おぼえていない'); Sfx.play('ng'); return; }
      const m = $('spellMenu');
      m.innerHTML = list.map((s, i) => '<button type="button" class="spell' + (s.ok ? '' : ' ng') + '" data-id="' + s.def.id + '"><span class="mp">MP ' + s.def.mp + '</span><span><b>' + esc(s.def.name) + '</b><small>' + esc(s.ok ? s.def.desc : s.why) + '</small></span></button>').join('');
      Array.from(m.children).forEach((el) => tap(el, () => { if (Spells.cast(el.dataset.id)) this.toggleSpell(false); }));
      Sfx.play('cursor');
    }
    G.spellOpen = open; show($('spellMenu'), open);
  },

  // ---- 札(3択・わかれ道・やどや・おみせ)。出ている間は時間が止まる
  //   o = { kind:'levelup'|'fork'|'choice', title, sub, cards:[{ name, desc, icon:[形,色], lvText, hint, fusion, price, disabled }], cb(i), reroll: 残り回数, onReroll() }
  cards(o) {
    cur = o; G.modal = o.kind; G.spellOpen = false; show($('spellMenu'), false);
    openAt = performance.now();
    $('cardsTitle').textContent = o.title; $('cardsSub').textContent = o.sub || '';
    const list = $('cardsList');
    list.innerHTML = o.cards.map((c) => '<button type="button" class="card' + (c.fusion ? ' fusion' : '') + (c.disabled ? ' disabled' : '') + '">' +
      '<span class="ico"><i class="' + (c.icon ? c.icon[0] : 'circle') + '" style="--c:' + (c.icon ? c.icon[1] : '#fff') + '"></i></span>' +
      '<span class="txt"><b>' + esc(c.name) + (c.lvText ? '<span class="lv">' + esc(c.lvText) + '</span>' : '') + '</b>' +
      (c.desc ? '<span class="desc">' + esc(c.desc) + '</span>' : '') + (c.hint ? '<span class="hint">' + esc(c.hint) + '</span>' : '') + '</span>' +
      (c.price ? '<span class="price">' + c.price + 'G</span>' : '') + '</button>').join('');
    Array.from(list.children).forEach((el, i) => tap(el, () => this.pick(i)));
    const rr = $('cardsReroll'); show(rr, o.reroll > 0); if (o.reroll > 0) rr.textContent = 'ひきなおす(あと ' + o.reroll + 'かい)';
    show($('cards'), true);
  },
  // i 番めの札を選ぶ(force = 自動プレイ・キーボード。出てすぐの 押しまちがいを ふせぐ待ちを とばす)
  pick(i, force) {
    const o = cur; if (!o || !o.cards[i]) return false;
    if (o.cards[i].disabled) { Sfx.play('ng'); return false; }
    if (!force && performance.now() - openAt < 380) return false;
    cur = null; G.modal = null; show($('cards'), false);
    o.cb(i);
    return true;
  },
  reroll() { const o = cur; if (!o || !(o.reroll > 0) || !o.onReroll) return; if (performance.now() - openAt < 250) return; Sfx.play('cursor'); cur = null; o.onReroll(); },
  key(code) {
    if (cur) { const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[code]; if (n != null) this.pick(n, true); else if (code === 'KeyR') this.reroll(); return true; }
    if (G.spellOpen) { const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5, Digit7: 6, Digit8: 7, Digit9: 8 }[code]; const l = Spells.list(); if (n != null && l[n]) { if (Spells.cast(l[n].def.id)) this.toggleSpell(false); return true; } }
    return false;
  },

  // ---- けっか・負け
  //   r = { ch, name, ura, time, kills, maxCombo, gold, level, medals:{clear,nodown,hard}, newMedals:{…}, hasNext, note, news:[お知らせ], finds:[新しく見つけた物の名前] }
  result(r) {
    $('rTitle').textContent = (r.ura ? 'うら ' : '') + r.ch + 'しょう クリア!'; $('rSub').textContent = r.note || '';
    const md = [['clear', 'クリア'], ['nodown', 'だれも たおれない'], ['hard', '「むずかしい」で']], nm = r.newMedals || {};
    $('rMedals').innerHTML = md.map(([k, t]) => '<div class="medal' + (r.medals[k] ? ' on' : '') + (nm[k] ? ' new' : '') + '"><i></i>' + t + '</div>').join('');
    $('rStats').innerHTML = 'もらった G <b>' + r.gold + '</b> / じかん <b>' + fmt(r.time) + '</b><br>たおした かず <b>' + r.kills + '</b> / さいだいコンボ <b>' + r.maxCombo + '</b>';
    $('rNews').innerHTML = news(r.news, r.finds);
    show($('rNext'), r.hasNext); $('rNext').textContent = 'つぎの しょうへ ▶';
    this.screen('result');
  },
  //   r = { ch, name, ura, progress, kills, gold, tip, finds, endless, dist, best, isBest }
  over(r) {
    $('oTitle').textContent = r.endless ? 'どこまでも' : 'ぜんめつ…';
    const od = $('oDist'); show(od, !!r.endless);
    if (r.endless) od.innerHTML = r.dist + '<small>m</small><span>' + (r.isBest ? 'さいこう きろく!' : 'さいこう ' + r.best + 'm') + '</span>';
    $('oSub').textContent = r.tip || '';
    $('oStats').innerHTML = (r.endless ? '' : (r.ura ? 'うら ' : '') + r.ch + 'しょう「' + esc(r.name) + '」の <b>' + Math.round(r.progress * 100) + '%</b> まで すすんだ<br>') + 'たおした かず <b>' + r.kills + '</b> / もらった G <b>' + r.gold + '</b>';
    $('oNews').innerHTML = news(null, r.finds);
    show($('oShare'), !!r.endless);
    this.screen('over');
  },
};
function news(list, finds) {
  let h = (list || []).map((t) => '<p>' + esc(t) + '</p>').join('');
  if (finds && finds.length) h += '<p class="find">あたらしく みつけた: ' + esc(finds.slice(0, 5).join('・')) + (finds.length > 5 ? ' ほか ' + (finds.length - 5) : '') + '</p>';
  return h;
}
function fmt(t) { const s = Math.round(t); return Math.floor(s / 60) + 'ふん ' + (s % 60) + 'びょう'; }
