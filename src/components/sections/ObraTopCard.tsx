// 2026-12-18 ノブさん「オブラ・エテルナのカード自体は表に出しておいて。島に入るボタンは今のまま。
//   着工の年月日と、いま経過している時間を出して、おしゃれな1つのカードに。そこから ほかのオブラ・エテルナの所へ飛べるように。
//   イメージは変えないで、かっこいい感じで」
// → トップ用の まとまった1枚。見た目(黒・金・お城の絵・Didot と明朝)は ObraEternaCard と同じ。
//   くわしい中身(工事のようす・いまの段階の思想)は /obra-eterna に まとめてあり、下の4つの札から飛ぶ。
// 2027-01-01 ノブさん「下の4つのボタンが押せるか押せないか分からない。カード自身を少しだけ 3D 化させて、全体的に絵も少し変えてアップデートして」
// → 絵は 4枚の重ね(public/obra-eterna/castle3-*.svg。scripts/obra-eterna/make_castle_layers.py で作る。手で直さない)。塔は 絵の金の窓から 飛び出す。
//   傾きは ObraTilt(スクロール・さわったとき だけ動く)。見た目は obraTop.css。
//   4つは 色ちがいの 厚いボタンに。絵の印と「動画を見る ›」などの札をつけ、押すと沈む。
//   こちらで足した文:「押すと ひらきます」「動画を見る」「読む・聴く」「曲を聴く」「ぜんぶ見る」
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { ObraElapsed } from "@/components/sections/ObraKoujiTimer";
import ObraTilt from "@/components/sections/ObraTilt";
import "./obraTop.css";

const SHIMA_URL = "https://roguepink.github.io/obra-shima/";

const MINCHO = "'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP',serif";
const DIDOT = "Didot,'Bodoni 72','Bodoni MT','Playfair Display','Times New Roman',serif";
const GOLD = "#e3c27a";
const SOFT = "#bfae86";
const GOLD_TEXT = {
  background: "linear-gradient(180deg,#fff3d0 0%,#e9c77a 50%,#a77d38 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
} as const;

const E = "#ffe7ae"; // 印の線の色
const line = { fill: "none", stroke: E, strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

// カードから飛べる先。ふえたら ここに足す(face = ボタンの面の色 / side = 厚みの色 / go = 何ができるか)
const LINKS: { en: string; ja: string[]; go: string; href: string; face: string; side: string; icon: ReactNode }[] = [
  {
    en: "En obras", ja: ["工事の", "ようす"], go: "動画を見る", href: "/obra-eterna#kouji", face: "#9a5a14", side: "#4d2a06",
    icon: (<><path d="M15 43V9M21 43V9M15 9l3-5 3 5M6 11h37M18 4l23 7M15 17l6 6M21 17l-6 6M15 29l6 6M21 29l-6 6M10 43h16" {...line} /><path d="M37 11v10" {...line} /><rect x="31" y="21" width="12" height="8" rx="1.5" fill={E} /></>),
  },
  {
    en: "Manifiesto", ja: ["いまの段階の", "思想"], go: "読む・聴く", href: "/obra-eterna#shisou", face: "#1c4f9c", side: "#0b2450",
    icon: (<><path d="M24 13C19 8 12 7 5 8v28c7-1 14 0 19 5 5-5 12-6 19-5V8c-7-1-14 0-19 5ZM24 13v28" {...line} /><path d="M11 16c3 0 5 .5 7 1.5M11 23c3 0 5 .5 7 1.5M37 16c-3 0-5 .5-7 1.5M37 23c-3 0-5 .5-7 1.5" {...line} strokeWidth={2} /></>),
  },
  {
    en: "Obertura", ja: ["序曲", "「終わらない", "工事」"], go: "曲を聴く", href: "/music#2026-11-25-obra-eterna-obertura", face: "#96213f", side: "#480a1b",
    icon: (<><path d="M17 36V11l22-5v25M17 18l22-5" {...line} /><ellipse cx="12" cy="36" rx="6" ry="4.6" fill={E} /><ellipse cx="34" cy="31" rx="6" ry="4.6" fill={E} /></>),
  },
  {
    en: "Archivo", ja: ["オブラ・", "エテルナの", "すべて"], go: "ぜんぶ見る", href: "/obra-eterna", face: "#17694a", side: "#062f20",
    icon: (<><path d="M5 43h38M9 43V22h8v21M31 43V22h8v21M17 43V14h14v29M7 22l6-8 6 8M29 22l6-8 6 8M15 14l9-11 9 11" {...line} /><path d="M21 43v-7a3 3 0 0 1 6 0v7Z" fill={E} /><circle cx="24" cy="21" r="2.4" fill={E} /></>),
  },
];

const LAYERS = [
  { k: "sora", h: 600 },
  { k: "oku", h: 600 },
  { k: "tou", h: 690 },
  { k: "mae", h: 600 },
];
const Layer = ({ i }: { i: number }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={`ob-${LAYERS[i].k}`} src={`/obra-eterna/castle3-${LAYERS[i].k}.svg`} alt="" width={600} height={LAYERS[i].h} loading="lazy" decoding="async" />
);

function Rule() {
  return (
    <div className="mx-auto flex max-w-[260px] items-center justify-center gap-3" style={{ color: GOLD }} aria-hidden="true">
      <i className="h-px flex-1" style={{ background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />✦
      <i className="h-px flex-1" style={{ background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />
    </div>
  );
}

export default function ObraTopCard() {
  return (
    <ObraTilt>
    <div className="ob-card">
      <div className="ob-in">
        {/* お城の絵(奥から 空・奥の建物・塔・手前。塔だけ 金の窓から 飛び出す) */}
        <div
          className="ob-stage aspect-square"
          role="img"
          aria-label="夜明けの海の島に建つ、雲を突き抜けた塔と不思議な形の建物たち。塔には明かりがまきつき、てっぺんには星。気球と飛行船が飛んでいる"
        >
          <div className="ob-pane">
            <Layer i={0} />
            <Layer i={1} />
          </div>
          <Layer i={2} />
          <div className="ob-pane">
            <Layer i={3} />
          </div>
          <div className="ob-glass" />
        </div>

        <div className="relative mt-9 px-4 pb-8 text-center sm:px-10">
          <p className="text-[11px] tracking-[0.38em]" style={{ fontFamily: DIDOT, color: GOLD, opacity: 0.85 }}>
            — CONSTRUCCIÓN ETERNA —
          </p>
          <h3
            className="mt-3"
            style={{
              fontFamily: DIDOT,
              fontWeight: 400,
              fontSize: "clamp(36px,10vw,64px)",
              letterSpacing: "0.16em",
              paddingLeft: "0.16em",
              lineHeight: 1,
              ...GOLD_TEXT,
            }}
          >
            OBRA ETERNA
          </h3>
          <p className="mt-3 text-[15px] tracking-[0.5em] max-[359px]:tracking-[0.3em]" style={{ fontFamily: MINCHO, paddingLeft: "0.5em" }}>
            オブラ・エテルナ
          </p>
          <p className="mt-1.5 text-xs tracking-[0.2em]" style={{ fontFamily: MINCHO, color: SOFT }}>
            永遠の作品、永遠の工事。
          </p>

          {/* 着工の年月日 と 着工からの時間 を1つの帯に */}
          <div
            className="mx-auto mt-6 max-w-[520px] rounded-2xl px-3 py-5"
            style={{ border: "1px solid rgba(227,194,122,.35)", background: "linear-gradient(180deg,rgba(227,194,122,.06),rgba(227,194,122,0))" }}
          >
            <p className="text-[11px] tracking-[0.4em]" style={{ color: SOFT, paddingLeft: "0.4em" }}>
              着工
            </p>
            <p className="mt-2 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1" style={{ fontFamily: DIDOT, color: "#fff3d0" }}>
              <span style={{ fontSize: "clamp(26px,8vw,36px)", letterSpacing: "0.06em", lineHeight: 1, ...GOLD_TEXT }}>2026.11.30</span>
              <span className="text-[11px] tracking-[0.4em]" style={{ color: GOLD }}>
                MON
              </span>
              <span style={{ fontSize: "clamp(15px,4.4vw,19px)", letterSpacing: "0.14em", fontVariantNumeric: "tabular-nums" }}>
                18:17<span style={{ fontSize: "0.72em", color: GOLD }}>:40</span>
              </span>
            </p>
            <div className="mx-auto my-4 h-px max-w-[200px]" style={{ background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} aria-hidden="true" />
            <p className="text-[11px] tracking-[0.3em]" style={{ color: SOFT, paddingLeft: "0.3em" }}>
              着工から
            </p>
            <p className="mt-1.5" style={{ fontFamily: MINCHO, fontSize: "clamp(18px,5.4vw,24px)", letterSpacing: "0.04em" }}>
              <ObraElapsed numFont={`Didot,'Bodoni 72','Times New Roman',${MINCHO}`} color="#fff3d0" unitColor={SOFT} />
            </p>
            <p className="mt-3 text-[11px] tracking-[0.2em]" style={{ color: SOFT }}>
              完成予定 <span style={{ fontFamily: DIDOT, fontSize: "1.5em", color: "#fff3d0", verticalAlign: "-0.1em" }}>∞</span>
            </p>
          </div>

          {/* 島に入るボタン(前のカードと同じ) */}
          <a
            href={SHIMA_URL}
            target="_blank"
            rel="noopener"
            className="ob-key ob-shima font-bold"
            style={{ fontFamily: MINCHO, fontSize: "clamp(18px,5vw,21px)", letterSpacing: "0.2em" }}
          >
            <span aria-hidden="true">🏝</span>島に入る
            <span aria-hidden="true">›</span>
          </a>
          <p className="mt-6 text-[11px] leading-relaxed tracking-[0.1em]" style={{ color: SOFT }}>
            <span className="inline-block">工事中の島を、自由に歩けます。</span>
            <span className="inline-block">少し重いので Wi-Fi がおすすめ。</span>
          </p>

          <div className="mt-8">
            <Rule />
          </div>

          {/* ほかのオブラ・エテルナへ */}
          <p className="mt-5 text-[13px] tracking-[0.2em]" style={{ fontFamily: MINCHO, color: "#fff3d0", paddingLeft: "0.2em" }}>
            押すと ひらきます
          </p>
          <ul className="ob-keys">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="ob-key ob-door" style={{ "--face": l.face, "--side": l.side } as CSSProperties}>
                  <svg viewBox="0 0 48 48" aria-hidden="true">{l.icon}</svg>
                  <span className="en" style={{ fontFamily: DIDOT }} lang="es">{l.en}</span>
                  <span className="ja" style={{ fontFamily: MINCHO }}><span>{l.ja.map((t) => <span key={t}>{t}</span>)}</span></span>
                  <span className="go">{l.go}<span aria-hidden="true">›</span></span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-11 text-sm italic tracking-[0.12em]" style={{ fontFamily: DIDOT, color: GOLD }}>
            Siempre en obras{" "}
            <span className="inline-block text-xs not-italic tracking-[0.15em]" style={{ fontFamily: MINCHO, color: SOFT }}>
              ── いつまでも工事中
            </span>
          </p>
        </div>
      </div>
    </div>
    </ObraTilt>
  );
}
