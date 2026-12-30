// ボスの一覧。ボスのファイルを足したら、ここに1行足す(BOSS_INFO にも1行。ずかん に出る)。
import './kingpurun.js';
import './giantbasaky.js';
import './iwaotoko.js';
import './ghostlord.js';
import './drago.js';
import './icegolem.js';
import './hellbird.js';
import './blackdrago.js';
import './yamikishi.js';
import './zolga.js';
export { Bosses, BOSSES } from './base.js';

// ずかん用: id → 名前・出てくる章・ひとこと(mid = 中ボス)
export const BOSS_INFO = {
  ooPurun: { name: 'おおプルン', ch: 1, mid: true, text: 'おおきな プルン。はねて おしつぶしに くる' },
  kingPurun: { name: 'プルンおやぶん', ch: 1, text: 'プルンの おやぶん。あたまの きんの はなが じゃくてん' },
  mureOsa: { name: 'バサリンのむれ長', ch: 2, mid: true, text: 'バサリンの むれを つれた リーダー' },
  giantBasaky: { name: 'ジャイアントバサリン', ch: 2, text: 'もりの ぬし。たまの かべは たて で ぬけよう' },
  iwakoroDai: { name: 'イワコロ大', ch: 3, mid: true, text: 'まっすぐ ころがってくる おおきな いわ' },
  iwaOtoko: { name: 'イワオトコ', ch: 3, text: 'うでを ふりおろす いわの きょじん。じしん に ちゅうい' },
  yurei3: { name: 'ユウレイ3きょうだい', ch: 4, mid: true, text: 'なかよし 3にんぐみ。じゅんばんに ねらってくる' },
  ghostLord: { name: 'ゴーストロード', ch: 4, text: 'おばけの ぬし。きえたり でたり する' },
  hinotori: { name: 'ひのとり', ch: 5, mid: true, text: 'ほのおの とり。そらから とっしん してくる' },
  drago: { name: 'ドラゴ', ch: 5, text: 'かざんの りゅう。ほのおの いきは はしから じゅんに くる' },
  yukiOtoko: { name: 'ゆきおとこ', ch: 6, mid: true, text: 'ゆきだまを なげる ちからもち' },
  iceGolem: { name: 'アイスゴーレム', ch: 6, text: 'こおりの きょじん。ゆかを すべらせてくる' },
  kaminariGumo: { name: 'かみなりぐも', ch: 7, mid: true, text: 'おこった くも。かみなりを たてに おとす' },
  hellBird: { name: 'ヘルバード', ch: 7, text: 'てんくうの あばれもの。かぜで みんなを ながす' },
  yamiMadoushi: { name: 'やみのマドウシ', ch: 8, mid: true, text: 'どくの ぬま を つくる まほうつかい' },
  blackDrago: { name: 'ブラックドラゴ', ch: 8, text: 'やみの りゅう。ぬま と やみの いき に ちゅうい' },
  tetsuMonban: { name: 'てつのもんばん', ch: 9, mid: true, text: 'しろの もんを まもる よろいの へいし' },
  yamiKishi: { name: 'やみのきし', ch: 9, text: 'まおうの いちばんの けんし。れんぞくぎり が はやい' },
  shinigamiKozuchi: { name: 'しにがみコヅチ', ch: 10, mid: true, text: 'ずきんの おおきな コヅチ。とんで こづちを ふりおろす' },
  zolga: { name: 'まおうゾルガ', ch: 10, text: 'すべての まものの おう。しんの すがた を かくしている' },
};
