// 2026-12-22 ノブさん: 「ぜんぶ壊せ!」を ホームページの一番上の部分に、新しく入荷しました的なカードで。ちょっとシュールに。
//   → まじめな「物件のご案内」の書き方で、ぜんぶ こわしていい部屋を紹介する(言い方は固いのに、中身はめちゃくちゃ、のずれ)。
//   ★「本日入荷」は使わない(次の日も残るので)。ゲーム本体は向こうのアドレスをそのまま開く。
const URL = "https://roguepink.github.io/hakai/";
const INK = "#1d1b18";
const RED = "#c8262e";
const PAPER = "#f5f1e6";
const MINCHO =
  '"Hiragino Mincho ProN", "Hiragino Mincho Pro", "Yu Mincho", YuMincho, "Noto Serif JP", "Noto Serif CJK JP", serif';

// 物件概要(1行ずつ。スマホで変なところで切れないように、かたまりごとに分ける)
const ROWS: { k: string; v: string[] }[] = [
  { k: "所在地", v: ["オフィス・バー・家電売場・倉庫・", "ホテル・美術館・ライブハウス・", "ボウリング場・車の店・宮殿"] },
  { k: "間取り", v: ["各5部屋", "(壁は こわすと 次の部屋に", "つながっております)"] },
  { k: "設備", v: ["モニター・シャンデリア・", "高級車 ほか", "(すべて こわれます)"] },
  { k: "原状回復", v: ["不要"] },
  { k: "家賃", v: ["0円"] },
];

export default function HakaiCard() {
  return (
    <div className="relative w-full min-w-0">
      <article
        className="relative overflow-hidden rounded-md"
        style={{ background: PAPER, color: INK, boxShadow: `0 0 0 1px ${INK}22, 0 14px 40px -12px rgba(0,0,0,0.45)` }}
      >
        {/* 上の帯: 新しく入荷しました */}
        <div
          className="flex items-center justify-center gap-2 whitespace-nowrap px-4 py-2 text-center text-xs font-bold tracking-[0.18em] sm:text-sm"
          style={{ background: INK, color: PAPER }}
        >
          <span className="rounded-sm px-1.5 py-0.5 text-[10px] tracking-[0.2em] sm:text-xs" style={{ background: RED, color: "#fff" }}>
            NEW
          </span>
          新しく入荷しました
        </div>

        <div className="relative flex flex-col items-center gap-8 px-6 pb-10 pt-8 sm:flex-row sm:items-start sm:gap-12 sm:px-12 sm:pb-12 sm:pt-10">
          {/* スマホでは、題を絵より先に */}
          <div className="w-full text-center sm:hidden">
            <Heading />
          </div>

          {/* 左: 物件の写真(押すと そのまま遊べる) */}
          <div className="relative w-full max-w-[200px] shrink-0 sm:max-w-[240px]">
            {/* 写真の右上の はんこ(題に重ならないように 写真の角に) */}
            <span
              aria-hidden
              className="absolute -right-12 -top-6 z-20 flex h-[68px] w-[68px] rotate-[-14deg] items-center justify-center rounded-full border-[3px] text-center text-[13px] font-bold leading-[1.15] sm:h-20 sm:w-20 sm:text-[15px]"
              style={{ borderColor: RED, color: RED, fontFamily: MINCHO, background: PAPER, boxShadow: `0 0 0 3px ${PAPER}` }}
            >
              壊して
              <br />
              よし
            </span>

            <a
              href={URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ぜんぶ壊せ! をいますぐ遊ぶ"
              className="group relative block aspect-[390/844] overflow-hidden border-[6px] bg-white"
              style={{ borderColor: "#fff", boxShadow: `0 0 0 1px ${INK}33, 4px 6px 14px rgba(0,0,0,0.25)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/games/hakai/poster.jpg"
                alt="宮殿の金の像が くずれ落ちて「パーフェクト!」と出ているゲームの画面"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </a>
            <p className="mt-2 text-center text-[11px] tracking-[0.12em] opacity-60" style={{ fontFamily: MINCHO }}>
              ※ 写真は解体中のものです
            </p>
          </div>

          {/* 右: 題・物件概要 */}
          <div className="w-full min-w-0 text-center sm:text-left">
            <div className="hidden sm:block">
              <Heading />
            </div>

            <dl
              className="mx-auto mt-2 max-w-md border-t text-left text-[13px] leading-relaxed sm:mx-0 sm:mt-7 sm:text-sm"
              style={{ borderColor: `${INK}55`, fontFamily: MINCHO }}
            >
              {ROWS.map((r) => (
                <div key={r.k} className="flex gap-3 border-b py-2" style={{ borderColor: `${INK}55` }}>
                  <dt className="w-[4.8em] shrink-0 font-bold tracking-[0.08em] opacity-70">{r.k}</dt>
                  <dd className="min-w-0 font-bold">
                    {r.v.map((part) => (
                      <span key={part} className="inline-block max-w-full">
                        {part}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mx-auto mt-5 max-w-md text-[12px] leading-loose opacity-75 sm:mx-0 sm:text-[13px]" style={{ fontFamily: MINCHO }}>
              <span className="inline-block">※ 内見中に こわしても、</span>
              <span className="inline-block">怒られません。</span>
              <br />
              <span className="inline-block">※ こわした物は、</span>
              <span className="inline-block">元には戻りません。</span>
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3 sm:justify-start">
              <a
                href={URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm px-7 py-3.5 text-sm font-bold tracking-[0.1em] text-white transition-transform hover:scale-[1.03] active:scale-[0.98] motion-reduce:transition-none sm:text-base"
                style={{ background: RED, boxShadow: `0 3px 0 ${INK}` }}
              >
                内見する(遊ぶ) →
              </a>
              <a
                href="/games"
                className="inline-flex items-center gap-2 rounded-sm border px-6 py-3.5 text-sm font-bold tracking-[0.08em] transition-colors hover:bg-black/5 sm:text-base"
                style={{ borderColor: INK }}
              >
                ほかの物件(ゲーム)
              </a>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

function Heading() {
  return (
    <>
      <p className="text-xs font-bold tracking-[0.4em] opacity-70 sm:text-sm" style={{ fontFamily: MINCHO }}>
        物件のご案内
      </p>
      <h3
        className="mt-2 whitespace-nowrap text-[44px] font-black leading-tight tracking-tight min-[380px]:text-5xl sm:text-6xl"
        style={{ fontFamily: MINCHO }}
      >
        ぜんぶ壊せ!
      </h3>
      <p className="mt-2 text-[13px] font-bold tracking-[0.12em] sm:text-sm" style={{ fontFamily: MINCHO }}>
        全10物件・各5部屋 / 解体 ご自由に
      </p>
    </>
  );
}
