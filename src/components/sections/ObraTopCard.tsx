// 2026-12-18 ノブさん「オブラ・エテルナのカード自体は表に出しておいて。島に入るボタンは今のまま。
//   着工の年月日と、いま経過している時間を出して、おしゃれな1つのカードに。そこから ほかのオブラ・エテルナの所へ飛べるように。
//   イメージは変えないで、かっこいい感じで」
// → トップ用の まとまった1枚。見た目(黒・金・お城の絵・Didot と明朝)は ObraEternaCard と同じ。
//   くわしい中身(工事のようす・いまの段階の思想)は /obra-eterna に まとめてあり、下の4つの札から飛ぶ。
//   動くのは「着工から」の時間だけ(読んでいる間は ほかは何も動かない、のサイトの決まり)。
import Link from "next/link";
import { ObraElapsed } from "@/components/sections/ObraKoujiTimer";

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

// カードから飛べる先。ふえたら ここに足す
const LINKS = [
  { no: "I", en: "En obras", ja: "工事のようす", href: "/obra-eterna#kouji" },
  { no: "II", en: "Manifiesto", ja: "いまの段階の思想", href: "/obra-eterna#shisou" },
  { no: "III", en: "Obertura", ja: "序曲「終わらない工事」", href: "/music#2026-11-25-obra-eterna-obertura" },
  { no: "IV", en: "Archivo", ja: "オブラ・エテルナのすべて", href: "/obra-eterna" },
];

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
    <div
      className="relative overflow-hidden rounded-3xl p-[3px]"
      style={{
        background: "linear-gradient(135deg,#6a4a1e,#e9c77a 35%,#8a6a2e 60%,#f3dca0 85%,#6a4a1e)",
        boxShadow: "0 20px 60px rgba(227,194,122,.22)",
      }}
    >
      <div className="relative overflow-hidden rounded-[21px]" style={{ background: "#05060d", color: "#f4ecd8" }}>
        {/* お城の絵(上の部分だけ見せて、下は黒に溶かす) */}
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/obra-eterna/castle.svg"
            alt="雲を突き抜けて空の外まで建ちつづける塔と、そのまわりの不思議な形の建物たち。てっぺんはまだ工事中"
            width={600}
            height={600}
            className="block aspect-[5/4] h-auto w-full object-cover object-top"
            loading="lazy"
            decoding="async"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
            style={{ background: "linear-gradient(180deg,transparent,#05060d)" }}
            aria-hidden="true"
          />
        </div>

        <div className="relative -mt-10 px-5 pb-7 text-center sm:px-10">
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
            className="mx-auto mt-7 flex max-w-[300px] items-center justify-center gap-2 rounded-full px-6 py-4 font-bold transition-transform active:scale-95"
            style={{
              fontFamily: MINCHO,
              fontSize: "clamp(17px,4.8vw,20px)",
              letterSpacing: "0.2em",
              paddingLeft: "calc(1.5rem + 0.2em)",
              color: "#1a1408",
              background: "linear-gradient(180deg,#fff3d0 0%,#e9c77a 50%,#b88a42 100%)",
              boxShadow: "0 0 28px rgba(233,199,122,.35), inset 0 1px 0 rgba(255,255,255,.6)",
            }}
          >
            <span aria-hidden="true">🏝</span>島に入る
          </a>
          <p className="mt-2.5 text-[11px] leading-relaxed tracking-[0.1em]" style={{ color: SOFT }}>
            <span className="inline-block">工事中の島を、自由に歩けます。</span>
            <span className="inline-block">少し重いので Wi-Fi がおすすめ。</span>
          </p>

          <div className="mt-8">
            <Rule />
          </div>

          {/* ほかのオブラ・エテルナへ */}
          <ul className="mx-auto mt-6 grid max-w-[520px] grid-cols-2 gap-2.5 text-left">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="group flex h-full flex-col rounded-xl px-3.5 py-3 transition-colors"
                  style={{ border: "1px solid rgba(227,194,122,.28)", background: "rgba(227,194,122,.04)" }}
                >
                  <span className="flex items-baseline gap-2">
                    <span className="text-[10px] tracking-[0.2em]" style={{ fontFamily: DIDOT, color: GOLD, opacity: 0.75 }}>
                      {l.no}
                    </span>
                    <span className="italic" style={{ fontFamily: DIDOT, fontSize: "clamp(16px,4.6vw,19px)", color: GOLD, lineHeight: 1.1 }}>
                      {l.en}
                    </span>
                  </span>
                  <span className="mt-1.5 flex items-end justify-between gap-1 text-[12px] leading-snug" style={{ fontFamily: MINCHO, color: "#e6dbc2" }}>
                    <span>{l.ja}</span>
                    <span aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-0.5" style={{ color: GOLD }}>
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-sm italic tracking-[0.12em]" style={{ fontFamily: DIDOT, color: GOLD }}>
            Siempre en obras{" "}
            <span className="inline-block text-xs not-italic tracking-[0.15em]" style={{ fontFamily: MINCHO, color: SOFT }}>
              ── いつまでも工事中
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
