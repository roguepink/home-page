// 2026-12-22 ノブさん: 「ぜんぶ壊せ!」を ホームページの一番上の部分に、新しく入荷しました的なカードで。ちょっとシュールに。
//   → まじめな「物件のご案内」の書き方で、ぜんぶ こわしていい部屋を紹介する(言い方は固いのに、中身はめちゃくちゃ、のずれ)。
// 同日 ノブさん「殺風景すぎる。大人っぽく、かっこよく」
//   → 高級マンションのパンフレットふうに作り直し(黒と金・明朝・細い金の線・写真に金のふち)。物件ごっこの言い回しは そのまま。
//   ★「本日入荷」は使わない(次の日も残るので)。ゲーム本体は向こうのアドレスをそのまま開く。
//   ★ ぼかし(blur)は使わない(iPhone で黒い四角になる)。動きは押したときの小さな動きだけ。
const URL = "https://roguepink.github.io/hakai/";
const BG = "#0f0e0c";
const GOLD = "#c9a45c";
const GOLD_LIGHT = "#e6cf98";
const IVORY = "#efe8d8";
const RED = "#b3262d";
const MINCHO =
  '"Hiragino Mincho ProN", "Hiragino Mincho Pro", "Yu Mincho", YuMincho, "Noto Serif JP", "Noto Serif CJK JP", serif';
const SERIF_EN = '"Cormorant Garamond", "Times New Roman", "Hiragino Mincho ProN", serif';

// 物件概要(1行ずつ。スマホで変なところで切れないように、かたまりごとに分ける)
const ROWS: { k: string; v: string[] }[] = [
  { k: "所在地", v: ["オフィス・", "バー・", "家電売場・", "倉庫・", "ホテル・", "美術館・", "ライブハウス・", "ボウリング場・", "車の店・", "宮殿"] },
  { k: "間取り", v: ["全10物件 ・ 各5部屋", "(壁は こわすと 次の部屋に", "つながっております)"] },
  { k: "設備", v: ["モニター・シャンデリア・", "高級車 ほか", "(すべて こわれます)"] },
  { k: "原状回復", v: ["不要"] },
  { k: "家賃", v: ["0円"] },
];

// 金の細い線(両はしが消えていく)
function GoldRule({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`block h-px ${className}`}
      style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }}
    />
  );
}

export default function HakaiCard() {
  return (
    <div className="relative w-full min-w-0">
      <article
        className="relative overflow-hidden rounded-sm"
        style={{
          background: `radial-gradient(120% 80% at 50% 0%, #26211a 0%, ${BG} 60%)`,
          color: IVORY,
          boxShadow: `0 0 0 1px ${GOLD}55, 0 24px 60px -20px rgba(0,0,0,0.8)`,
        }}
      >
        {/* うすい斜めの線の地模様(高級な紙の感じ) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: `repeating-linear-gradient(135deg, ${GOLD} 0 1px, transparent 1px 9px)` }}
        />
        {/* 内側の金のふち(2本線) */}
        <div aria-hidden className="pointer-events-none absolute inset-2.5 border sm:inset-3.5" style={{ borderColor: `${GOLD}66` }} />
        <div aria-hidden className="pointer-events-none absolute inset-[13px] border sm:inset-[17px]" style={{ borderColor: `${GOLD}26` }} />

        <div className="relative px-5 pb-11 pt-9 min-[380px]:px-7 sm:px-14 sm:pb-14 sm:pt-12">
          {/* 上: 新しく入荷しました */}
          <div className="flex items-center justify-center gap-3">
            <GoldRule className="w-10 flex-1 sm:max-w-[120px]" />
            <p className="whitespace-nowrap text-center" style={{ fontFamily: MINCHO }}>
              <span className="block text-[10px] tracking-[0.5em] sm:text-xs" style={{ color: GOLD, fontFamily: SERIF_EN }}>
                NEW ARRIVAL
              </span>
              <span className="mt-1 block text-[13px] font-bold tracking-[0.3em] sm:text-sm">新しく入荷しました</span>
            </p>
            <GoldRule className="w-10 flex-1 sm:max-w-[120px]" />
          </div>

          <div className="mt-8 flex flex-col items-center gap-9 sm:mt-10 sm:flex-row sm:items-start sm:gap-14">
            {/* スマホでは、題を写真より先に */}
            <div className="w-full text-center sm:hidden">
              <Heading />
            </div>

            {/* 左: 物件の写真(押すと そのまま遊べる) */}
            <div className="relative w-full max-w-[210px] shrink-0 sm:max-w-[250px]">
              {/* 写真の角の はんこ */}
              <span
                aria-hidden
                className="absolute -right-5 -top-6 z-20 min-[380px]:-right-11 flex h-[66px] w-[66px] rotate-[-14deg] items-center justify-center rounded-full border-2 text-center text-[13px] font-bold leading-[1.15] sm:h-[78px] sm:w-[78px] sm:text-[15px]"
                style={{
                  borderColor: RED,
                  color: "#fff",
                  background: RED,
                  fontFamily: MINCHO,
                  boxShadow: `0 0 0 3px ${BG}, 0 0 0 4px ${RED}88, 0 6px 14px rgba(0,0,0,0.5)`,
                }}
              >
                壊して
                <br />
                よし
              </span>

              <div className="relative">
              {/* 金のずらしたふち(写真だけを囲む) */}
              <span aria-hidden className="absolute -bottom-2.5 -right-2.5 left-2.5 top-2.5 border" style={{ borderColor: `${GOLD}99` }} />
              <a
                href={URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ぜんぶ壊せ! をいますぐ遊ぶ"
                className="group relative block aspect-[390/700] overflow-hidden"
                style={{ boxShadow: `0 0 0 1px ${GOLD}, 0 18px 34px -10px rgba(0,0,0,0.9)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/games/hakai/poster.jpg"
                  alt="宮殿の金の像が くずれ落ちて「パーフェクト!」と出ているゲームの画面"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none"
                />
                {/* 写真の下の名札 */}
                <span
                  className="absolute inset-x-0 bottom-0 flex items-center justify-between px-3 pb-2 pt-8 text-[10px] tracking-[0.25em]"
                  style={{ background: `linear-gradient(to top, ${BG}ee, transparent)`, color: GOLD_LIGHT, fontFamily: SERIF_EN }}
                >
                  <span>PALACE</span>
                  <span>VIEW ▸</span>
                </span>
              </a>
              </div>
              <p className="mt-5 text-center text-[11px] tracking-[0.14em] opacity-55" style={{ fontFamily: MINCHO }}>
                ※ 写真は解体中のものです
              </p>
            </div>

            {/* 右: 題・物件概要 */}
            <div className="w-full min-w-0 text-center sm:text-left">
              <div className="hidden sm:block">
                <Heading />
              </div>

              <dl className="mx-auto mt-1 max-w-md text-left text-[12px] leading-relaxed min-[380px]:text-[13px] sm:mx-0 sm:mt-8 sm:text-sm" style={{ fontFamily: MINCHO }}>
                <GoldRule />
                {ROWS.map((r) => (
                  <div key={r.k}>
                    <div className="flex gap-3 py-2.5 min-[380px]:gap-4">
                      <dt className="w-[4.6em] shrink-0 text-[12px] tracking-[0.15em] sm:text-[13px]" style={{ color: GOLD }}>
                        {r.k}
                      </dt>
                      <dd className="min-w-0 font-bold">
                        {r.v.map((part) => (
                          <span key={part} className="inline-block max-w-full">
                            {part}
                          </span>
                        ))}
                      </dd>
                    </div>
                    <span aria-hidden className="block h-px" style={{ background: `${GOLD}33` }} />
                  </div>
                ))}
              </dl>

              <p className="mx-auto mt-5 max-w-md text-[11px] leading-loose opacity-60 min-[380px]:text-[12px] sm:mx-0 sm:text-[13px]" style={{ fontFamily: MINCHO }}>
                <span className="inline-block">※ 内見中に こわしても、</span>
                <span className="inline-block">怒られません。</span>
                <br />
                <span className="inline-block">※ こわした物は、</span>
                <span className="inline-block">元には戻りません。</span>
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3 sm:justify-start">
                <a
                  href={URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 px-8 py-3.5 text-sm font-bold tracking-[0.2em] transition-transform hover:scale-[1.03] active:scale-[0.98] motion-reduce:transition-none sm:text-base"
                  style={{
                    background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD})`,
                    color: BG,
                    fontFamily: MINCHO,
                    boxShadow: `0 0 0 1px ${GOLD_LIGHT}, 0 8px 20px -8px ${GOLD}aa`,
                  }}
                >
                  内見する(遊ぶ)<span aria-hidden>→</span>
                </a>
                <a
                  href="/games"
                  className="inline-flex items-center gap-2 border px-6 py-3.5 text-sm tracking-[0.15em] transition-colors hover:bg-white/5 sm:text-base"
                  style={{ borderColor: `${GOLD}99`, color: GOLD_LIGHT, fontFamily: MINCHO }}
                >
                  ほかの物件(ゲーム)
                </a>
              </div>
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
      <p className="whitespace-nowrap text-[9px] tracking-[0.25em] min-[380px]:text-[10px] min-[380px]:tracking-[0.4em] sm:text-xs" style={{ color: GOLD, fontFamily: SERIF_EN }}>
        THE DEMOLITION RESIDENCE
      </p>
      <p className="mt-2 text-xs tracking-[0.5em] opacity-80 sm:text-sm" style={{ fontFamily: MINCHO }}>
        物件のご案内
      </p>
      <h3
        className="mt-3 whitespace-nowrap text-[40px] font-bold leading-tight tracking-[0.02em] min-[380px]:text-5xl sm:text-6xl"
        style={{
          fontFamily: MINCHO,
          color: "#fbf5e6",
          textShadow: `0 1px 0 ${GOLD}, 0 10px 30px rgba(0,0,0,0.6)`,
        }}
      >
        ぜんぶ壊せ!
      </h3>
      <GoldRule className="mx-auto mt-3 w-40 sm:mx-0" />
      <p className="mt-3 whitespace-nowrap text-[11px] tracking-[0.1em] opacity-85 min-[380px]:text-[12px] min-[380px]:tracking-[0.2em] sm:text-sm" style={{ fontFamily: MINCHO }}>
        全10物件・各5部屋 / 解体 ご自由に
      </p>
    </>
  );
}
