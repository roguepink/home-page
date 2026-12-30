// シューティング版の むら(メニュー): ぼうけんに でる / かじや / へんせい / ずかん / きろく / せってい
//   うしろの 3D(たき火を かこむ隊)は 走る版の js/murascene.js を そのまま使う。ここは ボタンと 窓の中身だけ。
//   main.js への知らせ: Mura.onStage(面の番号) / Mura.onMode('all' か 'rush') / Mura.onTitle() / Mura.onSettings()
import { Save } from '../save.js';
import { Sfx } from '../sfx.js';
import { HERO_DEFS } from '../heroes.js';
import { MuraScene } from '../murascene.js';
import { C } from './cfg.js';
import { STAGES, STAGE_NAMES } from './stages/index.js';
import { URA_MEN, URA_NO } from './stages/uramen.js';
import { Stg, FORGE, FORGE_MAX, forgeCost, LAST } from './save.js';
import { Zukan, HERO_TEXT } from './zukan.js';
import { Sugata } from './sugata.js';
import { ic, more, show, still } from './ui.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const pips = (n, max, fresh) => Array.from({ length: max }, (_, i) => '<i class="' + (i < n ? 'on' : '') + (fresh && i === n - 1 ? ' new' : '') + '"></i>').join('');
const dots = (n, max, cls) => '<span class="' + cls + '">' + pips(n, max) + '</span>';
const KLEG = '<p class="note kleg">' + ['クリア', 'ノーダメージ', 'ランクS'].map((t) => '<span>' + ic('star', 'on') + t + '</span>').join('') + '</p>';      // ★3つの 意味(面えらび・きろく)
const medals = (m) => '<span class="md">' + ['clear', 'nohit', 's'].map((k) => ic('star', m && m[k] ? 'on' : '')).join('') + '</span>';      // 左から クリア・ノーダメージ・ランクS。取った★は 金、まだは 線だけ
const FICO = { hp: 'heart', atk: 'sword', lock: 'mark', ult: 'bolt', weapon: 'star' };      // かじやの印
const bgOf = (n) => { const b = STAGES[n] && STAGES[n].theme && STAGES[n].theme.bg; return b || 'img/bg/ch' + String(n).padStart(2, '0') + '.jpg'; };
export const SENS_NAME = ['ゆっくり', 'ふつう', 'はやい'];
const TITLES = { go: 'ぼうけんに でる', kajiya: 'かじや', hensei: 'へんせい', zukan: 'ずかん', kiroku: 'きろく', settei: 'せってい' };
const MODES = [['all', 'ぜんめん とおし', '1めんから つづけて とぶ'], ['rush', 'ボスラッシュ', 'ボスだけと つづけて たたかう']];

let panel = null, tab = 'enemy', wipeStep = 0, goldT = 0, goldNow = null, goldN = 0;

export const Mura = {
  onStage: null, onMode: null, onTitle: null, onSettings: null,
  init() {
    $('mGo').addEventListener('click', () => this.open('go'));
    for (const b of document.querySelectorAll('#muraMenu .mcell')) b.addEventListener('click', () => this.open(b.dataset.p));
    $('mpBack').addEventListener('click', () => { Sfx.play('cursor'); this.close(); });
    $('muraPanel').addEventListener('click', (e) => { if (e.target === $('muraPanel')) this.close(); });
    $('zBig').addEventListener('click', () => { Sfx.play('cursor'); this.small(); });
  },
  scene(dt) { MuraScene.draw(dt); },

  // むらに入った時(と、中身が変わった時)
  render() {
    const d = Stg.d, tip = $('muraTip');
    this.gold(d.gold);
    // 1回だけの案内
    const t = !d.hints.forge && d.gold >= Math.min(...FORGE.map((f) => f.base)) ? 'G が たまった。「かじや」で つよくなれる'
      : !d.hints.hensei && Stg.owned().length > 4 ? 'なかまが ふえた。「へんせい」で えらべる' : '';
    tip.textContent = t; tip.classList.toggle('hidden', !t);
    for (const b of document.querySelectorAll('#muraMenu .mcell')) b.classList.toggle('mite', !!t && b.dataset.p === (t[0] === 'G' ? 'kajiya' : 'hensei'));
    MuraScene.set(d.party, 'ken');
    if (panel) this.draw();
  },
  // 右上の G。前に 見た時より ふえていたら 数え上がる
  gold(to) {
    const el = $('mGold'), from = goldNow, id = ++goldN, t0 = performance.now() + 260; goldNow = to;
    if (from == null || to <= from || still()) { el.textContent = fmt(to) + ' G'; return; }
    el.textContent = fmt(from) + ' G';
    const step = () => { if (id !== goldN) return; const k = Math.max(0, Math.min(1, (performance.now() - t0) / 700)); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))) + ' G'; if (k < 1) requestAnimationFrame(step); else if (el.animate) el.animate([{ transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); };
    requestAnimationFrame(step);
  },
  open(p) {
    panel = p; wipeStep = 0; Sfx.play('btn');
    const h = Stg.d.hints, k = { kajiya: 'forge', hensei: 'hensei' }[p]; if (k && !h[k] && !$('muraTip').classList.contains('hidden')) { h[k] = 1; Stg.save(); this.render(); }
    $('muraPanel').dataset.p = p; show($('muraPanel'), true); this.draw(); $('mpBody').scrollTop = 0;
    // いま遊べる一番先の面が 見えるように
    if (p === 'go') { const el = $('mpBody').querySelector('.now'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
    more($('mpBody'));
  },
  close() { if (!panel) return false; if (this.small()) return true; panel = null; show($('muraPanel'), false); return true; },

  draw() {
    const body = $('mpBody'), top = body.scrollTop;
    $('mpTitle').textContent = panel === 'settei' && wipeStep ? 'セーブを けす' : TITLES[panel] || ''; for (const u of document.querySelectorAll('.forgeUp')) u.remove();
    $('mpGold').textContent = panel === 'kajiya' ? fmt(Stg.d.gold) + ' G' : '';
    body.innerHTML = this['p_' + panel](Stg.d); $('muraPanel').classList.toggle('ask', panel === 'settei' && wipeStep > 0);
    body.scrollTop = top; Sugata.fill(body); more(body);
    for (const el of body.querySelectorAll('[data-a]')) el.addEventListener('click', () => this.act(el.dataset.a, el.dataset.v));
  },

  // ---- 窓の中身
  p_go(d) {
    let h = '<div class="seg">' + C.DIFF.map((f, i) => '<button type="button" class="' + (d.diff === i ? 'on' : '') + '" data-a="diff" data-v="' + i + '">' + f.name + '</button>').join('') + '</div>' + (d.cleared ? KLEG : '') + '<div id="stList">';
    const now = Stg.nextNo();
    for (let n = 1; n <= LAST; n++) {
      const ok = Stg.canPlay(n), k = Stg.key(n, d.diff), best = d.best[k], rank = d.ranks[k];
      const done = best || rank, next = n === now && !done, sub = done ? '<span class="r2">' + medals(d.medals[k]) + (rank ? '<i class="kr r' + rank + '">' + rank + '</i>' : '') + '</span>' : '<small>' + (!ok ? 'まだ' : next ? 'つぎは ここ!' : 'これから') + '</small>';
      h += '<button type="button" class="stbtn' + (ok ? '' : ' lock') + (next ? ' now' : '') + '" data-a="stage" data-v="' + n + '"><em>' + (ok ? n : ic('lock')) + '</em><span class="txt"><b>' + STAGE_NAMES[n] + '</b>' + sub + '</span></button>';
    }
    h += '</div>';
    if (d.cleared || URA_MEN.some((n) => Stg.uraOpen(n))) {
      h += '<p class="note uraH">うらステージ</p><div id="uraList">';
      for (const n of URA_MEN) { const no = URA_NO + n, ok = Stg.canPlay(no), k = Stg.key(no, d.diff), rank = d.ranks[k], sub = rank ? '<span class="r2">' + medals(d.medals[k]) + '<i class="kr r' + rank + '">' + rank + '</i></span>' : '<small>' + (ok ? 'いってみる?' : n + 'めん クリアで ひらく') + '</small>'; h += '<button type="button" class="stbtn ura' + (ok ? '' : ' lock') + '" data-a="stage" data-v="' + no + '"><em>' + (ok ? n : ic('lock')) + '</em><span class="txt"><b>' + (ok ? STAGES[no].name : '???') + '</b>' + sub + '</span></button>'; }
      h += '</div>';
    }
    const open = Stg.modesOpen();
    for (const [id, name, text] of MODES) {
      const m = d.modes[id][d.diff];
      h += '<button type="button" class="stbtn mode' + (open ? '' : ' lock') + '" data-a="mode" data-v="' + id + '"><span class="txt"><b>' + name + '</b><small>' + (!open ? LAST + 'めん クリアで ひらく' : m ? 'さいこう ' + fmt(m.score) + (m.clear ? '(さいごまで)' : '(' + m.n + 'めん まで)') : text) + '</small></span></button>';
    }
    return h;
  },
  p_kajiya(d) {
    let h = '';
    for (const f of FORGE) {
      const lv = d.forge[f.id], full = lv >= FORGE_MAX, cost = forgeCost(f, lv), can = !full && d.gold >= cost;
      h += '<div class="item" data-f="' + f.id + '">' + ic(FICO[f.id] || 'star') + '<span class="txt"><b>' + f.name + dots(lv, FORGE_MAX, 'pips') + '</b><small>' + (full ? 'さいごまで きたえた!' : 'つぎ: ' + f.eff[lv]) + '</small></span>' +
        '<button type="button" class="sbtn' + (can ? ' buy' : ' off') + '" data-a="forge" data-v="' + f.id + '">' + (full ? 'さいだい' : fmt(cost) + ' G') + '</button></div>';
    }
    return h;
  },
  p_hensei(d) {
    const own = Stg.owned(), rest = own.filter((x) => !d.party.includes(x));
    const row = (id, mark, on) => { const f = HERO_DEFS[id]; return '<button type="button" class="item' + (on ? ' on' : '') + (mark === 'せんとう' ? ' fixed' : '') + '" data-a="hero" data-v="' + id + '"><img class="pic" data-pic="hero:' + id + '" alt=""><span class="txt"><b>' + f.name + '</b><small>' + (HERO_TEXT[id] || f.role) + '</small></span><span class="mark' + (on ? '' : ' off') + '">' + mark + '</span></button>'; };
    let h = d.party.map((id, i) => row(id, i ? i + 1 + 'ばんめ' : 'せんとう', true)).join('');
    h += rest.length ? '<p class="note">おすと 4ばんめの なかまと いれかわる</p>' + rest.map((id) => row(id, 'おやすみ', false)).join('') : '<p class="note">なかまは 3めん クリアから ふえる</p>';
    return h;
  },
  p_zukan() {
    const list = Zukan.list(tab), seen = list.filter((x) => x.seen).length;
    let h = '<div class="seg">' + Zukan.TABS.map(([k, name]) => '<button type="button" class="' + (tab === k ? 'on' : '') + '" data-a="tab" data-v="' + k + '">' + name + '</button>').join('') + '</div>';
    h += '<p class="note">みつけた かず ' + seen + ' / ' + list.length + '</p><div class="zlist">';
    // 絵: まもの・ボス・なかまは 3D の姿(まだの物は 影絵)、ちからは しるし、みせばは 面の空の絵
    const pic = (x) => tab === 'power' ? '<span class="ico"><i class="' + (x.seen ? x.ico : 'q') + '" style="--c:' + (x.seen ? x.c : '#8890b0') + '"></i></span>' : tab === 'spot' ? '<i class="pic" style="background-image:' + (x.seen ? 'url(' + bgOf(+x.id.split('-')[0]) + ')' : 'none') + '"></i>' : '<img class="pic" data-pic="' + tab + ':' + x.id + '"' + (x.seen ? '' : ' data-dark="1"') + ' alt="">';
    for (const x of list) h += '<div class="zcell' + (x.seen ? '' : ' no') + '"' + (x.seen && tab !== 'power' ? ' data-a="big" data-v="' + x.id + '" role="button"' : '') + '>' + pic(x) + '<span class="txt"><b>' + (x.seen ? esc(x.name) : '???') + '</b><small>' + (x.seen ? (x.tag ? '<u>' + esc(x.tag) + '</u>' : '') + esc(x.desc) : esc(x.hint || 'まだ みつけていない')) + '</small></span>' + (x.seen && tab !== 'power' ? ic('mg', 'mg') : '') + '</div>';
    return h + '</div>';
  },
  p_kiroku(d) {
    // 上に まとめ、下に 面ごとの表(むずかしさ3つの いちばん いい物)
    const B = Stg.bests(); let sN = 0, md = 0, rows = '';
    for (let n = 1; n <= LAST; n++) {
      if (!STAGES[n]) continue; const m = B[n]; if (m.rank === 'S') sN++; md += !!m.clear + !!m.nohit + !!m.s;
      rows += '<tr' + (m.rank ? '' : ' class="no"') + '><td><i class="kbg" style="background-image:url(' + bgOf(n) + ')"></i></td><th>' + n + '. ' + STAGE_NAMES[n] + '<small>' + (m.score ? fmt(m.score) + 'てん' : 'まだ') + '</small></th><td><i class="kr r' + (m.rank || 'no') + '">' + (m.rank || '-') + '</i></td><td>' + medals(m) + '</td></tr>';
    }
    let h = '<div class="ksum"><div><small>ランクS</small><b>' + sN + '</b> / ' + LAST + '</div><div><small>メダル</small><b>' + md + '</b> / ' + LAST * 3 + '</div></div>' +
      KLEG + '<table class="ktab"><tbody>' + rows + '</tbody></table>';
    for (const [id, name] of MODES) { const b = Math.max(0, ...Object.values(d.modes[id]).map((x) => x.score || 0)); if (b) h += '<div class="krow"><span>' + name + '</span><b>' + fmt(b) + '</b></div>'; }
    for (const [name, v] of [['いちばんの コンボ', d.stats.maxCombo], ['どうじ ロックオン', d.stats.maxLock], ['たおした かず', d.stats.kills], ['とんだ かず', d.plays]]) h += '<div class="krow"><span>' + name + '</span><b>' + fmt(v) + '</b></div>';
    return h;
  },
  p_settei(d) {
    if (wipeStep) {
      return '<p class="note warn">' + (wipeStep === 1 ? 'すすんだ めん・G・ずかん・きろくが<br>ぜんぶ きえます。けしますか?' : 'もとには もどせません。<br>ほんとうに けしますか?') + '</p>' +
        '<div class="row2"><button type="button" class="mbtn" data-a="wipeNo">やめる</button><button type="button" class="mbtn kesu" data-a="wipeYes">' + (wipeStep === 1 ? 'けす' : 'ぜんぶ けす') + '</button></div>';
    }
    // 6つの 設定は ちゅうだん画面と 同じ 札(小さい画面でも スクロールなしで ぜんぶ 見える)
    const s = Save.data.settings, tile = (icon, name, a, v, text, off) => '<button type="button" class="sbtn tile' + (off ? ' no' : '') + '" data-a="' + a + '" data-v="' + v + '">' + ic(icon) + name + '<b>' + text + '</b></button>';
    const sw = (k, name, i) => tile(i, name, 'set', k, s[k] ? 'あり' : 'なし', !s[k]);
    return '<div class="tiles">' + sw('bgm', 'おんがく', 'music') + sw('sfx', 'こうかおん', 'sound') + sw('shake', 'がめんの ゆれ', 'shake') +
      tile('speed', 'うごき', 'sens', '', SENS_NAME[d.sens]) + tile('moji', 'じの おおきさ', 'set', 'big', s.big ? 'おおきい' : 'ふつう') + tile('image', 'がしつ', 'quality', '', s.quality === 'low' ? 'かるい' : 'ふつう') + '</div>' +
      '<p class="note head">べつの あそびかた(おまけ)</p><button type="button" class="sbtn" data-a="omake" data-v="classic/">むかしの 2D ばん</button>' +
      '<p class="note head">そのほか</p><div class="row2"><button type="button" class="sbtn" data-a="title">タイトルへ</button><button type="button" class="sbtn kesu" data-a="wipe">セーブを けす</button></div>';
  },

  // かじや: 強くした所が 光って、●が1つ ぽんと ふえ、「こうげき +8%」が 大きく出る。G は 数えながら へる
  forged(f, lv, from) {
    const el = document.querySelector('#mpBody [data-f="' + f.id + '"]'); if (!el) return; el.classList.add('kan');
    el.querySelector('.pips').innerHTML = pips(lv, FORGE_MAX, true);
    const up = document.createElement('div'); up.className = 'forgeUp'; up.innerHTML = '<small>Lv' + (lv - 1) + ' → <b>Lv' + lv + '</b></small>' + f.eff[lv - 1];
    // 行の すぐ上に 出す(名前・●・ねだんを かくさない)。中身の わくで 切れないように 窓の方へ 入れる
    const box = $('mpBody').parentElement; up.style.top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + 'px'; box.appendChild(up);
    for (let i = 0; i < 12; i++) { const s = document.createElement('i'), a = (i / 12 + 0.04) * Math.PI * 2; s.className = 'hibana'; s.style.cssText = '--x:' + (Math.cos(a) * (5 + i % 3 * 2.2)).toFixed(1) + 'rem;--y:' + (Math.sin(a) * (2.4 + i % 2 * 1.6)).toFixed(1) + 'rem;--c:' + ['#ffe06a', '#ff9a3a', '#fff6d0'][i % 3]; el.appendChild(s); }
    setTimeout(() => { up.remove(); el.classList.remove('kan'); for (const s of el.querySelectorAll('.hibana')) s.remove(); }, 1300);
    const to = Stg.d.gold, t0 = performance.now(), g = $('mpGold'), id = ++goldT, step = () => { if (id !== goldT || panel !== 'kajiya') return; const k = Math.min(1, (performance.now() - t0) / 500); g.textContent = fmt(from + (to - from) * k) + ' G'; if (k < 1) requestAnimationFrame(step); }; g.classList.remove('heru'); void g.offsetWidth; g.classList.add('heru'); step();
  },
  // ずかん: 大きい絵と 一言
  big(id) {
    const x = Zukan.list(tab).find((q) => q.id === id); if (!x || !x.seen) return;
    const bg = tab === 'spot' ? bgOf(+id.split('-')[0]) : '';
    $('zBig').innerHTML = '<div class="win box"><h2>' + esc(x.name) + '</h2><div class="zpic' + (bg ? ' keshiki' : '') + '"' + (bg ? ' style="background-image:url(' + bg + ')"' : '') + '>' + (bg ? '' : '<img data-pic="' + tab + ':' + id + '" data-big="1" alt="">') + '</div><p>' + (x.tag ? '<u>' + esc(x.tag) + '</u>' : '') + esc(x.desc) + '</p><button type="button" class="sbtn back">もどる</button></div>';
    show($('zBig'), true); Sugata.fill($('zBig'), true); Sfx.play('card');
  },
  small() { const el = $('zBig'); if (el.classList.contains('hidden') || el.classList.contains('out')) return false; show(el, false); return true; },

  // ---- 押した時
  act(a, v) {
    const d = Stg.d, s = Save.data.settings;
    if (a === 'diff') { d.diff = +v; Sfx.play('cursor'); }
    else if (a === 'stage') { if (!Stg.canPlay(+v)) { Sfx.play('ng'); return; } Stg.save(); Sfx.play('btn'); this.close(); if (this.onStage) this.onStage(+v); return; }
    else if (a === 'mode') { if (!Stg.modesOpen()) { Sfx.play('ng'); return; } Stg.save(); Sfx.play('btn'); this.close(); if (this.onMode) this.onMode(v); return; }
    else if (a === 'forge') {
      const f = FORGE.find((x) => x.id === v), lv = d.forge[v];
      if (!f || lv >= FORGE_MAX || d.gold < forgeCost(f, lv)) { Sfx.play('ng'); return; }
      const from = d.gold; d.gold -= forgeCost(f, lv); d.forge[v] = lv + 1; Sfx.play('chest'); Sfx.play('slam');
      Stg.save(); this.render(); this.forged(f, lv + 1, from); return;
    } else if (a === 'hero') {
      const i = d.party.indexOf(v); if (i === 0 || i === 1) { Sfx.play('ng'); return; }
      // 隊の人を押す = 前へ1つ / おやすみの人を押す = 4ばんめと 入れかえ。いつも4人
      if (i > 1) { d.party[i] = d.party[i - 1]; d.party[i - 1] = v; } else d.party[3] = v;
      d.party = Stg.fixParty(d.party); Sfx.play('cursor');
    } else if (a === 'tab') { tab = v; Sfx.play('cursor'); $('mpBody').scrollTop = 0; }
    else if (a === 'big') { this.big(v); return; }
    else if (a === 'set') { s[v] = !s[v]; if (this.onSettings) this.onSettings(); Sfx.play('btn'); }
    else if (a === 'sens') { d.sens = (d.sens + 1) % 3; if (this.onSettings) this.onSettings(); Sfx.play('btn'); }
    else if (a === 'quality') { s.quality = s.quality === 'low' ? 'normal' : 'low'; if (this.onSettings) this.onSettings(); Sfx.play('btn'); }
    else if (a === 'omake') { Stg.save(); location.href = v; return; }
    else if (a === 'title') { Sfx.play('btn'); this.close(); if (this.onTitle) this.onTitle(); return; }
    else if (a === 'wipe') { wipeStep = 1; Sfx.play('ng'); }
    else if (a === 'wipeNo') { wipeStep = 0; Sfx.play('cursor'); }
    else if (a === 'wipeYes') {
      if (wipeStep === 1) { wipeStep = 2; Sfx.play('ng'); }
      else { wipeStep = 0; Stg.wipe(); Sfx.play('down'); this.close(); if (this.onSettings) this.onSettings(); if (this.onTitle) this.onTitle(); return; }
    }
    Stg.save(); this.render();
  },
};
