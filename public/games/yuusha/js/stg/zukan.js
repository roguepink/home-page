// シューティング版の ずかん: まもの・ボス・なかま・みせば。見つけた物は Stg.d.zukan に入る。
//   名前は enemy.js の DEFS・boss.js の BOSS_DEFS から読む。説明は 下の文 → DEFS の desc → 走る版の説明 の順(無くても動く)。
import { DEFS } from './enemy.js';
import { BOSS_DEFS } from './boss.js';
import { STAGES, STAGE_NAMES } from './stages/index.js';
import { URA_NO, menName } from './stages/uramen.js';
import { HERO_DEFS } from '../heroes.js';
import { ENEMY_INFO } from '../enemies.js';
import { BOSS_INFO } from '../bosses/index.js';
import { Stg, HEROES, JOIN, LAST } from './save.js';
import { POWERS } from './power.js';

const ENEMY_TEXT = {
  purun: 'じめんを はねて くる。うえに よけよう',
  basaky: 'なかまと ならんで とぶ。まとめて ロックオン',
  hanetori: 'たかい そらから たまを 3つ うつ',
  iwakoro: 'かたい いわ。ロックオンを 2つ かさねよう',
  yoroi: 'たてで たまを はじく。ロックオンが きく',
};
const BOSS_TEXT = {
  ooPurun: 'おうさまを まもる ハチの きし。やりの つきと きゅうこうかが はやい',
  kingPurun: 'きょじんの よろいを きた プルンの おう。むねの いしが じゃくてん。よろいが はじけると…',
  mureOsa: 'むれを ひきいる コウモリの おさ。きゅうこうかと ちょうおんぱ',
  giantBasaky: 'よるの もりの おう。はねを とじると むねの いしが かくれる',
  iwakoroDai: 'おおきな くちの いわ。ごろごろ ころがって くる',
  iwaOtoko: 'いせきを まもる きょじん。うでを とばすと むねの とびらが ひらく',
  yurei3: 'かま・ちょうちん・かねを もつ 3きょうだい。へるたびに にげていく',
  ghostLord: 'ろうそくの かんむりの おばけの おう。おおきな てで はさんでくる',
  hinotori: 'ほのおの とり。ひの はねと きゅうこうかに ちゅうい',
  drago: 'ようがんから でた りゅう。おこると くちが じゃくてん',
  yukiOtoko: 'こおりの つのの おおおとこ。ゆきだまを ころがす',
  iceGolem: 'こおりの おう。まわりの こおりを こわすと むねが ひらく',
  kaminariGumo: 'くもに のった かみなりの だいじん。たいこの おとで いなずま',
  hellBird: 'くろがねの おおわし。わざの あと むねの とびらが ひらく',
  yamiMadoushi: 'まほうの ほんを うかべる まどうし。つえも とんでくる',
  blackDrago: 'やみの もりの くろい りゅう。どくの きりは うえへ にげよう',
  tetsuMonban: 'おおたてと おのの もんばん。おのは もどってくる',
  yamiKishi: 'やみの けんおう。けんを ふった あとが チャンス',
  shinigamiKozuchi: 'おおづちを ふりまわす コヅチ。じひびきは うえへ',
  zolga: 'やみの おう。3かい すがたを かえる。いままでの わざも つかう',
};
// 仲間の 弾のくせ(へんせい でも使う)
export const HERO_TEXT = {
  allen: 'まっすぐな ひかりの けん',
  garudo: 'おおきな オノ。てきを つらぬく',
  mina: 'ほそくて はやい ひのたま。しるし +2',
  clif: 'あてると ハートが もどる',
  leaf: '3ぼんの や。しるしが はやい',
  jin: 'はねかえる。くるりんが はやい',
  lulu: 'おとの わ。てきの たまが おそい',
  drako: 'ちかくに つよい。しるしで もえる',
};
// みせば: 面ごとに3つ。その面を ここまで進むと 見つけたことになる(at = 面の長さの 何割か)。面の表に spots: [{ t, name, desc }] があれば そちらを使う
const SPOTS = {
  1: [['ふうしゃの むら', 'まわる はねの あいだを くぐる', 0.36], ['いしの はし', 'アーチの したを くぐりぬける', 0.68], ['はやい かわ', 'すいめん すれすれを とぶ', 0.8]],
  2: [['おおきな きの もり', 'みきの あいだを ぬって とぶ', 0.3], ['たおれた たいぼく', 'きの うろを くぐりぬける', 0.55], ['ひかる キノコの たに', 'ふしぎな ひかりの なかを とぶ', 0.8]],
  3: [['つららの みち', 'うえと したの いわを よける', 0.3], ['きゅうりゅう すべり', 'はやい みずの うえを とぶ', 0.55], ['すいしょうの ひろま', 'きらきら ひかる おおきな へや', 0.8]],
  4: [['せりあがる はかいし', 'じめんから つぎつぎ でてくる', 0.3], ['おばけの ぎょうれつ', 'よるの はかばの パレード', 0.55], ['こわれた きょうかい', 'きょうかいの なかを とびぬける', 0.8]],
  5: [['ようがんの はしら', 'ふきあがる ほのおを よける', 0.3], ['ひのたまの あめ', 'そらから ひが ふってくる', 0.55], ['かこうへ とびこめ', 'かざんの なかへ まっさかさま', 0.8]],
  6: [['こおりの はしら', 'たおれてくる はしらを よける', 0.3], ['オーロラの そら', 'ひかりの カーテンの した', 0.55], ['こおりの りゅう', 'おおきな りゅうの せなかを とぶ', 0.8]],
  7: [['くもの なか', 'くもから てきが とびだす', 0.3], ['そらの しま', 'うかぶ しまの あいだを ぬける', 0.55], ['かみなりぐも', 'いなずまを よけて すすむ', 0.8]],
  8: [['ひかる め', 'くらい もりから みている', 0.3], ['どくの きり', 'きりの うえを とぶ', 0.55], ['おおきな くもの す', 'すきまを くぐりぬける', 0.8]],
  9: [['やの あめ', 'しろから やが ふってくる', 0.3], ['はねばし', 'あがる まえに くぐれ', 0.55], ['たいほう', 'おおきな たまを よける', 0.8]],
  10: [['しろの かいろう', 'ながい ろうかを とびぬける', 0.3], ['うごく かべ', 'せまる かべの すきまへ', 0.55], ['ぎょくざの ま', 'まおうが まっている', 0.8]],
};
export function spotsOf(n) {
  const st = STAGES[n]; if (!st) return [];
  if (Array.isArray(st.spots) && st.spots.length) return st.spots.map((s, i) => ({ id: n + '-' + i, name: s.name, desc: s.desc || '', t: s.t || 0 }));
  return (SPOTS[n] || []).map((s, i) => ({ id: n + '-' + i, name: s[0], desc: s[1], t: s[2] * st.length }));
}
// 面の表に 書いてある ボス → 面の番号
function bossStage() { const m = {}; for (const n in STAGES) for (const e of STAGES[n].events || []) { const id = e.boss || e.mid; if (id && !m[id]) m[id] = +n; } return m; }

export const Zukan = {
  TABS: [['enemy', 'まもの'], ['boss', 'ボス'], ['hero', 'なかま'], ['power', 'ちから'], ['spot', 'みせば']],
  // [{ id, name, desc, tag, seen }]
  list(kind) {
    const z = Stg.d.zukan;
    if (kind === 'enemy') return Object.keys(DEFS).filter((id) => !DEFS[id].ura || z.enemy[id] || Stg.canPlay(URA_NO + 1)).map((id) => { const d = DEFS[id], r = ENEMY_INFO[d.src] || {}; return { id, name: d.name || r.name || id, desc: ENEMY_TEXT[id] || d.desc || r.text || '', tag: d.shield ? 'たて' : d.hard ? 'よろい' : '', seen: !!z.enemy[id] }; });
    if (kind === 'boss') {
      const m = bossStage();
      return Object.keys(BOSS_DEFS).filter((id) => !BOSS_DEFS[id].ura || z.boss[id] || Stg.canPlay(URA_NO + 1)).map((id) => { const d = BOSS_DEFS[id], r = BOSS_INFO[d.src] || BOSS_INFO[id] || {}, n = m[id] || r.ch || 0; return { id, n, name: d.name || r.name || id, desc: BOSS_TEXT[id] || d.desc || r.text || '', tag: (n ? menName(n) + ' ' : '') + (d.mid ? 'ちゅうボス' : 'ボス'), seen: !!z.boss[id] }; })
        .sort((a, b) => a.n - b.n);
    }
    if (kind === 'hero') return HEROES.filter((id) => HERO_DEFS[id]).map((id) => { const jn = Object.keys(JOIN).find((n) => JOIN[n] === id); return { id, name: HERO_DEFS[id].name, desc: HERO_TEXT[id] || '', tag: HERO_DEFS[id].role, seen: Stg.hasHero(id), hint: jn ? jn + 'めん クリアで なかまに なる' : '' }; });
    if (kind === 'power') return POWERS.map((p) => ({ id: p.id, name: p.name, desc: p.desc[0], tag: p.max > 1 ? 'Lv' + p.max + ' まで' : '', ico: p.ico, c: p.c, seen: !!(z.power || {})[p.id], hint: 'ごほうびで えらぶと わかる' }));
    const out = [];
    for (let n = 1; n <= LAST; n++) for (const s of spotsOf(n)) out.push({ id: s.id, name: s.name, desc: s.desc, tag: n + 'めん ' + (STAGE_NAMES[n] || ''), seen: !!z.spot[s.id] });
    return out;
  },
  // 見つけた。はじめてなら true
  see(kind, id) { const z = Stg.d.zukan[kind] || (Stg.d.zukan[kind] = {}); if (!z || z[id]) return false; z[id] = 1; return true; },
  nameOf(kind, id) { const x = this.list(kind).find((v) => v.id === id); return x ? x.name : ''; },
};
