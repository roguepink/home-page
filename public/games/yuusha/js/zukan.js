// ずかん の中身を集める(まもの・ちから・がったいわざ・じゅもん・なかま)。見つけた物は Save.data.zukan に入っている。
//   まもの と ボスの説明は js/enemies.js の ENEMY_INFO・js/bosses/index.js の BOSS_INFO を読む(まだ無くても動く)。
//   形: ENEMY_INFO = { purun: { name: 'プルン', desc: '1行の説明' }, … }(BOSS_INFO も同じ。mid: true で中ボス)
import * as E from './enemies.js';
import * as B from './bosses/index.js';
import { SKILLS, FUSIONS } from './skills.js';
import { SPELLS } from './spells.js';
import { HERO_DEFS, HERO_ORDER } from './heroes.js';
import { Save } from './save.js';

// ENEMY_INFO が まだ無いとき用(今いる魔物)
const ENEMY_BASE = {
  purun: ['プルン', 'ぷるぷる はねて まえから くる。かずが おおい'],
  basaky: ['バサリン', 'そらを とび きゅうこうか してくる'],
  kozuchi: ['コヅチ', 'はしってきて こづちを ふりおろす'],
  yurei: ['ユウレイ', 'きえたり でたり。たまを 3ほうこうに うつ'],
  hanetori: ['ハネトリ', 'みちを よこぎって はねを おとす'],
  iwakoro: ['イワコロ', 'ころがってくる いわ。たて で よけやすい'],
  mimikka: ['ミミッカ', 'たからばこの ふりを した まもの'],
};
const HERO_DESC = {
  allen: 'けん・ゆみ・ブーメランを つかいわける',
  garudo: 'おおきな おので なぎはらう。HP が おおい',
  mina: 'てきを おう まほうの たま。じゅもんの つかいて',
  clif: 'なかまを かいふく。たまに いきかえらせる',
  leaf: 'いちばん とおくの てきを ねらいうち',
  jin: 'たんけんを はやく なげる。G と たからが ふえる',
  lulu: 'まわる やいば。みんなの こうげきが はやくなる',
  drako: 'かたの こりゅうが ほのおを はく',
};

// いろいろな形(入れ物・ならび)を { id: { name, desc, … } } にそろえる
function norm(src) {
  const out = {};
  if (!src) return out;
  const put = (id, v) => {
    if (!id || v == null) return;
    if (typeof v === 'string') out[id] = { name: v, desc: '' };
    else if (Array.isArray(v)) out[id] = { name: v[0], desc: v[1] || '' };
    else if (v.name) out[id] = { name: v.name, desc: v.desc || v.text || v.info || '', mid: !!v.mid, boss: !!v.boss };
  };
  if (Array.isArray(src)) src.forEach((v) => v && put(v.id, v)); else for (const id in src) put(id, src[id]);
  return out;
}
function enemies() {
  const info = norm(E.ENEMY_INFO), base = norm(ENEMY_BASE), out = [];
  const ids = Object.keys(info).length ? Object.keys(info) : Object.keys(base);
  for (const id of ids) out.push(Object.assign({ id }, info[id] || base[id]));
  // うらのせかい での すがた(10章クリア後か、出会ったあとに 一覧へ入る)
  const raw = E.ENEMY_INFO || {}, z = Save.data.zukan.enemy || {};
  for (const id of ids) { const u = raw[id] && raw[id].ura; if (u && u.name && (Save.data.cleared >= 10 || z['ura_' + id])) out.push({ id: 'ura_' + id, name: u.name, desc: u.text || u.desc || ((info[id] || base[id]).name + 'の うらの すがた'), tag: 'うら' }); }
  // ボス(BOSS_INFO が無ければ、名前だけ BOSSES から)
  const bi = norm(B.BOSS_INFO), defs = B.BOSSES || {};
  const bids = Object.keys(bi).length ? Object.keys(bi) : Object.keys(defs);
  for (const id of bids) {
    if (out.some((x) => x.id === id)) continue;
    const d = defs[id] || {}, v = bi[id] || { name: d.name || id, desc: '' };
    const mid = v.mid || !!d.mid;
    out.push({ id, name: v.name, desc: v.desc || (mid ? 'みちの とちゅうの つよい まもの' : 'しょうの さいごに まつ ボス'), tag: mid ? 'ちゅうボス' : 'ボス' });
  }
  return out;
}

export const Zukan = {
  TABS: [['enemy', 'まもの'], ['skill', 'ちから'], ['fusion', 'がったい'], ['spell', 'じゅもん'], ['hero', 'なかま']],
  // kind の一覧: [{ id, name, desc, tag, seen }]
  list(kind) {
    const z = Save.data.zukan[kind] || {};
    let a = [];
    if (kind === 'enemy') a = enemies();
    else if (kind === 'skill') a = Object.keys(SKILLS).map((id) => ({ id, name: SKILLS[id].name, desc: SKILLS[id].desc }));
    else if (kind === 'fusion') a = Object.keys(FUSIONS).map((id) => { const f = FUSIONS[id]; return { id, name: f.name, desc: f.desc, tag: f.mats.map((m) => (SKILLS[m] ? SKILLS[m].name : m)).join(' + ') }; });
    else if (kind === 'spell') a = SPELLS.map((s) => ({ id: s.id, name: s.name, desc: s.desc, tag: 'MP ' + s.mp }));
    else if (kind === 'hero') a = HERO_ORDER.filter((id) => HERO_DEFS[id]).map((id) => ({ id, name: HERO_DEFS[id].name, desc: HERO_DEFS[id].desc || HERO_DESC[id] || '', tag: HERO_DEFS[id].role }));
    for (const x of a) x.seen = !!z[x.id] || (kind === 'hero' && Save.data.heroes.includes(x.id));
    return a;
  },
  count(kind) { const a = this.list(kind); return { seen: a.filter((x) => x.seen).length, total: a.length }; },
  // いま見つけている物の しるし(あとで newSince に渡すと、その後に見つけた物の名前が分かる)
  snapshot() { const s = new Set(); for (const [k] of this.TABS) for (const x of this.list(k)) if (x.seen) s.add(k + ':' + x.id); return s; },
  newSince(snap) { const out = []; for (const [k] of this.TABS) for (const x of this.list(k)) if (x.seen && !snap.has(k + ':' + x.id)) out.push(x.name); return out; },
};
