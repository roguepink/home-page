// 2026-12-27 ノブさん「年賀状を簡単に出せる仕組み。フラワーレターならではの花を咲かせる・羊年(2027 未)の干支・ちゃちゃっと作れる」
// 同じ日の2回目「写真を入れて そのまま LINE で送れる形・言葉をたくさん・花が咲くものを何種類も」
// 動く年賀状の絵(20のデザイン。2026-12-31 に9→20。新しい11個は more.tsx)。外の絵や部品は使わず、ここで線と形から描く(軽い・はがきの画像にしても くっきり)。
//
// 作りの決まり
// - はがきと同じ縦横(100×148mm)= viewBox 1000×1480。
// - 動きは CSS。「動きなし」の見た目 = 咲き終わった最後の見た目(はがきの画像にするときは動きを止めて描く)。
// - 文字は SVG の <text> 1つずつ(縦書きは1文字ずつ置く)。同じ並び(layoutTexts)を、はがきの画像を描くとき(canvas)にも使う。
// - 文字の置き場所は LAY(デザインごとの決まり)にまとめた。
// - ぼかしのフィルターは使わない(iPhone で黒い四角が出たことがある)。
import type { CSSProperties, ReactNode } from "react";
import { AMB, Ambient, MORE_ART } from "./more";

export type DesignId =
  | "ume" | "tsubaki" | "botan" | "hinode" | "fukujuso" | "suisen" | "hanawa" | "shashin_ume" | "shashin_hana"
  // 2026-12-31 に足した11個
  | "kadomatsu" | "tsuru" | "ougi" | "hagoita" | "mizuhiki" | "hinomaru" | "kinsen" | "kagami" | "temari" | "mokomoko" | "shashin_kadomatsu";
export type GreetId = "kinga" | "kyoga" | "geishun" | "shoshun" | "hatsuharu" | "gasho" | "akeome" | "happy" | "akeome2";
export type FontKey = "brush" | "min" | "maru" | "script";
export type Fonts = Record<FontKey, string>;

/** p = 預けた写真の番号(写真のデザインだけ) */
export type Card = { d: DesignId; g: GreetId; m: string; f: string; t: string; p?: string; b?: number };

const TATE: GreetId[] = ["kinga", "kyoga", "akeome", "geishun", "shoshun", "hatsuharu", "gasho"];
const YOKO: GreetId[] = ["kinga", "kyoga", "akeome2", "geishun", "shoshun", "hatsuharu", "gasho", "happy"];

export type Cat = "gouka" | "hana" | "simple" | "kawaii" | "photo";
export const CATS: { k: Cat | "all"; name: string }[] = [
  { k: "all", name: "すべて" },
  { k: "gouka", name: "豪華" },
  { k: "hana", name: "お花" },
  { k: "simple", name: "シンプル" },
  { k: "kawaii", name: "かわいい" },
  { k: "photo", name: "写真入り" },
];
const POP: GreetId[] = ["akeome2", "happy", "kinga", "geishun", "hatsuharu", "gasho"];

// 並びは「選ぶ画面」の順(2026-12-31 に20個へ。豪華なものから)
export const DESIGNS: { id: DesignId; name: string; note: string; greets: GreetId[]; cat: Cat[]; photo?: boolean; isNew?: boolean }[] = [
  { id: "kadomatsu", name: "門松と金箔", note: "漆の黒に金箔。門松が 床に映る、いちばん豪華な年賀状", greets: TATE, cat: ["gouka"], isNew: true },
  { id: "botan", name: "金屏風に牡丹", note: "金のびょうぶに、大輪の牡丹がひらく 華やかな年賀状", greets: TATE, cat: ["gouka", "hana"] },
  { id: "tsuru", name: "鶴と朱赤", note: "朱赤の地に 金の日。三羽の鶴が 舞う", greets: TATE, cat: ["gouka"], isNew: true },
  { id: "ougi", name: "ひらく扇", note: "扇が 一本ずつ開いて、金の波と梅が うかぶ", greets: YOKO, cat: ["gouka", "hana"], isNew: true },
  { id: "hagoita", name: "羽子板と羽根", note: "押絵の花の羽子板に、羽根が 飛んでくる", greets: TATE, cat: ["gouka", "hana"], isNew: true },
  { id: "tsubaki", name: "椿と金のひつじ", note: "紺に金、椿が咲く 大人の年賀状", greets: TATE, cat: ["gouka", "hana"] },
  { id: "hinode", name: "初日の出と松竹梅", note: "富士に初日がのぼり、松と竹と梅がそろう", greets: TATE, cat: ["gouka"] },
  { id: "ume", name: "紅梅とひつじ", note: "白い和紙に、紅梅がひらく", greets: TATE, cat: ["hana"] },
  { id: "suisen", name: "水仙", note: "すっと立つ水仙。静かで 上品な年賀状", greets: TATE, cat: ["hana", "simple"] },
  { id: "fukujuso", name: "雪と福寿草", note: "雪の中に、春をよぶ 黄色い福寿草", greets: YOKO, cat: ["hana"] },
  { id: "mizuhiki", name: "紅白の水引", note: "白い和紙に、水引が 結ばれていく。上品でシンプル", greets: YOKO, cat: ["simple"], isNew: true },
  { id: "hinomaru", name: "朱の丸", note: "白に 朱の日がのぼる。いちばんシンプル", greets: YOKO, cat: ["simple"], isNew: true },
  { id: "kinsen", name: "紺に金の線", note: "線で描いた ひつじと梅。モダンな年賀状", greets: YOKO, cat: ["simple"], isNew: true },
  { id: "kagami", name: "鏡餅とひつじ", note: "お餅が ぽよんと のる、かわいい年賀状", greets: POP, cat: ["kawaii"], isNew: true },
  { id: "temari", name: "手まり ころころ", note: "手まりが 転がってきて、椿が咲く", greets: POP, cat: ["kawaii", "hana"], isNew: true },
  { id: "hanawa", name: "花かんむりのひつじ", note: "花の輪が 順に咲く、やさしい色", greets: ["akeome2", "happy", "kinga", "geishun", "hatsuharu"], cat: ["kawaii", "hana"] },
  { id: "mokomoko", name: "もこもこ ひつじ", note: "虹の野原で、ひつじが ぴょんぴょん", greets: POP, cat: ["kawaii"], isNew: true },
  { id: "shashin_kadomatsu", name: "写真と門松", note: "金の地に 写真。左右に 小さな門松", greets: YOKO, cat: ["photo"], photo: true, isNew: true },
  { id: "shashin_ume", name: "写真と紅梅", note: "ご家族の写真を入れて、まわりに紅梅が咲く", greets: YOKO, cat: ["photo", "hana"], photo: true },
  { id: "shashin_hana", name: "写真と花の額", note: "写真のまわりを、やさしい色の花がかこむ", greets: YOKO, cat: ["photo", "hana"], photo: true },
];

export const GREETS: Record<GreetId, { label: string; note: string }> = {
  kinga: { label: "謹賀新年", note: "目上の方にも" },
  kyoga: { label: "恭賀新年", note: "目上の方・お仕事に" },
  shoshun: { label: "頌春", note: "どなたにも・品よく" },
  hatsuharu: { label: "初春", note: "やわらかく" },
  akeome: { label: "あけましておめでとうございます", note: "どなたにも" },
  geishun: { label: "迎春", note: "短く すっきり" },
  gasho: { label: "賀正", note: "親しい方・お友だちに" },
  akeome2: { label: "あけまして おめでとうございます", note: "どなたにも" },
  happy: { label: "HAPPY NEW YEAR", note: "お友だち・家族に" },
};

// 年賀状のことばの決まり: 「去年」は使わない(昨年・旧年)、「新年あけまして」は重ねことばなので使わない、
// 「よいお年を」は年末のあいさつなので使わない
// 2026-12-31 見直し: 送る相手を選ぶと、そのグループの ひとこと と、合うあいさつ(g の順で、デザインにあるもの)に そろう
export const MESSAGE_GROUPS: { name: string; g: GreetId[]; list: string[] }[] = [
  {
    name: "目上の方・お仕事",
    g: ["kinga", "kyoga"],
    list: [
      "昨年は大変お世話になりました。本年もどうぞよろしくお願いいたします。",
      "旧年中は格別のご厚情を賜り、厚く御礼申し上げます。",
      "皆さまのご健康とご多幸を、心よりお祈り申し上げます。",
      "本年も変わらぬお引き立てのほど、よろしくお願い申し上げます。",
      "本年も より一層 精進してまいります。どうぞよろしくお願いいたします。",
      "貴社のますますのご発展を、心よりお祈り申し上げます。",
      "寒さ厳しき折、どうぞご自愛くださいませ。",
    ],
  },
  {
    name: "親せき・ご近所",
    g: ["kinga", "akeome", "akeome2"],
    list: [
      "旧年中はありがとうございました。今年もよろしくお願いします。",
      "皆さまお元気でお過ごしでしょうか。本年もどうぞよろしく。",
      "今年も みんなで集まれるのを、楽しみにしています。",
      "今年こそ ゆっくり会えるのを、楽しみにしています。",
      "家族みんな元気にしています。本年もどうぞよろしく。",
      "穏やかで あたたかい一年に なりますように。",
      "お身体を大切に、よい一年をお過ごしください。",
    ],
  },
  {
    name: "お友だち",
    g: ["akeome", "akeome2", "happy", "gasho"],
    list: [
      "今年も たくさん会えますように。どうぞよろしくね。",
      "今年も いっぱい笑おうね。よろしく!",
      "昨年は ありがとう。今年も どうぞよろしく!",
      "今年は どこか一緒に出かけようね。",
      "また ごはん行こうね。今年もよろしく!",
      "新しい一年が、すてきな年になりますように。",
    ],
  },
  {
    name: "家族へ",
    g: ["akeome", "akeome2", "happy"],
    list: [
      "いつも ありがとう。今年も 元気に過ごそうね。",
      "今年も 家族みんな 笑顔で過ごせますように。",
      "お父さん お母さん、今年も 体に気をつけてね。",
      "離れていても、いつも思っています。今年もよろしくね。",
      "今年も おいしいごはん、一緒に食べようね。",
      "孫たちの成長を、今年も楽しみにしています。",
    ],
  },
  {
    name: "近況・ご報告",
    g: ["kinga", "akeome", "akeome2"],
    list: [
      "おかげさまで、家族みんな元気に過ごしております。",
      "昨年 引っ越しをしました。お近くにお越しの際は、ぜひお立ち寄りください。",
      "昨年 家族が一人増えました。にぎやかな毎日です。",
      "昨年 結婚いたしました。二人で力を合わせてまいります。",
      "今年は 新しいことに 挑戦する一年にします。",
      "今年も 自分のペースで、楽しく過ごしていきます。",
    ],
  },
  {
    name: "ひつじ年らしく",
    g: ["akeome", "akeome2", "kinga"],
    list: [
      "ひつじのように、穏やかで やさしい一年になりますように。",
      "もこもこの ひつじのように、あたたかい一年を。",
      "ふわふわ もこもこ、幸せいっぱいの一年に。",
      "未年の今年も、一歩ずつ 前へ進んでいきます。",
      "家族そろって、ひつじのように なかよく過ごします。",
      "ひつじ年も、のんびり 笑顔で いきましょう。",
    ],
  },
  {
    name: "みじかく",
    g: ["geishun", "gasho", "shoshun"],
    list: ["本年もよろしくお願いいたします。", "今年もよろしくね。", "ご多幸をお祈りいたします。", "よい一年になりますように。", "笑顔あふれる一年に。"],
  },
];
export const MESSAGES = MESSAGE_GROUPS.flatMap((g) => g.list);

export const W = 1000;
export const H = 1480;

/** 写真の額の位置(写真のデザイン) */
export const PHOTO_BOX: Partial<Record<DesignId, { x: number; y: number; w: number; h: number }>> = {
  shashin_ume: { x: 110, y: 300, w: 780, h: 585 },
  shashin_hana: { x: 140, y: 350, w: 720, h: 540 },
  shashin_kadomatsu: { x: 110, y: 300, w: 780, h: 585 },
};

// ---------- 文字の並び(画面の SVG と、はがきの画像の canvas で同じものを使う) ----------
export type TextItem = {
  s: string;
  x: number;
  y: number;
  size: number;
  font: FontKey;
  fill: string;
  anchor: "middle" | "start" | "end";
  mid?: boolean; // 縦書きの1文字(まん中そろえ)
  weight?: number;
  delay: number; // 秒
  kind: "greet" | "seal" | "msg" | "sub";
  spacing?: number; // 横文字の字間(px)
};

/** 日本語の行わけ: まず「。」で区切った文ごとに行にのせ(文の途中で切れにくい)、長い文だけ字数で切る */
export function wrapJa(text: string, per: number, maxLines: number): string[] {
  const t = text.replace(/\s+/g, " ").trim();
  if (!t) return [];
  const sentences = t.match(/[^。!?！？]+[。!?！？]*/g) ?? [t];
  const lines: string[] = [];
  let cur = "";
  for (const sRaw of sentences) {
    const s = sRaw.trim();
    if (!s) continue;
    if (Array.from(cur + s).length <= per) {
      cur += s;
      continue;
    }
    if (cur) lines.push(cur);
    cur = "";
    if (Array.from(s).length <= per) cur = s;
    else {
      const parts = splitNice(s, per);
      lines.push(...parts.slice(0, -1));
      cur = parts[parts.length - 1] ?? "";
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

/** 「。」「、」や空白の切れ目で、1行に入るだけ つめて並べる */
function wrapTsume(text: string, per: number): string[] {
  const parts = text.replace(/\s+/g, " ").trim().match(/[^。!?！？、, ]+[。!?！？、, ]*/g) ?? [];
  const lines: string[] = [];
  let cur = "";
  for (const p of parts) {
    if (Array.from((cur + p).trimEnd()).length <= per) {
      cur += p;
      continue;
    }
    if (cur.trim()) lines.push(cur.trim());
    cur = "";
    if (Array.from(p.trimEnd()).length <= per) cur = p;
    else {
      const w = wrapChars(p, per);
      lines.push(...w.slice(0, -1));
      cur = w[w.length - 1] ?? "";
    }
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

/**
 * ひとことを カードに並べる。書いた字は 1字も消さない。字の大きさは いつも同じ。
 * - ふだん(3行に入る)は 今までどおり
 * - 入りきらないときは 行の間をつめて 4行まで。それでも多ければ 切れ目でつめる → 最後は字数でつめる
 *   (1行19字、つめるときは21字まで。60字なら 字数でつめれば かならず 4行に入る)
 * gap = ひとことと日付の間、name = 日付と名前の間(4行のときは つめて、下にはみ出さないようにする)
 */
export function layMsg(text: string): { lines: string[]; step: number; gap: number; name: number } {
  const PER = 19;
  const a = wrapJa(text, PER, 99);
  const san = (lines: string[]) => (lines.length <= 2 ? { lines, step: 60, gap: 26, name: 76 } : { lines, step: 56, gap: 24, name: 72 });
  const yon = (lines: string[]) => ({ lines, step: 48, gap: 16, name: 62 });
  if (a.length <= 3) return san(a);
  const b = wrapTsume(text, PER);
  if (b.length <= 3) return san(b);
  if (a.length <= 4) return yon(a);
  if (b.length <= 4) return yon(b);
  // 1行を 21字まで ゆるして、切れ目でつめる(「。」の所で行が変わるので 読みやすい)
  const c = wrapTsume(text, 21);
  if (c.length <= 4) return yon(c);
  // それでも入らない文(切れ目が少ない)は、行の長さをそろえて 字数でつめる
  const t = text.replace(/\s+/g, " ").trim();
  const n = Array.from(t).length;
  return yon(wrapChars(t, Math.ceil(n / Math.ceil(n / PER))));
}

/** 長い文を、空白や「、」の切れ目で、なるべく同じ長さに分ける(「…ますよ/うに。」のような切れ方をさける) */
function splitNice(text: string, per: number): string[] {
  const ch = Array.from(text);
  const n = ch.length;
  const k = Math.ceil(n / per); // 何行にするか
  if (k <= 1) return [text];
  const out: string[] = [];
  let start = 0;
  for (let line = 1; line < k; line++) {
    const ideal = start + Math.round((n - start) / (k - line + 1));
    let best = -1;
    let bestScore = Infinity;
    for (let i = start + 4; i < n - 2 && i - start <= per; i++) {
      const prev = ch[i - 1];
      if (prev !== " " && prev !== "、" && prev !== "," && ch[i] !== " ") continue;
      const score = Math.abs(i - ideal);
      if (score < bestScore && n - i <= per * (k - line)) {
        best = i;
        bestScore = score;
      }
    }
    if (best < 0) return wrapChars(text, Math.ceil(n / k) + 1);
    out.push(ch.slice(start, best).join("").trim());
    start = best;
  }
  out.push(ch.slice(start).join("").trim());
  return out;
}

function wrapChars(text: string, per: number): string[] {
  const chars = Array.from(text);
  const lines: string[] = [];
  let cur = "";
  const noHead = "、。」』)!?ー…・,."; // 行の頭に置かない字
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (Array.from(cur).length >= per && !noHead.includes(c)) {
      lines.push(cur);
      cur = "";
      if (c === " ") continue;
    }
    cur += c;
  }
  if (cur) lines.push(cur);
  return lines.map((l) => l.trim());
}

function vertical(text: string, x: number, top: number, size: number, step: number, base: Pick<TextItem, "font" | "fill" | "kind">, d0: number, dd: number): TextItem[] {
  return Array.from(text).map((s, i) => ({ ...base, s, x, y: top + i * step + step / 2, size, anchor: "middle", mid: true, delay: d0 + i * dd }));
}

// デザインごとの文字の決まり
type Lay = {
  fam: "tate" | "yoko";
  ink: string; // あいさつ
  sub: string; // ひとこと・名前
  date: string;
  dateText: string;
  msgFont: FontKey;
  msgY: number;
  // 縦書き
  gx?: number;
  topK?: number; // 4字・2字のあいさつの上
  k4?: [number, number]; // 4字の 大きさ・間
  topA?: number; // あけまして… の上
  a2?: [number, number]; // あけまして / おめでとうございます の大きさ
  seal?: { bg: string; line: string; ink: string; side?: boolean };
  // 横書き
  yokoY?: number;
  yokoFont?: FontKey;
  yokoK?: [number, number]; // 4字のあいさつの 大きさ・間
  atena?: [number, number];
};
const LAY: Record<DesignId, Lay> = {
  ume: { fam: "tate", ink: "#1f1a17", sub: "#3a2e28", date: "#8a6a3c", dateText: "令和九年 元旦", msgFont: "min", msgY: 1135, gx: 790, topK: 360, k4: [140, 142], topA: 300, a2: [78, 58], seal: { bg: "#c8283f", line: "#fffaf2", ink: "#fffaf2" } },
  tsubaki: { fam: "tate", ink: "#f1d38a", sub: "#f4ead6", date: "#d9bb72", dateText: "令和九年 元旦", msgFont: "min", msgY: 1150, gx: 500, topK: 175, k4: [128, 132], topA: 160, a2: [72, 52], seal: { bg: "#e2bd62", line: "#14213d", ink: "#14213d", side: true } },
  botan: { fam: "tate", ink: "#2a1a12", sub: "#3a2a1e", date: "#7a5a2c", dateText: "令和九年 元旦", msgFont: "min", msgY: 1140, gx: 800, topK: 340, k4: [136, 140], topA: 300, a2: [76, 56], seal: { bg: "#b8202f", line: "#fff6e0", ink: "#fff6e0" } },
  hinode: { fam: "tate", ink: "#fffaf0", sub: "#3a2e28", date: "#8a6a3c", dateText: "令和九年 元旦", msgFont: "min", msgY: 1150, gx: 805, topK: 150, k4: [118, 122], topA: 130, a2: [64, 48], seal: { bg: "#d0303f", line: "#fffaf0", ink: "#fffaf0" } },
  fukujuso: { fam: "yoko", ink: "#2f4a66", sub: "#3a4656", date: "#6a86a2", dateText: "令和九年 元旦", msgFont: "min", msgY: 1150, yokoY: 200, yokoFont: "brush" },
  suisen: { fam: "tate", ink: "#22303a", sub: "#2e3a40", date: "#6a7a70", dateText: "令和九年 元旦", msgFont: "min", msgY: 1155, gx: 790, topK: 200, k4: [128, 132], topA: 180, a2: [72, 54], seal: { bg: "#c8283f", line: "#fffaf2", ink: "#fffaf2" } },
  hanawa: { fam: "yoko", ink: "#b0466a", sub: "#5a4048", date: "#c48aa0", dateText: "2027 ひつじ年 元旦", msgFont: "maru", msgY: 1170, yokoY: 232, yokoFont: "maru", atena: [90, 110] },
  shashin_ume: { fam: "yoko", ink: "#1f1a17", sub: "#3a2e28", date: "#8a6a3c", dateText: "令和九年 元旦", msgFont: "min", msgY: 1010, yokoY: 140, yokoFont: "brush", atena: [80, 96], yokoK: [108, 128] },
  shashin_hana: { fam: "yoko", ink: "#b0466a", sub: "#5a4048", date: "#c48aa0", dateText: "2027 ひつじ年 元旦", msgFont: "maru", msgY: 1030, yokoY: 140, yokoFont: "maru", atena: [80, 92], yokoK: [112, 132] },
  // 2026-12-31 に足した11個
  kadomatsu: { fam: "tate", ink: "#f3d68e", sub: "#f4ead6", date: "#d9bb72", dateText: "令和九年 元旦", msgFont: "min", msgY: 1150, gx: 500, topK: 180, k4: [128, 132], topA: 165, a2: [72, 52], seal: { bg: "#e2bd62", line: "#2a1216", ink: "#2a1216", side: true } },
  tsuru: { fam: "tate", ink: "#fff4dc", sub: "#fff1df", date: "#f3d38a", dateText: "令和九年 元旦", msgFont: "min", msgY: 1150, gx: 820, topK: 360, k4: [124, 130], topA: 340, a2: [70, 52], seal: { bg: "#f1d38a", line: "#a5162c", ink: "#a5162c" } },
  ougi: { fam: "yoko", ink: "#8e1a2a", sub: "#3a2a22", date: "#9a7a3c", dateText: "令和九年 元旦", msgFont: "min", msgY: 1160, yokoY: 190, yokoFont: "brush" },
  hagoita: { fam: "tate", ink: "#2a1a12", sub: "#3a2a1e", date: "#8a6a3c", dateText: "令和九年 元旦", msgFont: "min", msgY: 1150, gx: 810, topK: 330, k4: [128, 132], topA: 300, a2: [72, 54], seal: { bg: "#c8283f", line: "#fffaf2", ink: "#fffaf2" } },
  mizuhiki: { fam: "yoko", ink: "#a3172b", sub: "#3a2e28", date: "#8a6a3c", dateText: "令和九年 元旦", msgFont: "min", msgY: 1090, yokoY: 760, yokoFont: "brush" },
  hinomaru: { fam: "yoko", ink: "#b3202c", sub: "#2a2320", date: "#8a6a3c", dateText: "令和九年 元旦", msgFont: "min", msgY: 1110, yokoY: 900, yokoFont: "brush" },
  kinsen: { fam: "yoko", ink: "#f1d38a", sub: "#f4ead6", date: "#d9bb72", dateText: "令和九年 元旦", msgFont: "min", msgY: 1150, yokoY: 200, yokoFont: "min" },
  kagami: { fam: "yoko", ink: "#d2304a", sub: "#5a3a36", date: "#c0808a", dateText: "2027 ひつじ年 元旦", msgFont: "maru", msgY: 1160, yokoY: 230, yokoFont: "maru", atena: [84, 176] },
  temari: { fam: "yoko", ink: "#c0395a", sub: "#4a3a40", date: "#b08aa0", dateText: "2027 ひつじ年 元旦", msgFont: "maru", msgY: 1160, yokoY: 230, yokoFont: "maru", atena: [200, 108] },
  mokomoko: { fam: "yoko", ink: "#e8487a", sub: "#5a4048", date: "#c48aa0", dateText: "2027 ひつじ年 元旦", msgFont: "maru", msgY: 1160, yokoY: 230, yokoFont: "maru", atena: [90, 110] },
  shashin_kadomatsu: { fam: "yoko", ink: "#7a1420", sub: "#3a2614", date: "#7a5a2c", dateText: "令和九年 元旦", msgFont: "min", msgY: 1010, yokoY: 140, yokoFont: "brush", atena: [80, 96], yokoK: [108, 128] },
};

export function layoutTexts(c: Card): TextItem[] {
  const L = LAY[c.d];
  const out: TextItem[] = [];
  const base = { font: "brush" as FontKey, fill: L.ink, kind: "greet" as const };
  if (L.fam === "tate") {
    const gx = L.gx!;
    let bottom = 0;
    if (c.g !== "akeome" && c.g !== "akeome2" && c.g !== "happy") {
      const t = GREETS[c.g].label;
      const [size, step] = t.length === 4 ? L.k4! : [Math.round(L.k4![0] * 1.36), Math.round(L.k4![1] * 1.45)];
      out.push(...vertical(t, gx, L.topK!, size, step, base, 3.0, 0.32));
      bottom = L.topK! + step * t.length;
    } else {
      const [big, sm] = L.a2!;
      out.push(...vertical("あけまして", gx + 48, L.topA!, big, big + 2, base, 3.0, 0.16));
      out.push(...vertical("おめでとうございます", gx - 46, L.topA! + big + 2, sm, sm + 2, base, 3.8, 0.12));
      bottom = L.topA! + big + 2 + (sm + 2) * 10;
    }
    if (L.seal) {
      const side = L.seal.side && c.g === "akeome";
      out.push({ s: "未", x: side ? gx + 112 : gx, y: (side ? bottom - 50 : bottom + 50) + 2, size: 62, font: "min", weight: 800, fill: L.seal.ink, anchor: "middle", mid: true, delay: 4.7, kind: "seal" });
    }
  } else {
    const y = L.yokoY!;
    const f = L.yokoFont!;
    if (c.g === "happy") {
      out.push({ s: "Happy New Year", x: 500, y: y + 18, size: 118, font: "script", fill: L.ink, anchor: "middle", delay: 3.1, kind: "greet" });
      out.push({ s: "2027", x: 500, y: y + 130, size: 84, font: "maru", weight: 700, fill: L.date, anchor: "middle", delay: 3.6, kind: "greet", spacing: 18 });
    } else if (c.g === "akeome2" || c.g === "akeome") {
      out.push({ s: "あけまして", x: 500, y, size: 82, font: f, weight: 700, fill: L.ink, anchor: "middle", delay: 3.1, kind: "greet", spacing: 6 });
      out.push({ s: "おめでとうございます", x: 500, y: y + 104, size: 70, font: f, weight: 700, fill: L.ink, anchor: "middle", delay: 3.5, kind: "greet", spacing: 2 });
    } else {
      const t = GREETS[c.g].label;
      const [k4s, k4g] = L.yokoK ?? [128, 150];
      const size = t.length === 4 ? k4s : Math.round(k4s * 1.25);
      Array.from(t).forEach((s, i, a) => {
        const gap = t.length === 4 ? k4g : Math.round(k4g * 1.33);
        out.push({ s, x: 500 + (i - (a.length - 1) / 2) * gap, y: y + 70, size, font: f, weight: 700, fill: L.ink, anchor: "middle", delay: 3.0 + i * 0.3, kind: "greet" });
      });
    }
  }
  // 3行に入らない長いひとことは、行の間をつめて 4行まで(字の大きさは同じ・下の名前の位置は動かない)
  const M = layMsg(c.m);
  const lines = M.lines;
  const my = L.msgY;
  lines.forEach((s, i) => out.push({ s, x: 500, y: my + i * M.step, size: 38, font: L.msgFont, fill: L.sub, anchor: "middle", weight: L.msgFont === "maru" ? 500 : 600, delay: 5.0 + i * 0.25, kind: "msg" }));
  const ly = my + Math.max(lines.length, 1) * M.step + M.gap;
  out.push({ s: L.dateText, x: 500, y: ly, size: 30, font: L.msgFont, fill: L.date, anchor: "middle", weight: 500, delay: 5.7, kind: "sub", spacing: 4 });
  if (c.f) out.push({ s: c.f, x: 500, y: ly + M.name, size: 44, font: L.msgFont, fill: L.sub, anchor: "middle", weight: L.msgFont === "maru" ? 700 : 600, delay: 6.0, kind: "sub", spacing: 4 });
  if (c.t) {
    const [ax, ay] = L.atena ?? [96, 128];
    out.push({ s: c.t, x: ax, y: ay, size: 36, font: L.msgFont, fill: c.d === "hinode" ? "#fffaf0" : L.sub, anchor: "start", weight: L.msgFont === "maru" ? 700 : 600, delay: 5.9, kind: "sub" });
  }
  return out;
}

/**
 * 文字の台: ひとこと・日付・名前の うしろに敷く、地の色の やわらかい帯。
 * 絵の線や模様(波・写りこみ・金の帯)が 文字にかぶって読みにくいのを ふせぐ。
 * ぼかしのフィルターは使わない(iPhone で黒い四角になる)。少しずつ小さい角丸を 重ねて ふちを やわらげる。
 * 色は そのデザインの 文字のあたりの地の色。mokomoko は もとから白い台があるので 敷かない。
 */
const DAI: Partial<Record<DesignId, string>> = {
  ume: "#f9f1e2", tsubaki: "#0c142c", botan: "#f6e3a8", hinode: "#fbf4e6", fukujuso: "#ffffff", suisen: "#eff2ea", hanawa: "#fff7ec",
  shashin_ume: "#f9f1e2", shashin_hana: "#fff5ec", kadomatsu: "#22120f", tsuru: "#a4182a", ougi: "#f6e9cf", hagoita: "#f6e9d0",
  mizuhiki: "#f9f3e6", hinomaru: "#fcf9f2", kinsen: "#0b1530", kagami: "#fde8df", temari: "#fcf8ee", shashin_kadomatsu: "#f1d894",
};
const DAI_N = 8; // 重ねる枚数
/** 台を 絵の途中に敷くデザイン(それぞれの絵の中で {dai} を置いている)。ほかは 絵のいちばん上に敷く */
const DAI_NAKA = new Set<DesignId>(["ume", "tsubaki", "hinode", "suisen", "shashin_ume", "tsuru", "ougi", "hagoita", "mizuhiki"]);
export function daiOf(d: DesignId, texts: TextItem[]): { fill: string; x: number; y: number; w: number; h: number }[] {
  const fill = DAI[d];
  const mid = texts.filter((t) => (t.kind === "msg" || t.kind === "sub") && t.anchor === "middle");
  if (!fill || !mid.length) return [];
  const top = Math.min(...mid.map((t) => t.y - t.size)) - 12;
  const bot = Math.max(...mid.map((t) => t.y + t.size * 0.28)) + 4;
  // 外がわ(いちばん うすい)→ 内がわの順。ふちは 左右 48・上下 30 の はばで うすくなる
  return Array.from({ length: DAI_N }, (_, k) => {
    const fx = 48 - k * (48 / DAI_N);
    const fy = 30 - k * (30 / DAI_N);
    return { fill, x: 112 - fx, y: top - fy, w: 776 + fx * 2, h: bot - top + fy * 2 };
  });
}

export function sealOf(d: DesignId) {
  return LAY[d].seal;
}

// ---------- 小さな道具 ----------
export function rnd(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export const dl = (sec: number): CSSProperties => ({ animationDelay: `${sec.toFixed(2)}s` });

/** 梅の花(5枚の丸い花びら) */
export function Ume({ x, y, r, rot = 0, delay, fill, center = "#f4c95d", stamen = "#a8781e" }: { x: number; y: number; r: number; rot?: number; delay: number; fill: string; center?: string; stamen?: string }) {
  const petals = [0, 1, 2, 3, 4].map((i) => {
    const a = ((i * 72 - 90) * Math.PI) / 180;
    return <circle key={i} cx={Math.cos(a) * r * 0.52} cy={Math.sin(a) * r * 0.52} r={r * 0.5} fill={fill} />;
  });
  const st = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const L = r * (0.48 + (i % 3) * 0.06);
    return (
      <g key={i}>
        <line x1={0} y1={0} x2={Math.cos(a) * L} y2={Math.sin(a) * L} stroke={stamen} strokeWidth={Math.max(1.2, r * 0.035)} />
        <circle cx={Math.cos(a) * L} cy={Math.sin(a) * L} r={Math.max(1.8, r * 0.055)} fill={stamen} />
      </g>
    );
  });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <g className="nb-bloom" style={dl(delay)}>
        {petals}
        <circle r={r * 0.22} fill={center} />
        <g className="nb-fade" style={dl(delay + 0.45)}>{st}</g>
      </g>
    </g>
  );
}

export function Bud({ x, y, r, fill, delay }: { x: number; y: number; r: number; fill: string; delay: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="nb-pop" style={dl(delay)}>
        <circle r={r} fill={fill} />
        <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.35} fill="#fff" opacity={0.35} />
      </g>
    </g>
  );
}

/** 椿(外と内の花びら・黄色いしべ) */
export function Tsubaki({ x, y, r, rot = 0, delay, id }: { x: number; y: number; r: number; rot?: number; delay: number; id: string }) {
  const petal = (k: number, scale: number, fill: string, off: number) =>
    [0, 1, 2, 3, 4].map((i) => (
      <path
        key={`${k}-${i}`}
        d="M0 6 C -46 -6 -60 -70 -26 -96 C -10 -106 10 -106 26 -96 C 60 -70 46 -6 0 6Z"
        transform={`rotate(${i * 72 + off}) scale(${scale})`}
        fill={fill}
        stroke="#7d0d22"
        strokeWidth={1.4 / scale}
      />
    ));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 100})`}>
      <g className="nb-bloom" style={dl(delay)}>
        {petal(0, 1, `url(#${id}-tsA)`, 0)}
        {petal(1, 0.72, `url(#${id}-tsB)`, 36)}
        <circle r={30} fill="#f7e2a0" />
        <g className="nb-fade" style={dl(delay + 0.5)}>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i * 22.5 * Math.PI) / 180;
            return <circle key={i} cx={Math.cos(a) * 22} cy={Math.sin(a) * 22} r={7} fill="#f2c53d" stroke="#c99512" strokeWidth={1.5} />;
          })}
          <circle r={12} fill="#e6b32a" />
        </g>
      </g>
    </g>
  );
}

export function Leaf({ x, y, len, rot, delay, fill = "#1d4a37", vein = "#c9a64a" }: { x: number; y: number; len: number; rot: number; delay: number; fill?: string; vein?: string }) {
  const s = len / 120;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g className="nb-leaf" style={dl(delay)}>
        <path d="M0 0 C 30 -30 90 -30 122 0 C 90 30 30 30 0 0Z" fill={fill} />
        <path d="M6 0 L 112 0" stroke={vein} strokeWidth={2.2 / s} opacity={0.8} />
      </g>
    </g>
  );
}

/** やさしい色の小花(花かんむり) */
export function Koban({ x, y, r, rot = 0, delay, fill, center = "#fff4c2" }: { x: number; y: number; r: number; rot?: number; delay: number; fill: string; center?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <g className="nb-bloom" style={dl(delay)}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ellipse key={i} cx={0} cy={-r * 0.52} rx={r * 0.3} ry={r * 0.52} fill={fill} transform={`rotate(${i * 60})`} />
        ))}
        <circle r={r * 0.26} fill={center} />
        <circle r={r * 0.12} fill="#f2b84b" />
      </g>
    </g>
  );
}

/** ひつじ(座ったすがた・正面)。outline だけ外側に出す描き方: ふち色の丸を太く→上から中の色の丸 */
export function Sheep({ x, y, s, kind, delay, id }: { x: number; y: number; s: number; kind: "cream" | "gold" | "crown"; delay: number; id: string }) {
  const wool = kind === "gold" ? `url(#${id}-gold)` : "#fffaf1";
  const edge = kind === "gold" ? "#8a6414" : kind === "crown" ? "#e7c6d2" : "#dccbb4";
  const face = kind === "gold" ? "#f6e7c4" : "#f2d9bf";
  const faceEdge = kind === "gold" ? "#a9842f" : "#d6b896";
  const leg = kind === "gold" ? "#5b4316" : "#5a4535";
  const bodyC: [number, number, number][] = [];
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2;
    bodyC.push([Math.cos(a) * 112, -95 + Math.sin(a) * 74, 40]);
  }
  bodyC.push([0, -95, 96]);
  const cap: [number, number, number][] = [
    [-46, -246, 25],
    [-22, -266, 27],
    [6, -272, 27],
    [32, -262, 26],
    [52, -242, 23],
    [0, -244, 30],
  ];
  const outlined = (cs: [number, number, number][], fill: string, sw: number) => (
    <>
      {cs.map(([cx, cy, r], i) => (
        <circle key={`o${i}`} cx={cx} cy={cy} r={r + sw} fill={edge} />
      ))}
      {cs.map(([cx, cy, r], i) => (
        <circle key={`i${i}`} cx={cx} cy={cy} r={r} fill={fill} />
      ))}
    </>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="nb-sheep" style={dl(delay)}>
        {/* 影 */}
        <ellipse cx={0} cy={6} rx={130} ry={16} fill="#000" opacity={kind === "gold" ? 0.25 : 0.08} />
        {/* 足 */}
        <rect x={-62} y={-48} width={34} height={54} rx={15} fill={leg} />
        <rect x={28} y={-48} width={34} height={54} rx={15} fill={leg} />
        {/* からだ */}
        {outlined(bodyC, wool, 4)}
        {/* 耳 */}
        <g transform="translate(-74 -206) rotate(-22)">
          <ellipse rx={36} ry={16} fill={face} stroke={faceEdge} strokeWidth={3} />
          <ellipse rx={22} ry={8} fill="#f3a7b0" opacity={0.8} />
        </g>
        <g transform="translate(74 -206) rotate(22)">
          <ellipse rx={36} ry={16} fill={face} stroke={faceEdge} strokeWidth={3} />
          <ellipse rx={22} ry={8} fill="#f3a7b0" opacity={0.8} />
        </g>
        {/* 顔 */}
        <ellipse cx={0} cy={-192} rx={54} ry={62} fill={face} stroke={faceEdge} strokeWidth={3.5} />
        {/* 頭のもこもこ */}
        {outlined(cap, wool, 3.5)}
        {/* 目・ほっぺ・口 */}
        {kind === "crown" ? (
          <>
            <path d="M-34 -192 q 11 -12 22 0" stroke="#4a3328" strokeWidth={5.5} fill="none" strokeLinecap="round" />
            <path d="M12 -192 q 11 -12 22 0" stroke="#4a3328" strokeWidth={5.5} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx={-22} cy={-194} rx={7.5} ry={9.5} fill="#3a2a22" />
            <ellipse cx={22} cy={-194} rx={7.5} ry={9.5} fill="#3a2a22" />
            <circle cx={-19.5} cy={-198} r={2.8} fill="#fff" />
            <circle cx={24.5} cy={-198} r={2.8} fill="#fff" />
          </>
        )}
        <circle cx={-34} cy={-168} r={12} fill="#f4a0a8" opacity={0.65} />
        <circle cx={34} cy={-168} r={12} fill="#f4a0a8" opacity={0.65} />
        <path d="M-10 -163 q 5 7 10 0 q 5 7 10 0" stroke="#7a5442" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {/* かざり */}
        {kind === "cream" && (
          <g>
            <circle cx={0} cy={-128} r={15} fill="#e0b33c" stroke="#a87a14" strokeWidth={2.5} />
            <path d="M-8 -126 L 8 -126" stroke="#8a5f0e" strokeWidth={2.5} />
            <circle cx={0} cy={-121} r={2.5} fill="#8a5f0e" />
            <g transform="translate(48 -262) rotate(18)">
              <path d="M0 0 L -30 -16 L -30 16Z" fill="#d23a4e" />
              <path d="M0 0 L 30 -16 L 30 16Z" fill="#d23a4e" />
              <circle r={8} fill="#b02238" />
            </g>
          </g>
        )}
        {kind === "gold" && (
          <g>
            <path d="M-70 -118 Q 0 -96 70 -118" stroke="#c0203a" strokeWidth={12} fill="none" strokeLinecap="round" />
            <circle cx={0} cy={-104} r={14} fill="#f1d38a" stroke="#8a6414" strokeWidth={2.5} />
          </g>
        )}
        {kind === "crown" &&
          [
            [-52, -250, "#f7a8c4"],
            [-26, -276, "#ffd0a6"],
            [4, -284, "#c9b6f2"],
            [32, -274, "#a8e0c8"],
            [56, -250, "#ffe08a"],
          ].map(([cx, cy, c], i) => <Koban key={i} x={cx as number} y={cy as number} r={20} rot={i * 17} delay={delay + 0.5 + i * 0.12} fill={c as string} />)}
      </g>
    </g>
  );
}

export function Sprinkles({ seed, n, box, colors, delay }: { seed: number; n: number; box: [number, number, number, number]; colors: string[]; delay: number }) {
  const r = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = box[0] + r() * (box[2] - box[0]);
        const y = box[1] + r() * (box[3] - box[1]);
        const sz = 2 + r() * 6;
        const c = colors[i % colors.length];
        const shape = r();
        return (
          <g key={i} className="nb-fade" style={dl(delay + r() * 1.6)}>
            {shape < 0.5 ? (
              <circle cx={x} cy={y} r={sz * 0.6} fill={c} />
            ) : (
              <rect x={x} y={y} width={sz * 1.3} height={sz * 0.9} transform={`rotate(${r() * 90} ${x} ${y})`} fill={c} />
            )}
          </g>
        );
      })}
    </g>
  );
}

// ---------- 花の部品(2026-12-27 2回目に足した分) ----------
/** 花びら1枚ずつ ひらく(花びらは 0,0 から上に向いて描く) */
function petalRing(n: number, d: string, scale: number, off: number, fill: string, d0: number, step: number, stroke?: string) {
  return Array.from({ length: n }, (_, i) => (
    <g key={`${scale}-${i}`} transform={`rotate(${(i * 360) / n + off}) scale(${scale})`}>
      <path className="nb-petal" style={dl(d0 + i * step)} d={d} fill={fill} stroke={stroke} strokeOpacity={stroke ? 0.35 : undefined} strokeWidth={stroke ? 1.6 / scale : undefined} />
    </g>
  ));
}

const BOTAN_P = "M0 0 C -30 -10 -62 -48 -58 -82 C -50 -98 -38 -92 -30 -100 C -20 -108 -10 -100 0 -106 C 10 -100 20 -108 30 -100 C 38 -92 50 -98 58 -82 C 62 -48 30 -10 0 0Z";
/** 牡丹(フリルの花びらが外から内へ順にひらく) */
export function Botan({ x, y, r, rot = 0, delay, id }: { x: number; y: number; r: number; rot?: number; delay: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 100})`}>
      {petalRing(9, BOTAN_P, 1, 0, `url(#${id}-bo1)`, delay, 0.06, "#8e1240")}
      {petalRing(8, BOTAN_P, 0.78, 20, `url(#${id}-bo2)`, delay + 0.45, 0.06, "#8e1240")}
      {petalRing(7, BOTAN_P, 0.56, 8, `url(#${id}-bo3)`, delay + 0.85, 0.06, "#8e1240")}
      {petalRing(5, BOTAN_P, 0.34, 30, `url(#${id}-bo3)`, delay + 1.2, 0.06, "#8e1240")}
      <g className="nb-pop" style={dl(delay + 1.45)}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i * 36 * Math.PI) / 180;
          return <circle key={i} cx={Math.cos(a) * 9} cy={Math.sin(a) * 9} r={5} fill="#f6d36b" stroke="#c79a1e" strokeWidth={1} />;
        })}
      </g>
    </g>
  );
}

const FUKU_P = "M0 0 C -40 -18 -44 -84 -10 -100 C -4 -103 4 -103 10 -100 C 44 -84 40 -18 0 0Z";
/** 福寿草(つやのある黄色い花) */
function Fuku({ x, y, r, rot = 0, delay, id }: { x: number; y: number; r: number; rot?: number; delay: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 100})`}>
      {petalRing(14, FUKU_P, 1, 0, `url(#${id}-fk1)`, delay, 0.04, "#c98a00")}
      {petalRing(11, FUKU_P, 0.74, 16, `url(#${id}-fk2)`, delay + 0.35, 0.04, "#c98a00")}
      {petalRing(8, FUKU_P, 0.5, 8, `url(#${id}-fk2)`, delay + 0.6, 0.04, "#c98a00")}
      <g className="nb-pop" style={dl(delay + 0.9)}>
        <circle r={28} fill="#a9b83c" />
        {Array.from({ length: 18 }, (_, i) => {
          const a = (i * 20 * Math.PI) / 180;
          return <circle key={i} cx={Math.cos(a) * 26} cy={Math.sin(a) * 26} r={5} fill="#e8930c" />;
        })}
        <circle r={12} fill="#7f9a2c" />
      </g>
    </g>
  );
}

const SUISEN_P = "M0 0 C -36 -16 -40 -66 0 -100 C 40 -66 36 -16 0 0Z";
/** 水仙(白い6枚の花びら+黄色い副花冠) */
function Suisen({ x, y, r, rot = 0, delay, id }: { x: number; y: number; r: number; rot?: number; delay: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 100})`}>
      {petalRing(6, SUISEN_P, 1, 0, `url(#${id}-ss)`, delay, 0.08, "#b8b59a")}
      <g className="nb-pop" style={dl(delay + 0.6)}>
        <circle r={34} fill="#f6c445" stroke="#e0971a" strokeWidth={3} />
        <circle r={22} fill="#f9dd7a" />
        <circle r={8} fill="#d9a43a" />
      </g>
    </g>
  );
}

/** 松の葉(扇のように広がる針の葉) */
export function Matsu({ x, y, r, rot = 0, delay }: { x: number; y: number; r: number; rot?: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <g className="nb-pop" style={dl(delay)}>
        <ellipse cx={0} cy={0} rx={r * 1.05} ry={r * 0.55} fill="#1f4d36" />
        {Array.from({ length: 17 }, (_, i) => {
          const a = Math.PI + (i / 16) * Math.PI;
          return <line key={i} x1={0} y1={r * 0.25} x2={Math.cos(a) * r * 1.15} y2={Math.sin(a) * r * 0.85} stroke="#2f6b48" strokeWidth={3} strokeLinecap="round" />;
        })}
      </g>
    </g>
  );
}

/** 竹(節のある幹と葉) */
function Take({ x, top, w, delay, id }: { x: number; top: number; w: number; delay: number; id: string }) {
  const nodes = [];
  for (let y = top + 90; y < H; y += 120) nodes.push(y);
  return (
    <g>
      <g className="nb-grow" style={dl(delay)}>
        <rect x={x - w / 2} y={top} width={w} height={H - top} fill={`url(#${id}-take)`} rx={w / 2} />
        {nodes.map((y) => (
          <rect key={y} x={x - w / 2 - 2} y={y} width={w + 4} height={5} rx={2.5} fill="#2f6b3c" />
        ))}
      </g>
    </g>
  );
}
function TakeLeaf({ x, y, len, rot, delay }: { x: number; y: number; len: number; rot: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path className="nb-leaf" style={dl(delay)} d={`M0 0 C ${len * 0.3} ${-len * 0.09} ${len * 0.75} ${-len * 0.07} ${len} 0 C ${len * 0.75} ${len * 0.07} ${len * 0.3} ${len * 0.09} 0 0Z`} fill="#3f8a4c" />
    </g>
  );
}

/** 雪(ゆっくり降りつづける。止めた絵では、その場に止まる) */
function Snow({ seed, n }: { seed: number; n: number }) {
  const r = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = 40 + r() * 920;
        const y = 60 + r() * 1300;
        const s = 3 + r() * 7;
        return (
          <circle key={i} cx={x} cy={y} r={s} fill="#fff" stroke="#cfe0ef" strokeWidth={1} className="nb-snow" style={{ animationDelay: `${(r() * 6).toFixed(2)}s`, animationDuration: `${(5 + r() * 5).toFixed(2)}s` }} />
        );
      })}
    </g>
  );
}

/** ひらひら舞う花びら */
export function Hira({ seed, n, box, fill }: { seed: number; n: number; box: [number, number, number, number]; fill: string }) {
  const r = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = box[0] + r() * (box[2] - box[0]);
        const y = box[1] + r() * (box[3] - box[1]);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r() * 360})`}>
            <ellipse rx={9} ry={6} fill={fill} opacity={0.85} className="nb-sway" style={{ animationDelay: `${(2 + r() * 5).toFixed(2)}s`, animationDuration: `${(6 + r() * 4).toFixed(2)}s` }} />
          </g>
        );
      })}
    </g>
  );
}

// ---------- 背景の部品(2026-12-27 3回目「全体的に作り込んで」) ----------
/** 青海波(せいがいは)の帯。下の段ほど手前に重なる */
export function Seigaiha({ y0, y1, r, bg, line, op = 1, delay = 0.2, x0 = 0, x1 = W }: { y0: number; y1: number; r: number; bg: string; line: string; op?: number; delay?: number; x0?: number; x1?: number }) {
  const waves: ReactNode[] = [];
  let row = 0;
  for (let y = y0 + r; y <= y1 + r; y += r / 2, row++) {
    for (let x = x0 + (row % 2 ? r : 0); x <= x1 + r; x += r * 2) {
      waves.push(
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r} fill={bg} />
          <path d={[0.92, 0.7, 0.48, 0.26].map((k) => `M${x - r * k} ${y} a ${r * k} ${r * k} 0 0 1 ${r * k * 2} 0`).join(" ")} stroke={line} strokeWidth={2} fill="none" />
        </g>,
      );
    }
  }
  return (
    <g opacity={op}>
     <g className="nb-fade" style={dl(delay)}>
      <clipPath id={`sgh-${y0}-${y1}-${x0}`}>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} />
      </clipPath>
      <g clipPath={`url(#sgh-${y0}-${y1}-${x0})`}>{waves}</g>
     </g>
    </g>
  );
}

/** 雪の結晶 */
function Kessho({ x, y, s, color, delay, op = 1 }: { x: number; y: number; s: number; color: string; delay: number; op?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <g className="nb-pop" style={dl(delay)} stroke={color} strokeWidth={4} strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 0 L 0 -50 M0 -22 L -12 -34 M0 -22 L 12 -34 M0 -38 L -9 -47 M0 -38 L 9 -47" />
          </g>
        ))}
        <circle r={6} fill={color} stroke="none" />
      </g>
    </g>
  );
}

/** ぼんやり光る玉(ぼかしは使わず、うすい丸を重ねる) */
export function Tama({ seed, n, box, colors, delay }: { seed: number; n: number; box: [number, number, number, number]; colors: string[]; delay: number }) {
  const r = rnd(seed);
  return (
    <g className="nb-fade" style={dl(delay)}>
      {Array.from({ length: n }, (_, i) => {
        const x = box[0] + r() * (box[2] - box[0]);
        const y = box[1] + r() * (box[3] - box[1]);
        const rr = 18 + r() * 46;
        const c = colors[i % colors.length];
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={rr} fill={c} opacity={0.16} />
            <circle cx={x} cy={y} r={rr * 0.62} fill={c} opacity={0.14} />
          </g>
        );
      })}
    </g>
  );
}

// ---------- デザインの絵 ----------
function ArtUme({ id, dai }: { id: string; dai?: ReactNode }) {
  const kou = `url(#${id}-kou)`;
  const shiro = `url(#${id}-shiro)`;
  const blossoms: [number, number, number, string][] = [
    // x, y, 大きさ, 色
    [905, 150, 46, kou], [800, 205, 54, kou], [690, 210, 36, shiro], [655, 120, 42, kou], [585, 345, 58, kou],
    [505, 300, 36, shiro], [470, 450, 46, kou], [370, 505, 40, shiro], [280, 545, 50, kou], [205, 600, 34, kou],
    [745, 300, 30, shiro], [330, 440, 30, kou],
  ];
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-washi)`} />
      <g className="nb-fade" style={dl(0.2)}>
        <circle cx={250} cy={330} r={150} fill="#e8604c" opacity={0.1} />
        <circle cx={250} cy={330} r={118} fill="#e8604c" opacity={0.1} />
      </g>
      <Seigaiha y0={1290} y1={1480} r={44} bg="#f7eedd" line="#d9bd7a" op={0.55} delay={0.3} />
      <rect x={0} y={1286} width={W} height={70} fill={`url(#${id}-washiFade)`} />
      <Sprinkles seed={7} n={70} box={[40, 40, 960, 1440]} colors={["#d6b25e", "#e8cf8a", "#c79a3a"]} delay={0.2} />
      {dai}
      <KinKumo x={-40} y={655} w={330} h={30} delay={0.5} id={id} />
      <KinKumo x={560} y={1045} w={480} h={30} delay={0.6} id={id} />
      <KinKumo x={-40} y={110} w={260} h={26} delay={0.7} id={id} />
      <Frame color="#c9a24f" />
      {/* 枝 */}
      <g stroke="#4a2f27" fill="none" strokeLinecap="round">
        <path pathLength={1} className="nb-draw" style={dl(0.3)} strokeWidth={20} d="M1010 110 C 870 160 720 210 600 340 C 500 450 380 520 190 610" />
        <path pathLength={1} className="nb-draw" style={dl(0.9)} strokeWidth={10} d="M760 230 C 720 190 690 150 650 100" />
        <path pathLength={1} className="nb-draw" style={dl(1.1)} strokeWidth={8} d="M600 340 C 560 300 530 290 500 290" />
        <path pathLength={1} className="nb-draw" style={dl(1.3)} strokeWidth={7} d="M430 480 C 400 450 360 440 325 438" />
        <path pathLength={1} className="nb-draw" style={dl(1.0)} strokeWidth={6} d="M840 175 C 860 150 880 140 905 140" />
        <path pathLength={1} className="nb-draw" style={dl(1.2)} strokeWidth={6} d="M700 260 C 720 280 740 295 760 300" />
      </g>
      {blossoms.map(([x, y, r, c], i) => (
        <Ume key={i} x={x} y={y} r={r} rot={i * 23} delay={1.0 + i * 0.17} fill={c} />
      ))}
      <Bud x={560} y={250} r={11} fill="#c92c4e" delay={1.6} />
      <Bud x={430} y={400} r={9} fill="#c92c4e" delay={1.9} />
      <Bud x={240} y={500} r={10} fill="#c92c4e" delay={2.1} />
      <Bud x={960} y={185} r={9} fill="#c92c4e" delay={1.4} />
      <Bud x={630} y={60} r={8} fill="#c92c4e" delay={1.7} />
      <Hira seed={5} n={9} box={[120, 640, 700, 1000]} fill="#e7607e" />
      <Sheep x={320} y={1040} s={1.12} kind="cream" delay={2.6} id={id} />
    </>
  );
}

export function Frame({ color, inset = 34 }: { color: string; inset?: number }) {
  return (
    <>
      <rect x={inset} y={inset} width={W - inset * 2} height={H - inset * 2} fill="none" stroke={color} strokeWidth={3} className="nb-fade" style={dl(0.1)} />
      <rect x={inset + 12} y={inset + 12} width={W - inset * 2 - 24} height={H - inset * 2 - 24} fill="none" stroke={color} strokeWidth={1.2} className="nb-fade" style={dl(0.2)} />
    </>
  );
}

function ArtTsubaki({ id, dai }: { id: string; dai?: ReactNode }) {
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-kon)`} />
      <Seigaiha y0={1270} y1={1480} r={48} bg="#0e1834" line="#c9a24f" op={0.22} delay={0.3} />
      <rect x={0} y={1266} width={W} height={80} fill={`url(#${id}-konFade)`} />
      <g className="nb-fade" style={dl(0.3)}>
        <circle cx={500} cy={640} r={300} fill="#e9c46a" opacity={0.07} />
        <circle cx={500} cy={640} r={240} fill="#e9c46a" opacity={0.07} />
        <circle cx={500} cy={640} r={300} fill="none" stroke="#d9b25c" strokeWidth={2} opacity={0.5} />
        <circle cx={500} cy={640} r={288} fill="none" stroke="#d9b25c" strokeWidth={1} opacity={0.4} />
      </g>
      <Sprinkles seed={11} n={90} box={[40, 40, 960, 1440]} colors={["#e9c46a", "#f6dc8f", "#b98b2e"]} delay={0.2} />
      <KinKumo x={-40} y={420} w={320} h={28} delay={0.5} id={id} />
      <KinKumo x={700} y={880} w={340} h={28} delay={0.6} id={id} />
      {dai}
      <rect x={34} y={34} width={W - 68} height={H - 68} fill="none" stroke="#d9b25c" strokeWidth={3} className="nb-fade" style={dl(0.1)} />
      <rect x={48} y={48} width={W - 96} height={H - 96} fill="none" stroke="#d9b25c" strokeWidth={1.2} className="nb-fade" style={dl(0.2)} />
      {/* 右上 */}
      <Leaf x={820} y={190} len={150} rot={160} delay={0.6} />
      <Leaf x={850} y={120} len={130} rot={-140} delay={0.7} />
      <Leaf x={700} y={110} len={110} rot={200} delay={0.8} />
      <Tsubaki x={860} y={170} r={110} rot={10} delay={1.1} id={id} />
      <Tsubaki x={705} y={95} r={70} rot={-20} delay={1.5} id={id} />
      <Bud x={950} y={300} r={16} fill="#b3122e" delay={1.8} />
      {/* 左下 */}
      <Leaf x={170} y={1335} len={160} rot={-25} delay={0.9} />
      <Leaf x={100} y={1310} len={140} rot={-105} delay={1.0} />
      <Leaf x={280} y={1425} len={130} rot={-8} delay={1.0} />
      <Leaf x={70} y={1420} len={110} rot={-80} delay={1.1} />
      <Tsubaki x={120} y={1372} r={112} rot={-8} delay={1.4} id={id} />
      <Tsubaki x={300} y={1440} r={72} rot={25} delay={1.9} id={id} />
      <Bud x={58} y={1235} r={16} fill="#b3122e" delay={2.1} />
      <Sheep x={500} y={1080} s={0.86} kind="gold" delay={2.6} id={id} />
    </>
  );
}

function ArtBotan({ id }: { id: string }) {
  const kumo = (x: number, y: number, w: number, d: number) => <rect x={x} y={y} width={w} height={44} rx={22} fill={`url(#${id}-kumo)`} className="nb-fade" style={dl(d)} />;
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-kin)`} />
      {/* 金箔のます目と、びょうぶの折り目 */}
      <g stroke="#b8902f" strokeOpacity={0.16} strokeWidth={1.5}>
        {[125, 375, 625, 875].map((x) => <line key={x} x1={x} y1={0} x2={x} y2={H} />)}
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={(i + 1) * 123} x2={W} y2={(i + 1) * 123} />)}
      </g>
      <g stroke="#9c7420" strokeOpacity={0.35} strokeWidth={3}>
        {[250, 500, 750].map((x) => <line key={x} x1={x} y1={0} x2={x} y2={H} />)}
      </g>
      {kumo(-40, 250, 380, 0.3)}
      {kumo(30, 300, 240, 0.4)}
      {kumo(600, 110, 460, 0.35)}
      {kumo(640, 1010, 420, 0.5)}
      {kumo(-40, 1330, 330, 0.45)}
      <Seigaiha y0={1280} y1={1480} r={46} bg="#ecd08a" line="#b8902f" op={0.32} delay={0.3} />
      <rect x={0} y={1276} width={W} height={80} fill={`url(#${id}-kinFade)`} />
      <Sprinkles seed={13} n={50} box={[40, 40, 960, 1440]} colors={["#fff3c4", "#c79a3a"]} delay={0.3} />
      <Frame color="#8a6418" inset={30} />
      {/* 葉 */}
      <Leaf x={300} y={720} len={170} rot={120} delay={0.6} fill="#2f5e3b" vein="#a7c78f" />
      <Leaf x={420} y={700} len={150} rot={40} delay={0.7} fill="#2f5e3b" vein="#a7c78f" />
      <Leaf x={190} y={560} len={150} rot={200} delay={0.7} fill="#3a6e45" vein="#a7c78f" />
      <Leaf x={190} y={880} len={140} rot={150} delay={0.8} fill="#3a6e45" vein="#a7c78f" />
      <Leaf x={250} y={900} len={130} rot={60} delay={0.9} fill="#2f5e3b" vein="#a7c78f" />
      <Leaf x={470} y={520} len={120} rot={-30} delay={0.8} fill="#3a6e45" vein="#a7c78f" />
      <Botan x={330} y={560} r={190} rot={8} delay={1.0} id={id} />
      <Botan x={175} y={835} r={112} rot={-20} delay={1.9} id={id} />
      <Bud x={505} y={430} r={22} fill="#c2185b" delay={2.4} />
      <Bud x={90} y={700} r={18} fill="#c2185b" delay={2.5} />
      <Hira seed={9} n={8} box={[80, 950, 520, 1090]} fill="#e2779c" />
      <Sheep x={545} y={1050} s={0.82} kind="cream" delay={3.0} id={id} />
    </>
  );
}

/** 屏風の金の雲(すやり霞): 長い帯の上に 短い段がのる形 */
export function KinKumo({ x, y, w, h, delay, id }: { x: number; y: number; w: number; h: number; delay: number; id: string }) {
  return (
    <g className="nb-fade" style={dl(delay)}>
      <rect x={x + w * 0.16} y={y - h * 0.62} width={w * 0.52} height={h} rx={h / 2} fill={`url(#${id}-kinkumo)`} stroke="#c9993a" strokeWidth={1.4} />
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={`url(#${id}-kinkumo)`} stroke="#c9993a" strokeWidth={1.4} />
      <rect x={x + w * 0.16 + h * 0.35} y={y + 1} width={w * 0.52 - h * 0.7} height={h * 0.34} rx={h * 0.17} fill={`url(#${id}-kinkumo)`} />
      <path d={`M${x + h * 0.6} ${y + h * 0.32} L ${x + w * 0.55} ${y + h * 0.32}`} stroke="#fff8dc" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
    </g>
  );
}

/** 空を飛ぶ鶴(左へ飛ぶ・横から見たすがた) */
export function Tsuru({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="nb-fly" style={dl(delay)}>
        {/* 向こう側の翼 */}
        <g className="nb-flap" style={{ animationDelay: `${(delay + 0.4).toFixed(2)}s` }}>
          <path d="M-4 -4 C 14 -44 52 -70 96 -80 C 70 -52 40 -22 12 -2Z" fill="#e6e7f0" />
          <path d="M96 -80 C 84 -68 74 -58 64 -48 L 56 -54 C 66 -64 80 -74 96 -80Z" fill="#2a2a33" />
        </g>
        {/* 足 */}
        <path d="M26 2 L 98 12 M24 5 L 96 18" stroke="#3b3640" strokeWidth={3} strokeLinecap="round" />
        {/* 首と頭 */}
        <path d="M-26 -2 C -50 -6 -66 -12 -82 -12" stroke="#fdfdfb" strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M-40 -4 C -56 -8 -70 -12 -82 -12" stroke="#2a2a33" strokeWidth={6} fill="none" strokeLinecap="round" />
        <circle cx={-84} cy={-12} r={6.5} fill="#fdfdfb" />
        <circle cx={-85} cy={-16} r={3.6} fill="#d8262f" />
        <path d="M-90 -11 L -108 -8" stroke="#cfb57a" strokeWidth={3.2} strokeLinecap="round" />
        {/* からだ・しっぽ */}
        <ellipse cx={2} cy={0} rx={36} ry={12.5} fill="#fdfdfb" />
        <path d="M26 -6 C 40 -10 50 -6 56 0 C 46 2 36 4 26 4Z" fill="#2a2a33" />
        {/* 手前の翼 */}
        <g className="nb-flap" style={{ animationDelay: `${delay.toFixed(2)}s` }}>
          <path d="M-12 -6 C -24 -62 4 -100 50 -118 C 40 -84 30 -42 14 -4Z" fill="#ffffff" stroke="#d9dbe6" strokeWidth={1.2} />
          <path d="M50 -118 C 44 -96 38 -76 34 -60 L 24 -66 C 30 -86 40 -104 50 -118Z" fill="#2a2a33" />
          <path d="M-2 -20 C 6 -50 20 -76 40 -96" stroke="#d9dbe6" strokeWidth={1.6} fill="none" />
        </g>
      </g>
    </g>
  );
}

/** 富士のすそに並ぶ 遠くの杉の森 */
function Mori({ seed, x0, x1, base, delay }: { seed: number; x0: number; x1: number; base: number; delay: number }) {
  const r = rnd(seed);
  const trees: string[] = [];
  for (let x = x0; x < x1; ) {
    const h = 16 + r() * 30;
    const w = 6 + r() * 5;
    const b = base + r() * 4;
    trees.push(`M${(x - w).toFixed(1)} ${b.toFixed(1)} L ${x.toFixed(1)} ${(b - h).toFixed(1)} L ${(x + w).toFixed(1)} ${b.toFixed(1)}Z`);
    x += 9 + r() * 10;
  }
  return (
    <g className="nb-fade" style={dl(delay)}>
      <path d={trees.join(" ")} fill="#24364d" />
      <rect x={x0 - 12} y={base} width={x1 - x0 + 24} height={8} fill="#24364d" />
    </g>
  );
}

const FUJI_D = "M-60 905 C 40 890 140 850 220 790 C 330 700 400 600 440 544 L 458 537 L 474 543 L 492 534 L 510 541 L 528 535 L 545 542 L 560 544 C 600 600 670 700 780 790 C 860 850 960 890 1060 905 Z";
// 雪: ふちは大きく波打ち、谷すじにそって細い雪の筋が流れる
function smoothPath(pts: [number, number][]) {
  let d = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
const SNOW_EDGE: [number, number][] = [
  [710, 606], [684, 628], [662, 616], [640, 650], [618, 628], [596, 672], [574, 640], [552, 690], [532, 652], [512, 704],
  [492, 662], [470, 700], [450, 650], [428, 682], [408, 640], [386, 664], [362, 626], [330, 618], [290, 610],
];
const FUJI_SNOW = `M290 500 L 710 500 L 710 606${smoothPath(SNOW_EDGE)} Z`;
/** 谷の雪の筋(根もとは太く、先は細く) */
const SNOW_STREAKS: [number, number, number, number, number][] = [
  // 根もと x, y, 先 x, y, 太さ
  [512, 696, 534, 800, 9], [470, 692, 448, 790, 8], [552, 682, 590, 768, 7], [428, 674, 398, 748, 6],
  [596, 664, 640, 730, 6], [386, 656, 352, 706, 5], [640, 642, 680, 690, 5], [492, 660, 486, 735, 5],
];

function ArtHinode({ id, dai }: { id: string; dai?: ReactNode }) {
  const clip = `url(#${id}-fujiclip)`;
  const rays = Array.from({ length: 22 }, (_, i) => {
    const a = (-180 + (i * 180) / 21) * (Math.PI / 180);
    const da = (i % 2 ? 1.6 : 2.6) * (Math.PI / 180);
    const R = i % 2 ? 560 : 720;
    return `M0 0 L ${(Math.cos(a - da) * R).toFixed(1)} ${(Math.sin(a - da) * R).toFixed(1)} L ${(Math.cos(a + da) * R).toFixed(1)} ${(Math.sin(a + da) * R).toFixed(1)}Z`;
  });
  const r = rnd(31);
  const glitter = Array.from({ length: 14 }, (_, i) => {
    const y = 890 + i * 2.2 + r() * 1.5;
    const w = 46 - i * 2.4 + r() * 10;
    return <rect key={i} x={500 - w / 2 + (r() - 0.5) * 10} y={y} width={w} height={1.4} rx={0.7} fill="#fff4c8" opacity={0.85 - i * 0.04} />;
  });
  return (
    <>
      <defs>
        <clipPath id={`${id}-fujiclip`}>
          <path d={FUJI_D} />
        </clipPath>
        <clipPath id={`${id}-lakeclip`}>
          <rect x={0} y={886} width={W} height={40} />
        </clipPath>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-washi)`} />
      <rect width={W} height={940} fill={`url(#${id}-sora)`} />
      <Sprinkles seed={21} n={46} box={[60, 60, 940, 380]} colors={["#fff7d6", "#ffe9a8", "#ffffff"]} delay={0.1} />
      {/* 光の筋 */}
      <g transform="translate(500 505)" className="nb-fade" style={dl(1.3)}>
        {rays.map((d, i) => (
          <path key={i} d={d} fill="#fff1c4" opacity={i % 2 ? 0.05 : 0.1} />
        ))}
      </g>
      {/* 初日(富士の うしろから のぼる) */}
      <g transform="translate(500 505)">
        <g className="nb-rise" style={dl(0.3)}>
          <circle r={250} fill={`url(#${id}-hikari)`} />
          <circle r={96} fill="#fff4cf" opacity={0.75} />
          <circle r={80} fill={`url(#${id}-hi)`} />
        </g>
      </g>
      {/* 遠くの山なみ */}
      <g className="nb-fade" style={dl(0.15)}><path d="M0 820 C 90 790 160 800 230 815 C 300 780 380 790 430 812 L 430 900 L 0 900Z M560 815 C 640 782 720 790 800 810 C 870 780 940 786 1000 800 L 1000 900 L 560 900Z" fill="#8e7aa8" opacity={0.55} /></g>
      {/* 富士 */}
      <g className="nb-fade" style={dl(0.1)}>
        <path d={FUJI_D} fill={`url(#${id}-fuji)`} />
        <g clipPath={clip}>
          {/* 朝日の当たる左の面・影になる右の面 */}
          <path d="M492 520 L 380 520 L -80 930 L 430 930 C 450 780 470 640 492 520Z" fill={`url(#${id}-fujiL)`} />
          <path d="M520 520 C 560 640 640 780 720 930 L 1080 930 L 600 520Z" fill="#141c45" opacity={0.32} />
          {/* 谷すじ */}
          <g fill="none" strokeLinecap="round">
            {["M462 545 C 430 640 360 770 270 900", "M484 540 C 468 650 432 790 395 905", "M503 541 C 503 660 506 790 512 905", "M524 537 C 552 650 600 780 655 900", "M546 543 C 600 640 690 770 800 895", "M452 548 C 400 630 300 760 150 890"].map((d, i) => (
              <path key={i} d={d} stroke="#1a2450" strokeWidth={3} opacity={0.22} />
            ))}
            {["M466 548 C 436 640 368 770 280 900", "M488 544 C 474 650 440 790 405 905", "M456 552 C 406 632 310 762 162 890"].map((d, i) => (
              <path key={i} d={d} stroke="#ffd3c4" strokeWidth={2} opacity={0.22} />
            ))}
          </g>
          {/* 雪 */}
          <path d={FUJI_SNOW} fill={`url(#${id}-yukiF)`} />
          {SNOW_STREAKS.map(([x0, y0, x1, y1, w], i) => {
            const mx = (x0 + x1) / 2 + (x1 - x0) * 0.15, my = (y0 + y1) / 2;
            return <path key={i} d={`M${x0 - w} ${y0 - 8} Q ${mx - w * 0.5} ${my} ${x1} ${y1} Q ${mx + w * 0.5} ${my} ${x0 + w} ${y0 - 8}Z`} fill={x0 < 500 ? "#fff1ec" : "#d3ddf1"} opacity={0.9} />;
          })}
          <g stroke="#9db0d6" strokeWidth={2.2} fill="none" opacity={0.55} strokeLinecap="round">
            <path d="M496 548 L 496 700" />
            <path d="M520 545 C 530 590 545 620 556 646" />
            <path d="M474 548 C 466 590 456 620 446 640" />
            <path d="M540 548 C 560 590 580 620 596 640" />
          </g>
          {/* 火口のふちの光 */}
          <path d="M440 544 L 458 537 L 474 543 L 492 534 L 510 541 L 528 535 L 545 542 L 560 544" stroke="#fff6e6" strokeWidth={4} fill="none" strokeLinejoin="round" />
        </g>
        {/* 稜線にさす朝の光 */}
        <path d="M440 544 C 400 600 330 700 220 790" stroke="#ffcfb0" strokeWidth={4} fill="none" opacity={0.55} strokeLinecap="round" />
        <path d="M560 544 C 600 600 670 700 780 790" stroke="#ffcfb0" strokeWidth={3} fill="none" opacity={0.3} strokeLinecap="round" />
      </g>
      {/* かすみ */}
      <g className="nb-fade" style={dl(0.7)}><rect x={0} y={700} width={W} height={70} fill={`url(#${id}-kasumi)`} opacity={0.55} /></g>
      <rect x={0} y={795} width={W} height={100} fill={`url(#${id}-kasumi)`} className="nb-fade" style={dl(0.8)} />
      {/* すその森 */}
      <Mori seed={41} x0={150} x1={1010} base={884} delay={0.9} />
      {/* 湖(初日の光と さかさ富士が うつる) */}
      <rect x={0} y={886} width={W} height={50} fill={`url(#${id}-mizu)`} />
      <g className="nb-fade" style={dl(1.2)}>
        <g clipPath={`url(#${id}-lakeclip)`} opacity={0.22}>
          <path d={FUJI_D} fill="#3a3f7a" transform="translate(0 1790) scale(1 -1)" />
        </g>
      </g>
      <g className="nb-fade" style={dl(1.6)}>{glitter}</g>
      {/* 地面 */}
      <path d="M0 925 Q 250 908 500 928 T 1000 918 L 1000 1480 L 0 1480 Z" fill={`url(#${id}-washi)`} />
      <path d="M0 925 Q 250 908 500 928 T 1000 918" stroke="#e7d3a8" strokeWidth={2} fill="none" opacity={0.7} />
      <Sprinkles seed={22} n={34} box={[60, 950, 940, 1440]} colors={["#d6b25e", "#e8cf8a"]} delay={0.4} />
      {/* 金の雲 */}
      <KinKumo x={-40} y={712} w={400} h={34} delay={0.95} id={id} />
      <KinKumo x={590} y={748} w={450} h={34} delay={1.05} id={id} />
      <KinKumo x={150} y={806} w={270} h={26} delay={1.15} id={id} />
      <KinKumo x={720} y={842} w={300} h={24} delay={1.2} id={id} />
      {/* 鶴 */}
      <Tsuru x={250} y={245} s={0.95} delay={1.9} />
      <Tsuru x={365} y={318} s={0.66} delay={2.2} />
      {dai}
      <Frame color="#c9a24f" />
      {/* 竹 */}
      <Take x={58} top={600} w={24} delay={0.8} id={id} />
      <Take x={108} top={700} w={18} delay={0.95} id={id} />
      <TakeLeaf x={70} y={640} len={120} rot={-35} delay={1.5} />
      <TakeLeaf x={70} y={650} len={110} rot={-10} delay={1.6} />
      <TakeLeaf x={66} y={660} len={92} rot={18} delay={1.65} />
      <TakeLeaf x={115} y={740} len={100} rot={-40} delay={1.7} />
      <TakeLeaf x={115} y={760} len={95} rot={5} delay={1.8} />
      <TakeLeaf x={58} y={620} len={90} rot={-75} delay={1.6} />
      <TakeLeaf x={112} y={720} len={80} rot={-62} delay={1.75} />
      {/* 松 */}
      <path d="M-10 820 C 90 800 190 770 330 745" stroke="#5a3a2a" strokeWidth={14} fill="none" strokeLinecap="round" pathLength={1} className="nb-draw" style={dl(1.0)} />
      <path d="M-10 820 C 90 800 190 770 330 745" stroke="#8a6248" strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray="14 22" opacity={0.6} />
      <path d="M180 785 C 210 760 240 735 260 705" stroke="#5a3a2a" strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} className="nb-draw" style={dl(1.3)} />
      <Matsu x={120} y={790} r={52} rot={-8} delay={1.6} />
      <Matsu x={262} y={700} r={46} rot={6} delay={1.8} />
      <Matsu x={335} y={742} r={50} rot={-4} delay={1.9} />
      <Matsu x={200} y={760} r={40} rot={10} delay={2.0} />
      {/* 梅 */}
      <path d="M150 960 C 200 920 260 900 330 890" stroke="#4a2f27" strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} className="nb-draw" style={dl(1.5)} />
      <path d="M250 905 C 262 880 270 866 284 858" stroke="#4a2f27" strokeWidth={4} fill="none" strokeLinecap="round" pathLength={1} className="nb-draw" style={dl(1.8)} />
      <Ume x={205} y={925} r={34} delay={2.1} fill={`url(#${id}-kou)`} />
      <Ume x={290} y={895} r={28} delay={2.3} fill={`url(#${id}-kou)`} rot={30} />
      <Ume x={150} y={960} r={24} delay={2.4} fill={`url(#${id}-shiro)`} />
      <Ume x={284} y={856} r={18} delay={2.5} fill={`url(#${id}-shiro)`} rot={12} />
      <Bud x={335} y={880} r={8} fill="#c92c4e" delay={2.5} />
      <Bud x={252} y={892} r={7} fill="#c92c4e" delay={2.6} />
      <Sheep x={715} y={1085} s={0.8} kind="cream" delay={2.8} id={id} />
    </>
  );
}

function FukuLeaf({ x, y, h, lean, delay }: { x: number; y: number; h: number; lean: number; delay: number }) {
  const tx = x + lean;
  const ty = y - h;
  const pts = [0.3, 0.45, 0.6, 0.75, 0.88];
  return (
    <g className="nb-fade" style={dl(delay)}>
      <path d={`M${x} ${y} Q ${x + lean * 0.2} ${y - h * 0.6} ${tx} ${ty}`} stroke="#4f7d3a" strokeWidth={4} fill="none" />
      {pts.map((t, i) => {
        const px = x + (tx - x) * t;
        const py = y + (ty - y) * t;
        const L = 26 * (1 - t * 0.5);
        return (
          <g key={i} stroke="#6a9a4a" strokeWidth={3} strokeLinecap="round">
            <line x1={px} y1={py} x2={px - L} y2={py - L * 0.6} />
            <line x1={px} y1={py} x2={px + L} y2={py - L * 0.6} />
          </g>
        );
      })}
    </g>
  );
}

function ArtFukujuso({ id }: { id: string }) {
  const flowers: [number, number, number][] = [
    [205, 800, 92], [340, 905, 66], [115, 935, 58], [795, 800, 94], [665, 910, 64], [885, 940, 56], [270, 650, 60], [735, 655, 58],
  ];
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-yuki)`} />
      <rect width={W} height={560} fill={`url(#${id}-asa)`} className="nb-fade" style={dl(0.1)} />
      <g className="nb-fade" style={dl(0.3)}>
        <circle cx={500} cy={420} r={110} fill="#fff3d6" opacity={0.5} />
        <circle cx={500} cy={420} r={70} fill="#ffe3a8" opacity={0.55} />
      </g>
      {/* 遠くの雪山 */}
      <g className="nb-fade" style={dl(0.4)}>
        <path d="M0 900 L 140 760 L 230 820 L 360 690 L 470 800 L 560 740 L 700 650 L 830 780 L 920 730 L 1000 780 L 1000 1010 L 0 1010Z" fill="#c9daea" />
        <path d="M360 690 L 330 720 L 352 716 L 372 734 L 392 712 L 410 728Z M700 650 L 668 684 L 690 680 L 712 700 L 732 676 L 752 694Z M140 760 L 118 784 L 140 780 L 158 794 L 176 784Z" fill="#ffffff" />
        <path d="M0 960 L 120 880 L 260 930 L 420 860 L 560 920 L 720 870 L 860 925 L 1000 890 L 1000 1010 L 0 1010Z" fill="#dfeaf5" />
      </g>
      {[[110, 120, 0.7], [890, 120, 0.7], [90, 600, 0.55], [910, 600, 0.6], [300, 470, 0.45], [700, 470, 0.5]].map(([x, y, sc], i) => (
        <Kessho key={i} x={x} y={y} s={sc} color="#ffffff" op={0.9} delay={0.5 + i * 0.1} />
      ))}
      <Seigaiha y0={1290} y1={1480} r={42} bg="#ffffff" line="#d6e4f1" op={0.8} delay={0.3} />
      <Frame color="#a9c2d8" />
      {/* 南天(難を転ずる)・左上と右上 */}
      {[[150, 470, 1], [850, 470, -1]].map(([nx, ny, f], k) => (
        <g key={k} transform={`translate(${nx} ${ny}) scale(${f} 1)`}>
          <path d="M-40 140 C -20 80 -5 30 10 -20" stroke="#6b4a2f" strokeWidth={6} fill="none" pathLength={1} className="nb-draw" style={dl(0.6 + k * 0.2)} />
          {[[-10, 40, -150], [-10, 40, -20], [0, 10, -170], [0, 10, 10], [8, -20, -130], [8, -20, -40]].map(([lx, ly, r], i) => (
            <TakeLeaf key={i} x={lx} y={ly} len={78} rot={r} delay={1.0 + k * 0.2 + i * 0.08} />
          ))}
          {[[10, -30], [26, -18], [-6, -16], [14, -6], [34, -38], [-4, -42], [30, -2], [46, -22], [20, -50]].map(([bx, by], i) => (
            <Bud key={i} x={bx} y={by} r={11} fill="#d1263a" delay={1.5 + k * 0.2 + i * 0.06} />
          ))}
        </g>
      ))}
      {/* 雪の地面 */}
      <path d="M0 1010 Q 200 955 420 1000 T 1000 985 L 1000 1480 L 0 1480 Z" fill="#ffffff" stroke="#d8e6f2" strokeWidth={3} />
      {flowers.map(([x, y], i) => (
        <g key={`l${i}`}>
          <FukuLeaf x={x} y={1005} h={1005 - y + 30} lean={i % 2 ? 40 : -40} delay={0.5 + i * 0.1} />
          <FukuLeaf x={x + 20} y={1005} h={(1005 - y) * 0.7} lean={i % 2 ? -50 : 50} delay={0.6 + i * 0.1} />
        </g>
      ))}
      {flowers.map(([x, y, r], i) => (
        <Fuku key={i} x={x} y={y} r={r} rot={i * 17} delay={1.2 + i * 0.25} id={id} />
      ))}
      <Snow seed={31} n={42} />
      <Sheep x={500} y={1015} s={1.08} kind="cream" delay={2.9} id={id} />
    </>
  );
}

function ArtSuisen({ id, dai }: { id: string; dai?: ReactNode }) {
  const leaves = [
    "M290 1075 C 270 900 240 700 190 440 C 250 690 312 900 324 1075Z",
    "M304 1075 C 320 870 370 690 450 500 C 385 720 342 900 334 1075Z",
    "M284 1075 C 240 930 170 820 100 720 C 200 820 276 930 310 1075Z",
    "M316 1075 C 350 930 430 840 520 790 C 440 870 372 950 342 1075Z",
    "M300 1075 C 296 900 296 720 312 540 C 322 720 326 900 326 1075Z",
    "M296 1075 C 260 960 230 880 160 840 C 240 870 286 960 316 1075Z",
  ];
  const stems: [string, number, number, number][] = [
    ["M308 1070 C 300 900 270 700 250 560", 250, 560, 92],
    ["M312 1070 C 320 880 340 680 370 480", 370, 480, 88],
    ["M310 1070 C 330 900 420 760 470 650", 470, 650, 80],
    ["M306 1070 C 280 920 210 800 170 720", 170, 720, 78],
    ["M314 1070 C 330 940 340 830 330 770", 330, 770, 70],
  ];
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-gin)`} />
      {/* 丸窓(月明かりの障子と、遠くの山) */}
      <g className="nb-fade" style={dl(0.15)}>
        <clipPath id={`${id}-mado`}>
          <circle cx={370} cy={650} r={290} />
        </clipPath>
        <circle cx={370} cy={650} r={306} fill="#cbbd92" />
        <circle cx={370} cy={650} r={297} fill="#8a7650" />
        <g clipPath={`url(#${id}-mado)`}>
          <rect x={90} y={310} width={680} height={680} fill={`url(#${id}-madoSora)`} />
          <circle cx={480} cy={500} r={56} fill="#fffbea" />
          <circle cx={480} cy={500} r={84} fill="#fffbea" opacity={0.25} />
          <path d="M90 860 C 180 800 240 760 320 790 C 400 730 470 700 560 760 C 640 720 700 740 770 780 L 770 990 L 90 990Z" fill="#b9c4c0" opacity={0.75} />
          <path d="M90 920 C 200 870 300 880 400 900 C 500 860 620 870 770 900 L 770 990 L 90 990Z" fill="#a3b0ab" opacity={0.7} />
          <g stroke="#e9e3cf" strokeWidth={5} opacity={0.6}>
            {[200, 316, 432, 548, 664].map((x) => <line key={x} x1={x} y1={300} x2={x} y2={1000} />)}
            {[430, 560, 690, 820].map((y) => <line key={y} x1={80} y1={y} x2={780} y2={y} />)}
          </g>
        </g>
      </g>
      <Sprinkles seed={41} n={45} box={[40, 40, 960, 1440]} colors={["#c8c2a0", "#d9d4b8", "#b7ae86"]} delay={0.2} />
      <Seigaiha y0={1290} y1={1480} r={42} bg="#eef1ea" line="#cfd4c2" op={0.8} delay={0.3} />
      {dai}
      <Frame color="#b3a878" />
      {/* 2027-01-01 ひとことの1行目が 水盤に ふれていたので、水仙と水盤を 14 上げた */}
      <g transform="translate(0 -14)">
      {leaves.map((d, i) => (
        <path key={i} d={d} fill={`url(#${id}-ha)`} className="nb-grow" style={dl(0.4 + i * 0.12)} />
      ))}
      {stems.map(([d], i) => (
        <path key={`s${i}`} d={d} stroke="#5d8a52" strokeWidth={5} fill="none" pathLength={1} className="nb-draw" style={dl(0.8 + i * 0.15)} />
      ))}
      {stems.map(([, x, y, r], i) => (
        <Suisen key={`f${i}`} x={x} y={y} r={r} rot={i * 24 - 20} delay={1.6 + i * 0.3} id={id} />
      ))}
      {/* 水盤 */}
      <g className="nb-fade" style={dl(0.2)}>
        <path d="M120 1078 L 520 1078 L 490 1120 L 150 1120 Z" fill="#8fb3a3" />
        <ellipse cx={320} cy={1078} rx={200} ry={14} fill="#a9c9ba" />
        {[200, 250, 300, 350, 400, 440].map((x, i) => <ellipse key={x} cx={x} cy={1074 - (i % 2) * 3} rx={16} ry={8} fill={i % 2 ? "#e9e4d6" : "#d9d2c0"} />)}
      </g>
      </g>
      <Sheep x={640} y={1068} s={0.72} kind="cream" delay={3.0} id={id} />
    </>
  );
}

function ArtHanawa({ id }: { id: string }) {
  const cols = ["#f7a8c4", "#ffc9a3", "#c9b6f2", "#a8e0c8", "#ffe08a", "#f9b8d6"];
  const N = 22;
  const cx = 500;
  const cy = 760;
  const R = 290;
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-pastel)`} />
      <Tama seed={17} n={16} box={[40, 60, 960, 1420]} colors={["#f7a8c4", "#ffd0a6", "#c9b6f2", "#a8e0c8", "#ffe08a"]} delay={0.2} />
      <Sprinkles seed={3} n={60} box={[30, 30, 970, 1450]} colors={["#f6c3d4", "#fbe1a6", "#d7cbf4", "#bfe8d6"]} delay={0.2} />
      {/* レースのふち */}
      <g className="nb-fade" style={dl(0.3)} fill="#ffffff" opacity={0.9}>
        {Array.from({ length: 24 }, (_, i) => <circle key={`t${i}`} cx={42 + i * 40} cy={34} r={16} />)}
        {Array.from({ length: 24 }, (_, i) => <circle key={`b${i}`} cx={42 + i * 40} cy={H - 34} r={16} />)}
        {Array.from({ length: 36 }, (_, i) => <circle key={`l${i}`} cx={34} cy={50 + i * 40} r={16} />)}
        {Array.from({ length: 36 }, (_, i) => <circle key={`r${i}`} cx={W - 34} cy={50 + i * 40} r={16} />)}
      </g>
      <rect x={58} y={58} width={W - 116} height={H - 116} rx={18} fill="none" stroke="#f3b6cb" strokeWidth={2} strokeDasharray="2 10" strokeLinecap="round" className="nb-fade" style={dl(0.35)} />
      {/* 輪のつる */}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#9cc9a2" strokeWidth={6} pathLength={1} className="nb-draw" style={dl(0.3)} transform={`rotate(-90 ${cx} ${cy})`} />
      {Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2 - Math.PI / 2;
        const la = a + Math.PI / N;
        return (
          <Leaf key={`l${i}`} x={cx + Math.cos(la) * R} y={cy + Math.sin(la) * R} len={52} rot={(la * 180) / Math.PI + 60} delay={0.6 + i * 0.05} fill="#8cc49a" vein="#d8f0dc" />
        );
      })}
      {Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2 - Math.PI / 2;
        const r = i % 3 === 0 ? 46 : i % 3 === 1 ? 36 : 30;
        return <Koban key={i} x={cx + Math.cos(a) * R} y={cy + Math.sin(a) * R} r={r} rot={i * 29} delay={1.0 + i * 0.09} fill={cols[i % cols.length]} />;
      })}
      <Sheep x={500} y={965} s={1.15} kind="crown" delay={2.5} id={id} />
    </>
  );
}

/** 写真の額。飾りは白いふちと外だけ(顔にかけない) */
export function PhotoFrame({ id, box, photo, round }: { id: string; box: { x: number; y: number; w: number; h: number }; photo?: string; round?: boolean }) {
  const b = 22;
  const rx = round ? 26 : 4;
  return (
    <g className="nb-pop" style={dl(0.3)}>
      <rect x={box.x - b + 8} y={box.y - b + 12} width={box.w + b * 2} height={box.h + b * 2} rx={rx + 8} fill="#000" opacity={0.1} />
      <rect x={box.x - b} y={box.y - b} width={box.w + b * 2} height={box.h + b * 2} rx={rx + 8} fill="#fffdf8" />
      <clipPath id={`${id}-pclip`}>
        <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={rx} />
      </clipPath>
      <g clipPath={`url(#${id}-pclip)`}>
        {/* 写真がまだないとき: うすい市松と、カメラの印・「写真が入ります」 */}
        <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#f3ebdc" />
        <g fill="#ebe0cb">
          {Array.from({ length: Math.ceil(box.w / 60) * Math.ceil(box.h / 60) }, (_, i) => {
            const cols = Math.ceil(box.w / 60);
            const cx = i % cols, cy = Math.floor(i / cols);
            return (cx + cy) % 2 ? <rect key={i} x={box.x + cx * 60} y={box.y + cy * 60} width={60} height={60} /> : null;
          })}
        </g>
        <g transform={`translate(${box.x + box.w / 2} ${box.y + box.h / 2 - 30})`} fill="none" stroke="#b89a6a" strokeWidth={7} strokeLinejoin="round">
          <rect x={-70} y={-44} width={140} height={98} rx={16} />
          <path d="M-30 -44 L -20 -64 L 20 -64 L 30 -44" />
          <circle cx={0} cy={6} r={30} />
          <circle cx={46} cy={-26} r={4} fill="#b89a6a" stroke="none" />
        </g>
        <text x={box.x + box.w / 2} y={box.y + box.h / 2 + 84} textAnchor="middle" fontSize={34} fill="#a88a5a" fontWeight={700} letterSpacing={4}>
          ここに 写真が入ります
        </text>
        {photo && <image data-photo="1" href={photo} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="xMidYMid slice" />}
      </g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={rx} fill="none" stroke="#d9c79a" strokeWidth={2} />
    </g>
  );
}

function ArtShashinUme({ id, photo, dai }: { id: string; photo?: string; dai?: ReactNode }) {
  const box = PHOTO_BOX.shashin_ume!;
  const kou = `url(#${id}-kou)`;
  const shiro = `url(#${id}-shiro)`;
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-washi)`} />
      <Seigaiha y0={1180} y1={1480} r={44} bg="#f7eedd" line="#d9bd7a" op={0.5} delay={0.3} />
      <rect x={0} y={1176} width={W} height={90} fill={`url(#${id}-washiFade)`} />
      <Sprinkles seed={17} n={60} box={[40, 40, 960, 1440]} colors={["#d6b25e", "#e8cf8a", "#c79a3a"]} delay={0.2} />
      <KinKumo x={-40} y={1150} w={280} h={26} delay={0.5} id={id} />
      <KinKumo x={740} y={1125} w={320} h={26} delay={0.6} id={id} />
      {dai}
      <Frame color="#c9a24f" />
      <PhotoFrame id={id} box={box} photo={photo} />
      {/* 右上の枝(写真の外) */}
      <g stroke="#4a2f27" fill="none" strokeLinecap="round">
        <path pathLength={1} className="nb-draw" style={dl(0.5)} strokeWidth={12} d="M1010 60 C 940 90 880 120 800 160" />
        <path pathLength={1} className="nb-draw" style={dl(0.8)} strokeWidth={6} d="M900 108 C 900 150 910 190 930 230" />
        <path pathLength={1} className="nb-draw" style={dl(0.5)} strokeWidth={12} d="M-10 1460 C 60 1400 140 1370 260 1340" />
        <path pathLength={1} className="nb-draw" style={dl(0.8)} strokeWidth={6} d="M110 1385 C 100 1340 100 1300 115 1260" />
      </g>
      {([[930, 92, 34, kou], [850, 140, 40, kou], [790, 165, 26, shiro], [930, 225, 28, kou], [990, 160, 22, shiro],
        [60, 1420, 34, kou], [150, 1375, 38, kou], [250, 1345, 28, shiro], [118, 1262, 26, kou], [200, 1300, 22, kou]] as [number, number, number, string][]).map(([x, y, r, c], i) => (
        <Ume key={i} x={x} y={y} r={r} rot={i * 31} delay={1.1 + i * 0.13} fill={c} />
      ))}
      <Bud x={770} y={180} r={8} fill="#c92c4e" delay={1.9} />
      <Bud x={285} y={1335} r={8} fill="#c92c4e" delay={2.0} />
      <Sheep x={855} y={1418} s={0.42} kind="cream" delay={2.6} id={id} />
    </>
  );
}

function ArtShashinHana({ id, photo }: { id: string; photo?: string }) {
  const box = PHOTO_BOX.shashin_hana!;
  const cols = ["#f7a8c4", "#ffc9a3", "#c9b6f2", "#a8e0c8", "#ffe08a", "#f9b8d6"];
  // 額のまわり(写真の外)に花を並べる
  const o = 40;
  const L = box.x - o, T = box.y - o, R = box.x + box.w + o, B = box.y + box.h + o;
  const pts: [number, number][] = [];
  const per = 2 * (R - L + B - T);
  const N = 26;
  for (let i = 0; i < N; i++) {
    let d = (i / N) * per;
    if (d < R - L) { pts.push([L + d, T]); continue; }
    d -= R - L;
    if (d < B - T) { pts.push([R, T + d]); continue; }
    d -= B - T;
    if (d < R - L) { pts.push([R - d, B]); continue; }
    d -= R - L;
    pts.push([L, B - d]);
  }
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-pastel)`} />
      <Tama seed={29} n={14} box={[40, 60, 960, 1420]} colors={["#f7a8c4", "#ffd0a6", "#c9b6f2", "#a8e0c8", "#ffe08a"]} delay={0.2} />
      <Sprinkles seed={19} n={50} box={[30, 30, 970, 1450]} colors={["#f6c3d4", "#fbe1a6", "#d7cbf4", "#bfe8d6"]} delay={0.2} />
      <g className="nb-fade" style={dl(0.3)} fill="#ffffff" opacity={0.9}>
        {Array.from({ length: 24 }, (_, i) => <circle key={`t${i}`} cx={42 + i * 40} cy={34} r={16} />)}
        {Array.from({ length: 24 }, (_, i) => <circle key={`b${i}`} cx={42 + i * 40} cy={H - 34} r={16} />)}
        {Array.from({ length: 36 }, (_, i) => <circle key={`l${i}`} cx={34} cy={50 + i * 40} r={16} />)}
        {Array.from({ length: 36 }, (_, i) => <circle key={`r${i}`} cx={W - 34} cy={50 + i * 40} r={16} />)}
      </g>
      <PhotoFrame id={id} box={box} photo={photo} round />
      {pts.map(([x, y], i) => (
        <Leaf key={`l${i}`} x={x} y={y} len={40} rot={i * 47} delay={0.6 + i * 0.03} fill="#8cc49a" vein="#d8f0dc" />
      ))}
      {pts.map(([x, y], i) => (
        <Koban key={i} x={x} y={y} r={i % 3 === 0 ? 36 : i % 3 === 1 ? 29 : 24} rot={i * 29} delay={0.9 + i * 0.07} fill={cols[i % cols.length]} />
      ))}
      <Hira seed={23} n={10} box={[60, 1080, 940, 1420]} fill="#f6b3cb" />
      <Sheep x={140} y={1420} s={0.42} kind="crown" delay={2.6} id={id} />
    </>
  );
}

function Defs({ id }: { id: string }) {
  const lin = (n: string, a: string, b: string, vertical = true) => (
    <linearGradient id={`${id}-${n}`} x1="0" y1={vertical ? "1" : "0"} x2={vertical ? "0" : "1"} y2="0">
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
  return (
    <defs>
      <radialGradient id={`${id}-kou`}>
        <stop offset="0" stopColor="#f58aa2" />
        <stop offset="0.55" stopColor="#dc3d62" />
        <stop offset="1" stopColor="#b8203f" />
      </radialGradient>
      <radialGradient id={`${id}-shiro`}>
        <stop offset="0" stopColor="#ffd6df" />
        <stop offset="0.6" stopColor="#fff6f2" />
        <stop offset="1" stopColor="#f3dcd8" />
      </radialGradient>
      <linearGradient id={`${id}-washi`} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor="#fdf8ee" />
        <stop offset="1" stopColor="#f6ecda" />
      </linearGradient>
      <linearGradient id={`${id}-kon`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#1b2a4e" />
        <stop offset="1" stopColor="#0c1631" />
      </linearGradient>
      <linearGradient id={`${id}-pastel`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fde7ef" />
        <stop offset="1" stopColor="#fff7e6" />
      </linearGradient>
      <radialGradient id={`${id}-tsA`}>
        <stop offset="0" stopColor="#e2384f" />
        <stop offset="1" stopColor="#a50f2a" />
      </radialGradient>
      <radialGradient id={`${id}-tsB`}>
        <stop offset="0" stopColor="#f0566b" />
        <stop offset="1" stopColor="#c21c38" />
      </radialGradient>
      <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6dc8f" />
        <stop offset="0.6" stopColor="#d9ad4c" />
        <stop offset="1" stopColor="#b8862b" />
      </linearGradient>
      {/* 牡丹・金屏風 */}
      {lin("bo1", "#a8124a", "#f7b6cc")}
      {lin("bo2", "#bd2459", "#fbcadb")}
      {lin("bo3", "#d23a6c", "#ffe2ec")}
      <linearGradient id={`${id}-kin`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f5e1a4" />
        <stop offset="0.5" stopColor="#e6c26c" />
        <stop offset="1" stopColor="#f2d993" />
      </linearGradient>
      <linearGradient id={`${id}-kumo`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff4cf" />
        <stop offset="1" stopColor="#f0d37f" />
      </linearGradient>
      {/* 背景の部品 */}
      <linearGradient id={`${id}-washiFade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f8efdf" stopOpacity="1" />
        <stop offset="1" stopColor="#f8efdf" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-konFade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0e1834" stopOpacity="1" />
        <stop offset="1" stopColor="#0e1834" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-kinFade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#efd48e" stopOpacity="1" />
        <stop offset="1" stopColor="#efd48e" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-asa`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bcd3ec" />
        <stop offset="0.6" stopColor="#f7dfd2" />
        <stop offset="1" stopColor="#e6f0fa" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-madoSora`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d9dfe6" />
        <stop offset="1" stopColor="#f4f1e4" />
      </linearGradient>
      {/* 初日の出 */}
      <linearGradient id={`${id}-sora`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#141d47" />
        <stop offset="0.28" stopColor="#3a2f6f" />
        <stop offset="0.48" stopColor="#87497f" />
        <stop offset="0.66" stopColor="#df6f6a" />
        <stop offset="0.82" stopColor="#f8a974" />
        <stop offset="1" stopColor="#fde0a6" />
      </linearGradient>
      <radialGradient id={`${id}-hikari`}>
        <stop offset="0.3" stopColor="#fff3c4" stopOpacity="0.95" />
        <stop offset="0.6" stopColor="#ffc983" stopOpacity="0.45" />
        <stop offset="1" stopColor="#ff9f6b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-hi`} cx="0.45" cy="0.4">
        <stop offset="0" stopColor="#fffbe8" />
        <stop offset="0.6" stopColor="#ffe48f" />
        <stop offset="1" stopColor="#ffc35c" />
      </radialGradient>
      <linearGradient id={`${id}-fuji`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6d6fb2" />
        <stop offset="0.4" stopColor="#465597" />
        <stop offset="1" stopColor="#25325f" />
      </linearGradient>
      <linearGradient id={`${id}-fujiL`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffb39f" stopOpacity="0.55" />
        <stop offset="0.5" stopColor="#d98aa8" stopOpacity="0.25" />
        <stop offset="1" stopColor="#d98aa8" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-yukiF`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#ffe4dc" />
        <stop offset="0.42" stopColor="#fffdfb" />
        <stop offset="0.56" stopColor="#dfe7f6" />
        <stop offset="1" stopColor="#aebde0" />
      </linearGradient>
      <linearGradient id={`${id}-kasumi`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fde3c6" stopOpacity="0" />
        <stop offset="0.55" stopColor="#fde3c6" stopOpacity="0.8" />
        <stop offset="1" stopColor="#fde3c6" stopOpacity="0.15" />
      </linearGradient>
      <linearGradient id={`${id}-mizu`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f5bd8e" />
        <stop offset="1" stopColor="#8f93c2" />
      </linearGradient>
      <linearGradient id={`${id}-kinkumo`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff3c8" />
        <stop offset="0.5" stopColor="#f3d585" />
        <stop offset="1" stopColor="#dcae54" />
      </linearGradient>
      <linearGradient id={`${id}-take`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3f8a4c" />
        <stop offset="0.5" stopColor="#7cc07a" />
        <stop offset="1" stopColor="#3f8a4c" />
      </linearGradient>
      {/* 福寿草・雪 */}
      {lin("fk1", "#e89a00", "#ffe866")}
      {lin("fk2", "#f2b400", "#fff3a0")}
      <linearGradient id={`${id}-yuki`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e6f0fa" />
        <stop offset="1" stopColor="#fbfdff" />
      </linearGradient>
      {/* 水仙 */}
      {lin("ss", "#ecebdf", "#ffffff")}
      <linearGradient id={`${id}-ha`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#2f5c3a" />
        <stop offset="1" stopColor="#7fae6e" />
      </linearGradient>
      <linearGradient id={`${id}-gin`} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor="#f6f7f2" />
        <stop offset="1" stopColor="#e7ece4" />
      </linearGradient>
    </defs>
  );
}

export const NB_CSS = `
.nb-card .nb-bloom{transform-box:fill-box;transform-origin:center;animation:nbBloom 1.15s cubic-bezier(.2,.9,.25,1.15) both}
.nb-card .nb-petal{transform-box:fill-box;transform-origin:50% 100%;animation:nbPetal .8s cubic-bezier(.2,.9,.3,1.2) both}
.nb-card .nb-pop{transform-box:fill-box;transform-origin:center;animation:nbPop .6s ease-out both}
.nb-card .nb-leaf{transform-box:fill-box;transform-origin:left center;animation:nbLeaf .9s ease-out both}
.nb-card .nb-grow{transform-box:fill-box;transform-origin:center bottom;animation:nbGrow 1.3s cubic-bezier(.3,.8,.3,1) both}
.nb-card .nb-fade{animation:nbFade .9s ease-out both}
.nb-card .nb-rise{animation:nbRise 2.2s cubic-bezier(.2,.7,.2,1) both}
.nb-card .nb-draw{stroke-dasharray:1;stroke-dashoffset:0;animation:nbDraw 1.6s cubic-bezier(.4,0,.2,1) both}
.nb-card .nb-sheep{transform-box:fill-box;transform-origin:center bottom;animation:nbSheep 1s cubic-bezier(.3,1.4,.5,1) both}
.nb-card .nb-ch{transform-box:fill-box;transform-origin:center;animation:nbCh .55s ease-out both}
.nb-card .nb-seal{transform-box:fill-box;transform-origin:center;animation:nbSeal .45s cubic-bezier(.3,1.3,.5,1) both}
.nb-card .nb-snow{animation:nbSnow 7s linear infinite both}
.nb-card .nb-sway{animation:nbSway 8s ease-in-out infinite both}
.nb-card .nb-fly{animation:nbFly 2.6s cubic-bezier(.2,.7,.3,1) both}
.nb-card .nb-flap{transform-box:fill-box;transform-origin:50% 100%;animation:nbFlap 1.7s ease-in-out infinite alternate}
@keyframes nbBloom{from{transform:scale(0) rotate(-70deg);opacity:0}45%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbPetal{from{transform:scale(.15,0);opacity:0}40%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbPop{from{transform:scale(0);opacity:0}to{transform:none;opacity:1}}
@keyframes nbLeaf{from{transform:scale(0,.2);opacity:0}to{transform:none;opacity:1}}
@keyframes nbGrow{from{transform:scaleY(0);opacity:0}30%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbFade{from{opacity:0}to{opacity:1}}
@keyframes nbFly{from{transform:translate(90px,34px);opacity:0}35%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbFlap{from{transform:none}to{transform:scaleY(.6)}}
@keyframes nbRise{from{transform:translateY(170px);opacity:0}30%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes nbSheep{from{transform:translateY(60px) scale(.7);opacity:0}to{transform:none;opacity:1}}
@keyframes nbCh{from{transform:scale(1.25);opacity:0}to{transform:none;opacity:1}}
@keyframes nbSeal{from{transform:scale(1.8);opacity:0}to{transform:none;opacity:1}}
@keyframes nbSnow{from{transform:translateY(-50px);opacity:0}12%{opacity:1}88%{opacity:1}to{transform:translateY(90px);opacity:0}}
@keyframes nbSway{0%{transform:translate(0,-30px) rotate(0);opacity:0}15%{opacity:.9}50%{transform:translate(24px,20px) rotate(120deg)}85%{opacity:.9}100%{transform:translate(-10px,70px) rotate(240deg);opacity:0}}
/* 2026-12-31 に足した動き */
.nb-card .nb-driftA{transform-box:fill-box;transform-origin:center;animation:nbDriftA 12s linear infinite both}
.nb-card .nb-driftB{transform-box:fill-box;transform-origin:center;animation:nbDriftB 12s linear infinite both}
.nb-card .nb-tw{transform-box:fill-box;transform-origin:center;animation:nbTw 3s ease-in-out infinite both}
.nb-card .nb-spin{transform-box:fill-box;transform-origin:center;animation:nbSpin 60s linear infinite}
.nb-card .nb-float{animation:nbFloat2 7s ease-in-out infinite alternate}
.nb-card .nb-rollL{transform-box:fill-box;transform-origin:center;animation:nbRollL 1.5s cubic-bezier(.25,.8,.3,1) both}
.nb-card .nb-rollR{transform-box:fill-box;transform-origin:center;animation:nbRollR 1.5s cubic-bezier(.25,.8,.3,1) both}
.nb-card .nb-hane{transform-box:fill-box;transform-origin:center;animation:nbHane 1.8s cubic-bezier(.2,.7,.3,1) both}
.nb-card .nb-drop{transform-box:fill-box;transform-origin:center bottom;animation:nbDrop 1s cubic-bezier(.3,1.5,.5,1) both}
.nb-card .nb-hop{transform-box:fill-box;transform-origin:center bottom;animation:nbHop 1.6s ease-in-out infinite}
.nb-card .nb-walk{animation:nbWalk 2.4s cubic-bezier(.3,.8,.3,1) both}
.nb-card.nb-still .nb-amb{display:none}
@keyframes nbDriftA{from{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:.9}88%{opacity:.85}to{transform:translate(90px,1560px) rotate(560deg);opacity:0}}
@keyframes nbDriftB{from{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:.9}88%{opacity:.85}to{transform:translate(-90px,1560px) rotate(-520deg);opacity:0}}
@keyframes nbTw{0%,100%{transform:scale(.1);opacity:0}50%{transform:scale(1);opacity:.95}}
@keyframes nbSpin{to{transform:rotate(360deg)}}
@keyframes nbFloat2{from{transform:translateX(-14px)}to{transform:translateX(14px)}}
@keyframes nbRollL{from{transform:translateX(-620px) rotate(-420deg);opacity:0}20%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbRollR{from{transform:translateX(620px) rotate(420deg);opacity:0}20%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbHane{from{transform:translate(-520px,620px) rotate(-260deg);opacity:0}25%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbDrop{from{transform:translateY(-360px);opacity:0}40%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbHop{0%,55%,100%{transform:none}25%{transform:translateY(-34px)}}
@keyframes nbWalk{from{transform:translateX(-260px);opacity:0}25%{opacity:1}to{transform:none;opacity:1}}
.nb-card.nb-still *{animation:none!important}
@media (prefers-reduced-motion:reduce){.nb-card *{animation:none!important}}
`;

function artOf(d: DesignId, id: string, photo?: string, dai?: ReactNode): ReactNode {
  switch (d) {
    case "ume": return <ArtUme id={id} dai={dai} />;
    case "tsubaki": return <ArtTsubaki id={id} dai={dai} />;
    case "botan": return <ArtBotan id={id} />;
    case "hinode": return <ArtHinode id={id} dai={dai} />;
    case "fukujuso": return <ArtFukujuso id={id} />;
    case "suisen": return <ArtSuisen id={id} dai={dai} />;
    case "hanawa": return <ArtHanawa id={id} />;
    case "shashin_ume": return <ArtShashinUme id={id} photo={photo} dai={dai} />;
    case "shashin_hana": return <ArtShashinHana id={id} photo={photo} />;
    default: {
      const A = MORE_ART[d];
      return A ? <A id={id} photo={photo} dai={dai} /> : null;
    }
  }
}

/** カード1枚(SVG)。still=true は動きなし(咲いたあと)。photo = 写真のアドレス(写真のデザインだけ) */
export function CardArt({ card, fonts, id, still, className, svgRef, photo }: { card: Card; fonts: Fonts; id: string; still?: boolean; className?: string; svgRef?: React.Ref<SVGSVGElement>; photo?: string }) {
  const texts = layoutTexts(card);
  const seal = texts.find((t) => t.kind === "seal");
  const sc = sealOf(card.d);
  // 文字の台。ひつじ・花・竹などが 台にかくれないよう、DAI_NAKA のデザインは 絵の途中(背景のすぐ上)に敷く
  const dai = (
    <g className="nb-fade" style={dl(4.4)} data-dai="1">
      {daiOf(card.d, texts).map((r, k) => (
        <rect key={k} x={r.x} y={r.y} width={r.w} height={r.h} rx={46 - k * 3} fill={r.fill} opacity={0.2} />
      ))}
    </g>
  );
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className={`nb-card ${still ? "nb-still" : ""} ${className ?? ""}`} role="img" aria-label="年賀状" xmlns="http://www.w3.org/2000/svg">
      <Defs id={id} />
      {artOf(card.d, id, photo, DAI_NAKA.has(card.d) ? dai : null)}
      {seal && sc && (
        <g transform={`translate(${seal.x} ${seal.y})`}>
          <g className="nb-seal" style={dl(seal.delay)}>
            <rect x={-46} y={-46} width={92} height={92} rx={14} fill={sc.bg} />
            <rect x={-39} y={-39} width={78} height={78} rx={10} fill="none" stroke={sc.line} strokeWidth={2.5} opacity={0.85} />
          </g>
        </g>
      )}
      {!still && AMB[card.d] && <Ambient kind={AMB[card.d].kind} color={AMB[card.d].color} seed={card.d.length} />}
      {!DAI_NAKA.has(card.d) && dai}
      <g data-texts="1">
        {texts.map((t, i) => (
          <text
            key={i}
            x={t.x}
            y={t.y}
            fontSize={t.size}
            fontFamily={fonts[t.font]}
            fontWeight={t.weight ?? 400}
            fill={t.fill}
            textAnchor={t.anchor}
            dominantBaseline={t.mid ? "central" : "alphabetic"}
            letterSpacing={t.spacing ?? 0}
            className={t.kind === "seal" ? "nb-seal" : t.kind === "greet" ? "nb-ch" : "nb-fade"}
            style={dl(t.delay)}
          >
            {t.s}
          </text>
        ))}
      </g>
    </svg>
  );
}
