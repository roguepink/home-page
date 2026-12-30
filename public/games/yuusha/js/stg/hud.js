// 画面の表示(シューティング版): ハート・点・コンボ・ボタン3つ・案内・3つから1つ(中身は power.js)・わざ名・けっか。
import { C } from './cfg.js';
import { S, View } from './core.js';
import { Pl } from './player.js';
import { Boss } from './boss.js';
import { Stage } from './stage.js';
import { Pow } from './power.js';
import { Sugata } from './sugata.js';
import { HERO_DEFS } from '../heroes.js';
import { Sfx } from '../sfx.js';
import { ic, show } from './ui.js';

const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const FORM_TOKUI = { tate: 'ボスむき', yoko: 'むれむき', wa: 'たまけし' };   // 隊列ボタンの下の字(得意なこと)
const HEART = (c) => ic('heart', c);
// 数の 小さな はね(つづけて 変わる時は 0.25秒に 1回だけ)
const hop = (el, k) => { const now = performance.now(); if (!el.animate || now - (el._hop || 0) < 250) return; el._hop = now; el.animate([{ transform: 'scale(' + k + ')' }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }); };
// 1回だけの 動き: class を つけなおす
const once = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
let last = {}, tipT = 0, bannerT = 0, forkA = null, forkB = null;

export const Hud = {
  init() {
    forkA = $('forkA'); forkB = $('forkB');
    this.setForm(Pl.form);
  },
  show(on) { show($('hud'), on); this.ult(null); $('banner').className = 'hidden'; bannerT = 0; S.bannerOn = false; $('hud').classList.remove('boss', 'ura'); if (on) { last = {}; $('btnUlt').classList.remove('ready'); $('bossBar').classList.remove('pika', 'k2'); $('combo').className = ''; } },
  ura(on) { $('hud').classList.toggle('ura', on); },      // 窓が 出ている間は しまう(窓の はしから 切れはしが 見えないように)
  setForm(f) { const b = $('btnForm'); b.className = 'rbtn f-' + f; b.querySelector('b').textContent = C.FORMS[f].name; b.querySelector('small').textContent = FORM_TOKUI[f] || 'たいれつ'; },

  // ひっさつの わざ名(大きい字と 出した人の顔)。id = null で 消す
  ult(id, name) {
    const el = $('ultName'); $('hud').classList.toggle('ulting', !!id); if (!id) { el.className = 'hidden'; return; }
    const f = HERO_DEFS[id], pic = Sugata.get('hero', id); el.style.setProperty('--c', f.chip); el.className = '';
    el.innerHTML = (pic ? '<img src="' + pic + '" alt="">' : '') + '<span><small>' + f.name + '</small><b>' + name + '</b></span>'; void el.offsetWidth; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  },
  // 持っている ちから(ちゅうだん画面)
  powers() { const own = Pow.owned(); return own.length ? own.map(({ p, lv }) => '<div class="pchip"><span class="ico"><i class="' + p.ico + '" style="--c:' + p.c + '"></i></span><span><b>' + p.name + (p.max > 1 ? '<em>Lv' + lv + '</em>' : '') + '</b><small>' + p.desc[lv - 1] + '</small></span></div>').join('') : ''; },
  // huge = まおうの かくせい(ほかのボスより 大きく)
  banner(a, b, warn, huge) { const el = $('banner'); for (const q of document.querySelectorAll('.bossSay, .num')) for (const m of q.getAnimations ? q.getAnimations() : []) m.cancel();      // 先に 出ていた わざの予告は 消す(かくせいで その わざは とりやめに なっている。飛んでいる字も 消す。見出しの間に 来た 予告は yokoku() が 見る)
     el.className = (warn ? 'warn' : '') + (huge ? ' huge' : ''); S.bannerOn = true; el.querySelector('b').textContent = a; el.querySelector('span').textContent = b || ''; void el.offsetWidth; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; bannerT = 2.6; },
  // 案内(html で <b> が使える)。sec = 出しておく秒(0 = 消すまで)
  glowForm() { const b = $('btnForm'); b.classList.remove('glow'); void b.offsetWidth; b.classList.add('glow'); },      // たいれつボタンを 光らせる(案内の時)
  tip(html, sec = 3.5) { const el = $('tip'); if (!html) { show(el, false); tipT = 0; return; } el.innerHTML = html; show(el, true); tipT = sec || 1e9; },

  // ボスの わざの予告(boss.js の .bossSay)。いつも 体力の帯の すぐ下(css の --sayY)に 1つだけ。見出しの下の 小さい字と 同じ文なら 出さない。出ている間は 案内を しまい、時間も 止める
  yokoku(on) {
    if (!on) S.numMin = 0;
    else if (!S.numMin || last.sayH !== innerWidth + '/' + innerHeight) {
      const r = $('bossBar').getBoundingClientRect(), em = parseFloat(getComputedStyle(document.documentElement).fontSize);
      if (r.height) { last.sayH = innerWidth + '/' + innerHeight; document.documentElement.style.setProperty('--sayY', (r.bottom + em * 1.5).toFixed(0) + 'px'); S.numMin = r.bottom + em * 5; }
    }
    const q = on ? document.querySelector('.bossSay') : null; let an = q && q.getAnimations ? q.getAnimations() : [];
    if (an.length && S.bannerOn && q.textContent === $('banner').querySelector('span').textContent) { for (const m of an) m.cancel(); an = []; }
    if (!!an.length !== !!last.yo) { last.yo = !!an.length; $('hud').classList.toggle('yokoku', last.yo); }
  },
  update(dtReal, t) {
    if (S.bannerOn !== last.bn) { last.bn = S.bannerOn; $('hud').classList.toggle('midashi', !!S.bannerOn); }      // 見出しの間は 案内を しまい、時間も 止めておく
    if (tipT > 0 && !S.bannerOn && !last.yo) { tipT -= dtReal; if (tipT <= 0) show($('tip'), false); }
    if (bannerT > 0) { bannerT -= dtReal; if (bannerT <= 0) { $('banner').className = 'hidden'; S.bannerOn = false; } }
    // ハート
    const hk = S.hp + '/' + S.hpMax;
    if (hk !== last.hk) { const pop = last.hp != null && S.hp > last.hp; last.hk = hk; const was = last.hp == null ? S.hp : last.hp; let h = ''; for (let i = 0; i < S.hpMax; i++) h += i < S.hp ? HEART(pop && i >= was ? 'pop' : '') : i < was ? '<span class="lost">' + HEART('off') + HEART('') + '</span>' : HEART('off'); $('hearts').innerHTML = h; $('hearts').className = (S.hp === 1 && S.hpMax > 1 ? 'one ' : '') + (S.hpMax > 6 ? 'many' : ''); last.hp = S.hp; }
    const sc = Math.round(S.score / 10) * 10;
    if (sc !== last.sc) { const el = $('score'); if (last.sc != null && sc - last.sc >= 500) hop(el, sc - last.sc >= 2000 ? 1.24 : 1.12); last.sc = sc; el.textContent = fmt(sc); }
    if (S.lv !== last.lv) { last.lv = S.lv; let h = 'ぶき'; for (let i = 1; i <= C.WEAPON_MAX; i++) h += '<i class="' + (i <= S.lv ? '' : 'off') + '"></i>'; $('lv').innerHTML = h; }
    // 持っている ちからの しるし(ぶきの下。点 = Lv)
    let pk = ''; for (const k in S.pw) pk += k + S.pw[k]; if (pk !== last.pk) { const w = last.pk == null ? null : last.pw; last.pk = pk; last.pw = { ...S.pw }; $('pwRow').innerHTML = Pow.owned().map(({ p, lv }) => '<span class="ico' + (!w || w[p.id] === lv ? '' : w[p.id] ? ' up' : ' new') + '"><i class="' + p.ico + '" style="--c:' + p.c + '"></i>' + (p.max > 1 ? '<u>' + '<s></s>'.repeat(lv) + '</u>' : '') + '</span>').join(''); }
    const cb = S.combo >= 2 ? S.combo : 0;
    if (cb !== last.cb) { if (cb > (last.cb || 0)) hop($('combo'), 1.24); last.cb = cb; const el = $('combo'); el.classList.toggle('kire', !cb); if (cb) el.innerHTML = '<small>コンボ</small>×' + fmt(cb); }      // 切れた時は 字を 残したまま すっと うすく
    const pr = Math.round(Stage.progress() * 200);
    if (pr !== last.pr) { last.pr = pr; $('prog').firstElementChild.style.setProperty('--w', pr / 200); }
    // ボタン
    const ug = Math.round(S.ult);
    if (ug !== last.ug) { last.ug = ug; const b = $('btnUlt'); b.style.setProperty('--g', ug ? (0.1 + ug * 0.009).toFixed(3) : 0); b.classList.toggle('ready', ug >= 100); b.lastElementChild.textContent = ug >= 100 ? 'おせる!' : ug + '%'; }
    const rg = Math.round(100 * (1 - Math.max(0, Pl.rollCd) / S.rollCd));
    if (rg !== last.rg) { last.rg = rg; const b = $('btnRoll'); b.style.setProperty('--g', rg / 100); b.classList.toggle('wait', rg < 100); }
    // ボスの体力
    const b = Boss.cur, on = !!(b && b.state !== 'in');
    if (on !== last.bossOn) { last.bossOn = on; show($('bossBar'), on); $('hud').classList.toggle('boss', on); if (on) $('bossName').textContent = b.def.name; }
    if (on) { const w = Math.round(100 * b.hp / b.maxHp); if (w !== last.bw) { last.bw = w; $('bossBar').lastElementChild.style.setProperty('--w', w / 100); } const nm = b.name || b.def.name; if (nm !== last.nm) { last.nm = nm; $('bossName').textContent = nm; } if (b.phase !== last.ph) { const el = $('bossBar'); el.classList.toggle('k2', b.phase > 1); if (b.phase > 1) once(el, 'pika'); last.ph = b.phase; } }
    this.yokoku(on);
  },

  // わかれ道の札(輪の上に出す)
  fork(a, b) { this._fa = a; this._fb = b; },
  drawFork() {
    const at = [];
    for (const [o, el] of [[this._fa, forkA], [this._fb, forkB]]) {
      if (!o || o.passed || o.z == null || o.z < -150) { show(el, false); if (o && o.passed) { if (el === forkA) this._fa = null; else this._fb = null; } continue; }
      const p = View.toScreen(o.x, o.y + o.r + 0.6, o.z);
      show(el, p.ok); if (p.ok) at.push({ el, x: p.x, y: p.y, w: el.offsetWidth });
    }
    // 遠くで 2つが くっつく時は 左右へ 同じだけ 広げる
    if (at.length === 2) { const [l, r] = at[0].x <= at[1].x ? at : [at[1], at[0]], need = (l.w + r.w) / 2 + 8 - (r.x - l.x); if (need > 0) { l.x -= need / 2; r.x += need / 2; } }
    for (const q of at) { q.el.style.left = q.x.toFixed(0) + 'px'; q.el.style.top = q.y.toFixed(0) + 'px'; }
  },

  // 3つから1つ。cb(えらんだ物, その Lv)
  cards(n, cb) {
    const pool = Pow.pick3(), host = $('cardsList'); $('banner').className = 'hidden'; bannerT = 0; S.bannerOn = false;
    host.innerHTML = ''; $('cardsSub').textContent = n > 1 ? 'つぎは ボス! 1つ えらぼう' : '3つから 1つ えらぼう';
    pool.forEach((r) => {
      const el = document.createElement('button'), lv = Pow.lv(r.id); el.type = 'button'; el.className = 'card' + (lv ? ' up' : '') + (r.magic ? ' magic' : ''); el.style.setProperty('--c', r.c);
      el.innerHTML = '<span class="ico"><i class="' + r.ico + '" style="--c:' + r.c + '"></i></span><span class="txt"><b>' + r.name + (lv ? '<em>Lv' + lv + ' → ' + (lv + 1) + '</em>' : '') + '</b><span class="desc">' + r.desc[lv] + '</span></span>';
      el.onclick = () => { show($('cards'), false); cb(r, Pow.take(r.id)); };
      host.appendChild(el);
    });
    show($('cards'), true);
    return pool;
  },

  // けっか(ふつうの面 / とおし・ラッシュ)。r.news = [['hero' か 'find', 文]…]、r.gold = もらった G、r.next = つぎの面(無ければ 0)
  result(r) {
    $('rTitle').innerHTML = '<span>' + r.head + '</span> <span>' + (r.mode ? 'せいは!' : 'クリア!') + '</span>';
    show($('rRank'), !r.mode); show($('rMedals'), !r.mode);
    $('rRank').innerHTML = '<small>ランク</small><b class="r' + r.rank + '">' + r.rank + '</b>' + (r.best ? '<em>しん<br>きろく!</em>' : '');
    // つぎの ランクまで: 「あと 12,300てんで S」「あたり 2かいまで」
    const w = r.want, wt = !w ? '' : [w.score ? '<span>あと <b>' + fmt(w.score) + '</b>てん</span>' : '', w.hits >= 0 ? '<span>あたり <b>' + w.hits + '</b>かいまで</span>' : ''].filter(Boolean).join(' '); $('rWant').innerHTML = wt ? 'つぎは <b>' + w.rank + '</b>: ' + wt : ''; show($('rWant'), !!wt);
    const md = [['クリア', true], ['ノーダメージ', r.hits === 0], ['ランク S', r.rank === 'S']];
    $('rMedals').innerHTML = md.map((m) => '<div class="medal' + (m[1] ? ' on' : '') + '"><i></i>' + m[0] + '</div>').join('');
    $('rScore').innerHTML = score(r, !!r.mode); $('rGold').innerHTML = gold(r);
    const rows = [['さいだい コンボ', '×' + fmt(r.maxCombo)], ['ロックオン', 'どうじ ×' + r.maxLock]];
    if (!r.mode) rows.push(['くぐった わっか', r.rings + ' / ' + r.ringsAll], ['あたり', r.hits + ' かい' + (r.bonus ? '<span class="plus">+' + fmt(r.bonus) + '</span>' : '')]);
    $('rStats').innerHTML = table(rows); $('rNews').innerHTML = news(r);
    $('rNext').textContent = r.next ? 'つぎの めんへ' : 'むらへ'; show($('rMura'), !!r.next); $('rRetry').parentElement.classList.toggle('san', !!r.next); $('rShare').textContent = 'おくる';
    this.ura(true); const el = $('result'), bx = el.querySelector('.box'); el.classList.remove('sema'); show(el, true);
    if (bx.scrollHeight > bx.clientHeight + 1) el.classList.add('sema');      // 1画面に 入りきらない時(大きい字・小さい画面)だけ すき間を つめる
    Goku.play(r);
  },
  over(r, canContinue) {
    $('oTitle').textContent = r.mode ? r.head : 'やられた…';
    $('oSub').textContent = r.mode ? (r.cleared ? r.cleared + 'めん クリア!' : 'つぎは もっと すすもう') : canContinue ? 'とちゅうから もういちど できます' : '';
    $('oScore').innerHTML = score(r, true); $('oGold').innerHTML = gold(r); $('oStats').innerHTML = table([['さいだい コンボ', '×' + fmt(r.maxCombo)], ['ロックオン', 'どうじ ×' + r.maxLock]]); $('oNews').innerHTML = news(r); $('oTip').innerHTML = jogen(S.hitBy);
    show($('oCont'), canContinue); show($('oShare'), !!r.mode); $('oRetry').parentElement.classList.toggle('san', !!r.mode); $('oShare').textContent = 'おくる';
    this.ura(true); show($('over'), true);
  },
};
// けっかの「ごほうび」の動き(1.9秒): 点が 数え上がって 止まる → ランクが どんと 押される → メダルが 1つずつ はまる → 新記録の はんこ。どこかに さわれば すぐ ぜんぶ出る
//   動きは css の #result.play。飛ばした さわりでは ボタンを 押さない(すぐ「つぎの めんへ」に ならない)
const Goku = {
  t0: 0, cut: 0, id: 0, evs: [], el: null,
  play(r) {
    const el = this.el = $('result'); if (!el._goku) { el._goku = true; el.addEventListener('pointerdown', () => { if (this.id) { const t = performance.now(); if (t - this.t0 < 1250) this.cut = t; this.end(); } }, true);      // メダルまで 出た あとの さわりは そのまま ボタンに とどく
    el.addEventListener('click', (e) => { if (performance.now() - this.cut < 400) { e.stopPropagation(); e.preventDefault(); } }, true); }
    this.nums = [...el.querySelectorAll('[data-n]')]; el.classList.remove('play', 'rec'); void el.offsetWidth; el.classList.add('play'); el.classList.toggle('rec', !!r.best);
    $('rKira').innerHTML = r.best || r.rank === 'S' ? Array.from({ length: 22 }, (_, i) => '<i style="left:' + ((i * 37) % 100) + '%;--d:' + ((r.mode ? 0.5 : 0.8) + (i % 7) * 0.09).toFixed(2) + 's;--x:' + (((i * 53) % 9) - 4) + 'rem;--c:' + ['#ffe06a', '#ff8ac0', '#7ae8ff', '#9affa0'][i % 4] + '"></i>').join('') : '';
    this.evs = r.mode ? [] : [[0.78, 'slam']].concat([true, r.hits === 0, r.rank === 'S'].map((v, i) => v && [1.16 + i * 0.15, 'pick']).filter(Boolean)); if (r.best) this.evs.push([r.mode ? 0.95 : 1.82, 'levelup']);
    this.stop = false; this.t0 = performance.now(); cancelAnimationFrame(this.id); this.id = requestAnimationFrame(() => this.step());
  },
  step() {
    const t = (performance.now() - this.t0) / 1000, k = 1 - Math.pow(1 - Math.min(1, t / 0.6), 3); this.put(k); if (k === 1 && !this.stop) { this.stop = true; hop($('rScore').firstElementChild, 1.16); }      // 数え終わりに ぴたっと 止まる
    while (this.evs.length && this.evs[0][0] <= t) Sfx.play(this.evs.shift()[1]);
    if (t < 1.95) this.id = requestAnimationFrame(() => this.step()); else this.id = 0;
  },
  put(k) { for (const e of this.nums) e.textContent = (e.dataset.pre || '') + fmt(+e.dataset.n * k); },
  end() { cancelAnimationFrame(this.id); this.id = 0; this.evs.length = 0; this.put(1); this.el.classList.remove('play'); },
};
// やられた時の ひとこと: いちばん 多く 当たった物に 合わせる(S.hitBy。名前は player.js の WHY と 同じ)
const TAIATARI = ['たいあたり', 'くるりんで よけよう'], WAZANI = ['わざに', 'あかい わくの そとへ'], JOGEN = {
  bullet: ['たまに', 'くるりんで はじこう'], enemy: ['てきに', 'よこに よけよう'], bolt: ['かみなり', 'あかい わくの そとへ'], meteor: ['おちた ものに', 'くるりんで よけよう'], mist: ['どくの きりに', 'うえへ とぼう'], rects: ['かべに', 'みどりの わくの なかへ'], hole: ['わの そとで', 'わの なかへ'],
  pass: TAIATARI, dive: TAIATARI, rollball: TAIATARI, punch: TAIATARI, clap: TAIATARI, slam: ['ふみつけ', 'くるりんで よけよう'], slash: WAZANI, wall: WAZANI, drago: ['ほのおに', 'あかい わくの そとへ'], hinotori: ['ほのおに', 'あかい わくの そとへ'], zolga: WAZANI };
function jogen(by) {
  const n = {}; let top = null; for (const k in by || {}) { const j = JOGEN[k] || ['しかけに', 'はやめに よけよう'], q = n[j[0]] = n[j[0]] || { j, n: 0 }; q.n += by[k]; if (!top || q.n > top.n) top = q; }
  return top ? '<span>' + top.j[0] + ' <b>' + top.n + '</b>かい →</span> <span>' + top.j[1] + '</span>' : '<span>かじやで ハートを</span> <span>ふやせるよ</span>';
}
const up = (n, pre = '') => '<span class="num0" data-n="' + Math.round(n) + '" data-pre="' + pre + '">' + pre + fmt(n) + '</span>';
const table = (rows) => rows.map((x) => '<div><span>' + x[0] + '</span><b>' + x[1] + '</b></div>').join('');
const score = (r, tag) => up(r.score) + '<small>てん</small>' + (tag && r.best ? '<em>しんきろく!</em>' : '');
const gold = (r) => 'もらった G<b>' + up(r.gold || 0, '+') + ' G</b>';
const news = (r) => (r.news || []).map((n) => '<p class="' + n[0] + '">' + n[1] + '</p>').join('');
