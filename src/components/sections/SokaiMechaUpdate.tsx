// 2026-12-02 ノブさん: ゾンビ無双のカードを オブラ・エテルナの下へ。「またまたアップデートしました」の形で、
//   召喚ロボが「正しいのか 間違っているのか、それとも…」と よく分からない感じに。ロボの絵を大きく、召喚のボタンの紹介、
//   町並みがきれいになったことなど アップデートの中身も。前の黒と赤のカード(NewGameSpotlight の UpdateCard)と
//   ぱっと見で 見分けがつくように、色も形も 変える。
//   → 青(正義)と赤(災厄)が 斜めに 分かれたカード。絵も 左が青・右が赤に光るロボ(同じ瞬間を 2 色で撮って 合わせた)。
// 色は style で書いてある(1 枚で完結させるため。UpdateCard と同じ考え方)。
// ゲーム本体は向こうのアドレスをそのまま開く。

const URL = "https://roguepink.github.io/sokai/";
const CYAN = "#5fe8ff";
const RED = "#ff4a36";
const GRID =
  "linear-gradient(rgba(95,232,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(95,232,255,0.07) 1px, transparent 1px)";

const LINES: string[][] = [
  ["ピンチに呼べる、", "高さ170mの 巨大ロボ", "「機神 ソラガネ」が 参戦。"],
  ["ゾンビの大群も、", "超巨大ボスも、", "まとめて なぎはらう。"],
  ["……ついでに、", "町も。"],
];

const UPDATES: { icon: string; text: string[] }[] = [
  { icon: "🤖", text: ["召喚コマンド", "「機神 ソラガネ」", "(高さ170m・30秒間)"] },
  { icon: "🏚️", text: ["ビルが 崩れ落ちる。", "町ごと こわせる"] },
  { icon: "🎯", text: ["超巨大ボスにも", "自分から 向かっていく"] },
  { icon: "🌆", text: ["町並みが きれいに", "(汚れ・影・水たまり・", "室外機 など)"] },
  { icon: "🎵", text: ["町ごとに 曲が変わる", "新しい音楽"] },
  { icon: "🪶", text: ["軽くなって、", "スマホでも なめらかに"] },
];

const STEPS: string[][] = [
  ["ゾンビを 倒すと", "ゲージが たまる"],
  ["ボタンが", "「召喚OK!」に", "光ったら 押す"],
  ["30秒間、", "ロボが 大暴れ"],
];

const POINTS = ["最初から最強・死なない", "武器 31種類", "巨大ロボを 召喚"];

/** 召喚のボタン(ゲームの中と 同じ 金色の丸) */
function SummonButton() {
  return (
    <span
      aria-hidden
      className="relative flex h-[76px] w-[76px] shrink-0 flex-col items-center justify-center rounded-full motion-safe:animate-pulse"
      style={{
        background: "radial-gradient(circle at 50% 38%, #ffd56a, #e9a20f 70%)",
        boxShadow: "0 0 0 3px #ffe9a6, 0 0 0 6px rgba(255,200,60,0.35), 0 0 26px 6px rgba(255,190,40,0.55)",
      }}
    >
      <span className="text-xl leading-none" style={{ filter: "drop-shadow(0 1px 0 #7a4a00)" }}>
        ⚡
      </span>
      <span
        className="mt-0.5 whitespace-nowrap text-[13px] font-black leading-none"
        style={{ color: "#fff", textShadow: "0 1px 0 #5a3200, 0 0 4px #5a3200, 1px 1px 0 #5a3200, -1px -1px 0 #5a3200" }}
      >
        召喚OK!
      </span>
    </span>
  );
}

function Heading() {
  return (
    <>
      <p className="text-sm font-bold tracking-[0.2em] sm:text-base" style={{ color: CYAN }}>
        最強の主人公 ＋ 巨大ロボ
      </p>
      <h3
        className="mt-1 whitespace-nowrap text-[2.1rem] font-black leading-tight tracking-tight min-[380px]:text-[2.6rem] sm:text-5xl"
        style={{ color: "#fff", textShadow: `-2px 2px 0 ${CYAN}55, 2px 3px 0 ${RED}88, 0 6px 22px rgba(0,0,0,0.6)` }}
      >
        爽快ゾンビ無双
      </h3>
      <p className="mt-2 whitespace-nowrap text-[1.6rem] font-black tracking-tight min-[380px]:text-3xl sm:text-[2rem]">
        <span style={{ color: CYAN, textShadow: `0 0 16px ${CYAN}99, 0 2px 0 #000` }}>正義か?</span>
        <span className="mx-1.5 text-xl sm:text-2xl" style={{ color: "#ddd" }}>
          ／
        </span>
        <span style={{ color: RED, textShadow: `0 0 16px ${RED}99, 0 2px 0 #000` }}>災厄か?</span>
      </p>
    </>
  );
}

export default function SokaiMechaUpdate() {
  return (
    <div className="relative">
      {/* うしろの光: 左は青・右は赤 */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-3 -z-10 rounded-[28px] blur-2xl"
        style={{ background: `linear-gradient(115deg, ${CYAN}44 0%, ${CYAN}22 45%, ${RED}33 55%, ${RED}55 100%)` }}
      />

      <article
        className="relative overflow-hidden rounded-2xl"
        style={{
          background: "linear-gradient(115deg, #04121f 0%, #071a2b 47%, #1c060b 53%, #120408 100%)",
          color: "#fff",
          boxShadow: `0 0 0 1px ${CYAN}aa, 0 24px 70px -24px rgba(0,0,0,0.9)`,
        }}
      >
        {/* 方眼(機械の設計図ふう) */}
        <span aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRID, backgroundSize: "22px 22px" }} />

        {/* 上の帯: またまたアップデート(青と赤に 分かれた帯) */}
        <div className="relative flex items-stretch text-xs font-black sm:text-sm">
          <div className="flex-1 py-2.5 pl-3 text-right" style={{ background: `linear-gradient(90deg, #0b3b55, ${CYAN})` }} />
          <div
            className="flex items-center gap-2 whitespace-nowrap px-3 py-1.5 tracking-[0.12em] sm:tracking-[0.18em]"
            style={{ background: "#05070c", boxShadow: `inset 0 0 0 2px ${CYAN}, 4px 0 0 ${RED}` }}
          >
            <span
              className="rounded-full px-2 py-0.5 text-[10px] tracking-[0.2em] sm:text-xs"
              style={{ background: `linear-gradient(90deg, ${CYAN}, ${RED})`, color: "#05070c" }}
            >
              UPDATE
            </span>
            <span>またまた アップデート!!</span>
          </div>
          <div className="flex-1" style={{ background: `linear-gradient(90deg, ${RED}, #4a0a0a)` }} />
        </div>

        <div className="relative flex flex-col items-center gap-8 px-7 py-10 sm:flex-row sm:items-start sm:gap-12 sm:px-14 sm:py-14">
          {/* スマホでは、題を絵より先に見せる */}
          <div className="text-center sm:hidden">
            <Heading />
          </div>

          {/* 左: ロボの大きな絵(押すとそのまま遊べる) */}
          <div className="relative w-full max-w-[260px] shrink-0 sm:max-w-[250px]">
            <span
              aria-hidden
              className="absolute -left-4 -top-4 z-10 flex -rotate-12 items-center rounded-md px-2.5 py-1 text-[11px] font-black tracking-wider"
              style={{ background: CYAN, color: "#04121f", boxShadow: "0 6px 14px -4px rgba(0,0,0,0.7)" }}
            >
              味方…?
            </span>
            <span
              aria-hidden
              className="absolute -bottom-3 -right-4 z-10 flex rotate-6 items-center rounded-md px-2.5 py-1 text-[11px] font-black tracking-wider motion-safe:animate-pulse"
              style={{ background: RED, color: "#fff", boxShadow: "0 6px 14px -4px rgba(0,0,0,0.7)" }}
            >
              ⚠ 暴走注意
            </span>
            <a
              href={URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="爽快ゾンビ無双 を遊ぶ"
              className="group relative block aspect-[390/844] overflow-hidden rounded-xl"
              style={{
                background: "#05070c",
                boxShadow: `0 0 0 3px ${CYAN}, 0 0 0 3px ${RED} inset, 0 18px 46px -14px rgba(0,0,0,0.9)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/games/sokai/mecha.jpg"
                alt="夕焼けの町に立つ 高さ170mの巨大ロボ「機神 ソラガネ」。体の左半分は青く、右半分は赤く光っている"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent px-3 pb-8 pt-3 text-center">
                <span className="block text-[10px] font-bold tracking-[0.3em]" style={{ color: CYAN }}>
                  NEW 召喚
                </span>
                <span className="block whitespace-nowrap text-xl font-black tracking-wider" style={{ textShadow: "0 2px 6px #000" }}>
                  機神 ソラガネ
                </span>
                <span className="block text-[11px] font-bold" style={{ color: "#ddd" }}>
                  高さ 170m
                </span>
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-10 text-center text-xs font-black tracking-[0.15em] text-white">
                タップで すぐ遊べる
              </span>
            </a>
          </div>

          {/* 右: 題・ひとこと・召喚のしかた・アップデートの中身 */}
          <div className="w-full min-w-0 text-center sm:text-left">
            <div className="hidden sm:block">
              <Heading />
            </div>

            <p className="mx-auto mt-0 max-w-md text-sm leading-loose sm:mx-0 sm:mt-6 sm:text-base" style={{ color: "#e8eef4" }}>
              {LINES.map((line, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {line.map((part) => (
                    <span key={part} className="inline-block">
                      {part}
                    </span>
                  ))}
                </span>
              ))}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm font-bold leading-relaxed sm:mx-0 sm:text-base">
              <span className="inline-block" style={{ color: CYAN }}>
                守ってくれているのか、
              </span>
              <span className="inline-block" style={{ color: RED }}>
                こわしに来たのか。
              </span>
              <br />
              <span className="inline-block" style={{ color: "#c9d2da" }}>
                それは、まだ
              </span>
              <span className="inline-block" style={{ color: "#c9d2da" }}>
                誰にも わからない。
              </span>
            </p>

            {/* 町の被害額(じょうだん) */}
            <div
              className="mx-auto mt-5 flex max-w-md items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-black sm:mx-0 sm:justify-start sm:text-sm"
              style={{ background: "rgba(255,74,54,0.12)", boxShadow: `inset 0 0 0 1px ${RED}88`, color: "#ffc2b8" }}
            >
              <span aria-hidden>⚠</span>
              <span className="inline-block">町の被害額:</span>
              <span className="inline-block motion-safe:animate-pulse" style={{ color: "#fff" }}>
                ただいま 計算中…
              </span>
            </div>

            {/* 召喚のしかた */}
            <div
              className="mx-auto mt-6 max-w-md rounded-xl px-4 py-4 text-left sm:mx-0"
              style={{ background: "rgba(95,232,255,0.06)", boxShadow: `inset 0 0 0 1px ${CYAN}66` }}
            >
              <p className="text-[11px] font-black tracking-[0.3em]" style={{ color: CYAN }}>
                召喚のしかた
              </p>
              <div className="mt-3 flex items-center gap-4">
                <SummonButton />
                <ol className="space-y-1.5 text-sm leading-snug">
                  {STEPS.map((s, i) => (
                    <li key={i} className="flex gap-1.5">
                      <span
                        aria-hidden
                        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-black"
                        style={{ background: CYAN, color: "#04121f" }}
                      >
                        {i + 1}
                      </span>
                      <span>
                        {s.map((part) => (
                          <span key={part} className="inline-block">
                            {part}
                          </span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed" style={{ color: "#9fb4c2" }}>
                <span className="inline-block">ボタンは 画面の右上。</span>
                <span className="inline-block">パソコンは X キーでも 呼べます。</span>
              </p>
            </div>

            {/* アップデートの中身 */}
            <div
              className="mx-auto mt-4 max-w-md rounded-xl px-4 py-4 text-left sm:mx-0"
              style={{ background: "rgba(255,255,255,0.04)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18)" }}
            >
              <p className="text-[11px] font-black tracking-[0.3em]" style={{ color: "#ffd9d2" }}>
                UPDATE 内容
              </p>
              <ul className="mt-3 space-y-2">
                {UPDATES.map((item) => (
                  <li key={item.text.join("")} className="flex gap-2 text-sm leading-relaxed">
                    <span aria-hidden className="shrink-0">
                      {item.icon}
                    </span>
                    <span>
                      {item.text.map((part) => (
                        <span key={part} className="inline-block">
                          {part}
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <ul className="mt-6 flex flex-wrap justify-center gap-2 sm:justify-start">
              {POINTS.map((point, i) => (
                <li
                  key={point}
                  className="rounded-full border px-3 py-1 text-xs font-bold"
                  style={
                    i === 2
                      ? { borderColor: `${RED}aa`, color: "#ffb8ac", background: `${RED}18` }
                      : { borderColor: `${CYAN}88`, color: "#bdf4ff", background: `${CYAN}12` }
                  }
                >
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap justify-center gap-3 sm:justify-start">
              <a
                href={URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-black transition-transform hover:scale-[1.04] focus-visible:scale-[1.04] active:scale-[0.98] motion-reduce:transition-none sm:text-base"
                style={{
                  background: `linear-gradient(100deg, ${CYAN} 0%, #b9f6ff 48%, #ffb2a6 52%, ${RED} 100%)`,
                  color: "#05070c",
                  boxShadow: "0 10px 26px -8px rgba(0,0,0,0.9)",
                }}
              >
                ロボを 呼んでみる →
              </a>
              <a
                href="/games"
                className="inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-bold transition-colors hover:bg-white/10 sm:text-base"
                style={{ borderColor: "rgba(255,255,255,0.35)", color: "#fff" }}
              >
                ほかのゲームも見る
              </a>
            </div>

            <p className="mt-5 text-[11px] tracking-[0.15em]" style={{ color: "#8fa3b1" }}>
              <span className="inline-block">無料・広告なし・登録なし&nbsp;</span>
              <span className="inline-block">／ スマホは横向きがおすすめ</span>
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
