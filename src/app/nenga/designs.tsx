// 2026-12-27 ノブさん「年賀状を簡単に出せる仕組み。フラワーレターならではの花を咲かせる・羊年(2027 未)の干支・ちゃちゃっと作れる」
// 動く年賀状の絵(3つのデザイン)。外の絵や部品は使わず、ここで線と形から描く(軽い・はがきの画像にしても くっきり)。
//
// 作りの決まり
// - はがきと同じ縦横(100×148mm)= viewBox 1000×1480。
// - 動きは CSS。「動きなし」の見た目 = 咲き終わった最後の見た目(はがきの画像にするときは動きを止めて描く)。
// - 文字は SVG の <text> 1つずつ(縦書きは1文字ずつ置く)。同じ並び(layoutTexts)を、はがきの画像を描くとき(canvas)にも使う。
// - ぼかしのフィルターは使わない(iPhone で黒い四角が出たことがある)。
import type { CSSProperties, ReactNode } from "react";

export type DesignId = "ume" | "tsubaki" | "hanawa";
export type GreetId = "kinga" | "geishun" | "gasho" | "akeome" | "happy" | "akeome2";
export type FontKey = "brush" | "min" | "maru" | "script";
export type Fonts = Record<FontKey, string>;

export type Card = { d: DesignId; g: GreetId; m: string; f: string; t: string };

export const DESIGNS: { id: DesignId; name: string; note: string; greets: GreetId[] }[] = [
  { id: "ume", name: "紅梅とひつじ", note: "白い和紙に、紅梅がひらく", greets: ["kinga", "akeome", "geishun", "gasho"] },
  { id: "tsubaki", name: "椿と金のひつじ", note: "紺に金、椿が咲く 大人の年賀状", greets: ["kinga", "akeome", "geishun", "gasho"] },
  { id: "hanawa", name: "花かんむりのひつじ", note: "花の輪が 順に咲く、やさしい色", greets: ["akeome2", "happy"] },
];

export const GREETS: Record<GreetId, { label: string; note: string }> = {
  kinga: { label: "謹賀新年", note: "目上の方にも" },
  akeome: { label: "あけましておめでとうございます", note: "どなたにも" },
  geishun: { label: "迎春", note: "短く すっきり" },
  gasho: { label: "賀正", note: "親しい方・お友だちに" },
  akeome2: { label: "あけまして おめでとうございます", note: "どなたにも" },
  happy: { label: "HAPPY NEW YEAR", note: "お友だち・家族に" },
};

// 年賀状のことばの決まり: 「去年」は使わない(昨年・旧年)、「新年あけまして」は重ねことばなので使わない
export const MESSAGES = [
  "昨年は大変お世話になりました。本年もどうぞよろしくお願いいたします。",
  "旧年中はありがとうございました。今年もよろしくお願いします。",
  "皆さまのご健康とご多幸を、心よりお祈り申し上げます。",
  "今年も たくさん会えますように。どうぞよろしくね。",
  "穏やかで あたたかい一年になりますように。",
];

export const W = 1000;
export const H = 1480;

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
      const parts = wrapChars(s, per);
      lines.push(...parts.slice(0, -1));
      cur = parts[parts.length - 1] ?? "";
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

function wrapChars(text: string, per: number): string[] {
  const t = text.replace(/\s+/g, " ").trim();
  if (!t) return [];
  const chars = Array.from(t);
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

function vertical(text: string, x: number, top: number, size: number, step: number, base: Omit<TextItem, "s" | "x" | "y" | "size" | "mid" | "anchor" | "delay">, d0: number, dd: number): TextItem[] {
  return Array.from(text).map((s, i) => ({ ...base, s, x, y: top + i * step + step / 2, size, anchor: "middle", mid: true, delay: d0 + i * dd }));
}

export function layoutTexts(c: Card): TextItem[] {
  const out: TextItem[] = [];
  const msg = (lines: string[], cx: number, y0: number, lh: number, size: number, fill: string, font: FontKey = "min") =>
    lines.forEach((s, i) => out.push({ s, x: cx, y: y0 + i * lh, size, font, fill, anchor: "middle", weight: 500, delay: 5.0 + i * 0.25, kind: "msg" }));

  if (c.d === "ume" || c.d === "tsubaki") {
    const gold = c.d === "tsubaki";
    const ink = gold ? "#f1d38a" : "#1f1a17";
    const sub = gold ? "#f4ead6" : "#3a2e28";
    const gx = c.d === "ume" ? 790 : 500;
    const ume = c.d === "ume";
    const base = { font: "brush" as FontKey, fill: ink, kind: "greet" as const };
    let bottom = 0;
    if (c.g === "kinga" || c.g === "geishun" || c.g === "gasho") {
      const t = GREETS[c.g].label;
      const size = t.length === 4 ? (ume ? 140 : 128) : 190;
      const step = t.length === 4 ? (ume ? 142 : 132) : 205;
      const top = ume ? 360 : 175;
      out.push(...vertical(t, gx, top, size, step, base, 3.0, 0.32));
      bottom = top + step * t.length;
    } else {
      // あけまして / おめでとうございます(縦2行・右から)
      const top = ume ? 300 : 160;
      const big = ume ? 78 : 72;
      const sm = ume ? 58 : 52;
      out.push(...vertical("あけまして", gx + 48, top, big, big + 2, base, 3.0, 0.16));
      out.push(...vertical("おめでとうございます", gx - 46, top + big + 2, sm, sm + 2, base, 3.8, 0.12));
      bottom = top + big + 2 + (sm + 2) * 10;
    }
    // はんこ「未」: 梅は あいさつの下、椿は あいさつの右下(下は ひつじ)
    const side = !ume && c.g === "akeome"; // 椿の「あけまして…」は下に ひつじがいるので、右下に置く
    const sealX = side ? gx + 112 : gx;
    const sealY = side ? bottom - 50 : bottom + 50;
    out.push({ s: "未", x: sealX, y: sealY + 2, size: 62, font: "min", weight: 800, fill: gold ? "#14213d" : "#fffaf2", anchor: "middle", mid: true, delay: 4.7, kind: "seal" });
    // ひとこと
    const lines = wrapJa(c.m, 19, 3);
    const my = ume ? 1135 : 1150;
    msg(lines, 500, my, 60, 38, sub);
    const ly = my + Math.max(lines.length, 1) * 60 + 30;
    out.push({ s: "令和九年 元旦", x: 500, y: ly, size: 30, font: "min", fill: gold ? "#d9bb72" : "#8a6a3c", anchor: "middle", weight: 500, delay: 5.7, kind: "sub", spacing: 4 });
    if (c.f) out.push({ s: c.f, x: 500, y: ly + 78, size: 44, font: "min", fill: sub, anchor: "middle", weight: 600, delay: 6.0, kind: "sub", spacing: 4 });
    if (c.t) out.push({ s: c.t, x: 96, y: 128, size: 38, font: "min", fill: sub, anchor: "start", weight: 600, delay: 5.9, kind: "sub" });
    return out;
  }

  // 花かんむり
  const ink = "#b0466a";
  if (c.g === "happy") {
    out.push({ s: "Happy New Year", x: 500, y: 250, size: 118, font: "script", fill: ink, anchor: "middle", delay: 3.1, kind: "greet" });
    out.push({ s: "2027", x: 500, y: 372, size: 92, font: "maru", weight: 700, fill: "#e08aa6", anchor: "middle", delay: 3.6, kind: "greet", spacing: 18 });
  } else {
    out.push({ s: "あけまして", x: 500, y: 232, size: 82, font: "maru", weight: 700, fill: ink, anchor: "middle", delay: 3.1, kind: "greet", spacing: 6 });
    out.push({ s: "おめでとうございます", x: 500, y: 340, size: 70, font: "maru", weight: 700, fill: ink, anchor: "middle", delay: 3.5, kind: "greet", spacing: 2 });
  }
  const lines = wrapJa(c.m, 19, 3);
  msg(lines, 500, 1170, 60, 38, "#5a4048", "maru");
  const ly = 1170 + Math.max(lines.length, 1) * 60 + 22;
  out.push({ s: "2027 ひつじ年 元旦", x: 500, y: ly, size: 30, font: "maru", fill: "#c48aa0", anchor: "middle", weight: 500, delay: 5.7, kind: "sub", spacing: 3 });
  if (c.f) out.push({ s: c.f, x: 500, y: ly + 74, size: 44, font: "maru", fill: "#5a4048", anchor: "middle", weight: 700, delay: 6.0, kind: "sub", spacing: 3 });
  if (c.t) out.push({ s: c.t, x: 90, y: 110, size: 36, font: "maru", fill: "#7a5a66", anchor: "start", weight: 700, delay: 5.9, kind: "sub" });
  return out;
}

// ---------- 小さな道具 ----------
function rnd(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const dl = (sec: number): CSSProperties => ({ animationDelay: `${sec.toFixed(2)}s` });

/** 梅の花(5枚の丸い花びら) */
function Ume({ x, y, r, rot = 0, delay, fill, center = "#f4c95d", stamen = "#a8781e" }: { x: number; y: number; r: number; rot?: number; delay: number; fill: string; center?: string; stamen?: string }) {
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

function Bud({ x, y, r, fill, delay }: { x: number; y: number; r: number; fill: string; delay: number }) {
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
function Tsubaki({ x, y, r, rot = 0, delay, id }: { x: number; y: number; r: number; rot?: number; delay: number; id: string }) {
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

function Leaf({ x, y, len, rot, delay, fill = "#1d4a37", vein = "#c9a64a" }: { x: number; y: number; len: number; rot: number; delay: number; fill?: string; vein?: string }) {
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
function Koban({ x, y, r, rot = 0, delay, fill, center = "#fff4c2" }: { x: number; y: number; r: number; rot?: number; delay: number; fill: string; center?: string }) {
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
function Sheep({ x, y, s, kind, delay, id }: { x: number; y: number; s: number; kind: "cream" | "gold" | "crown"; delay: number; id: string }) {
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

function Sprinkles({ seed, n, box, colors, delay }: { seed: number; n: number; box: [number, number, number, number]; colors: string[]; delay: number }) {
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

// ---------- 3つのデザイン ----------
function ArtUme({ id }: { id: string }) {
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
      <Sprinkles seed={7} n={70} box={[40, 40, 960, 1440]} colors={["#d6b25e", "#e8cf8a", "#c79a3a"]} delay={0.2} />
      <rect x={34} y={34} width={W - 68} height={H - 68} fill="none" stroke="#c9a24f" strokeWidth={3} className="nb-fade" style={dl(0.1)} />
      <rect x={46} y={46} width={W - 92} height={H - 92} fill="none" stroke="#c9a24f" strokeWidth={1.2} className="nb-fade" style={dl(0.2)} />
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
      {/* ひつじ */}
      <Sheep x={320} y={1040} s={1.12} kind="cream" delay={2.6} id={id} />
    </>
  );
}

function ArtTsubaki({ id }: { id: string }) {
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-kon)`} />
      <Sprinkles seed={11} n={90} box={[40, 40, 960, 1440]} colors={["#e9c46a", "#f6dc8f", "#b98b2e"]} delay={0.2} />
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

function ArtHanawa({ id }: { id: string }) {
  const cols = ["#f7a8c4", "#ffc9a3", "#c9b6f2", "#a8e0c8", "#ffe08a", "#f9b8d6"];
  const N = 22;
  const cx = 500;
  const cy = 760;
  const R = 290;
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-pastel)`} />
      <Sprinkles seed={3} n={60} box={[30, 30, 970, 1450]} colors={["#f6c3d4", "#fbe1a6", "#d7cbf4", "#bfe8d6"]} delay={0.2} />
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

function Defs({ id }: { id: string }) {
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
    </defs>
  );
}

export const NB_CSS = `
.nb-card .nb-bloom{transform-box:fill-box;transform-origin:center;animation:nbBloom 1.15s cubic-bezier(.2,.9,.25,1.15) both}
.nb-card .nb-pop{transform-box:fill-box;transform-origin:center;animation:nbPop .6s ease-out both}
.nb-card .nb-leaf{transform-box:fill-box;transform-origin:left center;animation:nbLeaf .9s ease-out both}
.nb-card .nb-fade{animation:nbFade .9s ease-out both}
.nb-card .nb-draw{stroke-dasharray:1;stroke-dashoffset:0;animation:nbDraw 1.6s cubic-bezier(.4,0,.2,1) both}
.nb-card .nb-sheep{transform-box:fill-box;transform-origin:center bottom;animation:nbSheep 1s cubic-bezier(.3,1.4,.5,1) both}
.nb-card .nb-ch{transform-box:fill-box;transform-origin:center;animation:nbCh .55s ease-out both}
.nb-card .nb-seal{transform-box:fill-box;transform-origin:center;animation:nbSeal .45s cubic-bezier(.3,1.3,.5,1) both}
@keyframes nbBloom{from{transform:scale(0) rotate(-70deg);opacity:0}45%{opacity:1}to{transform:none;opacity:1}}
@keyframes nbPop{from{transform:scale(0);opacity:0}to{transform:none;opacity:1}}
@keyframes nbLeaf{from{transform:scale(0,.2);opacity:0}to{transform:none;opacity:1}}
@keyframes nbFade{from{opacity:0}to{opacity:1}}
@keyframes nbDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes nbSheep{from{transform:translateY(60px) scale(.7);opacity:0}to{transform:none;opacity:1}}
@keyframes nbCh{from{transform:scale(1.25);opacity:0}to{transform:none;opacity:1}}
@keyframes nbSeal{from{transform:scale(1.8);opacity:0}to{transform:none;opacity:1}}
.nb-card.nb-still *{animation:none!important}
@media (prefers-reduced-motion:reduce){.nb-card *{animation:none!important}}
`;

/** カード1枚(SVG)。still=true は動きなし(咲いたあと) */
export function CardArt({ card, fonts, id, still, className, svgRef }: { card: Card; fonts: Fonts; id: string; still?: boolean; className?: string; svgRef?: React.Ref<SVGSVGElement> }) {
  const texts = layoutTexts(card);
  const seal = texts.find((t) => t.kind === "seal");
  const art: ReactNode = card.d === "ume" ? <ArtUme id={id} /> : card.d === "tsubaki" ? <ArtTsubaki id={id} /> : <ArtHanawa id={id} />;
  const sealColor = card.d === "tsubaki" ? "#e2bd62" : "#c8283f";
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className={`nb-card ${still ? "nb-still" : ""} ${className ?? ""}`} role="img" aria-label="年賀状" xmlns="http://www.w3.org/2000/svg">
      <Defs id={id} />
      {art}
      {seal && (
        <g transform={`translate(${seal.x} ${seal.y})`}>
          <g className="nb-seal" style={dl(seal.delay)}>
            <rect x={-46} y={-46} width={92} height={92} rx={14} fill={sealColor} />
            <rect x={-39} y={-39} width={78} height={78} rx={10} fill="none" stroke={card.d === "tsubaki" ? "#14213d" : "#fffaf2"} strokeWidth={2.5} opacity={0.85} />
          </g>
        </g>
      )}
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
