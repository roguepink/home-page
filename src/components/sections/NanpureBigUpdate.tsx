// 2026-12-10 ノブさん: ナンプレを ホームページの一番上(クリスマスの「ベルがなったら」の上)に。
//   「ついに あの大人気のナンプレのアプリが 大型アップデートしました」「ものすごいものが 生まれました」という感じで、
//   ものすごく キラキラさせる。
// 絵は public/nanpure-update/(本物のアプリの絵の写し)。遊ぶのは ホームページの写し /games/nanpure/。
// 色は style で書いてある(1 枚で完結させるため)。動きは prefers-reduced-motion のときは止まる。

const URL = "/games/nanpure/index.html"; // 末尾が / だと / が消されて、中の絵や部品が読めなくなる(ゲーム一覧と同じ書き方)
const GOLD = "#ffd76a";
const PINK = "#ff5fa2";

const NEWS: { icon: string; title: string; text: string[] }[] = [
  { icon: "🌏", title: "世界遺産めぐり", text: ["日本一周のあとは", "世界へ。", "253か所の", "絵はがき"] },
  { icon: "🌸", title: "花うらない", text: ["366日、", "毎日ちがう花と", "花言葉"] },
  { icon: "🎄", title: "記念カード", text: ["クリスマスの", "くるくる回る", "3Dのカード"] },
  { icon: "🏡", title: "なかまの庭", text: ["1面ごとに", "花や家が", "ふえていく"] },
  { icon: "🎬", title: "MV つき", text: ["日本一周で", "テーマソングの", "MVを プレゼント"] },
  { icon: "🧩", title: "300面", text: ["むずかしく", "しすぎない、", "ちょうどいい", "300面"] },
];

// キラキラの星(場所・大きさ・はじまる時間)
const STARS: [number, number, number, number][] = [
  [6, 8, 14, 0], [18, 22, 9, 0.6], [30, 5, 11, 1.2], [47, 14, 16, 0.3], [63, 6, 10, 1.6], [78, 18, 13, 0.9],
  [92, 9, 15, 0.2], [88, 38, 9, 1.4], [8, 44, 10, 1.9], [95, 62, 12, 0.5], [4, 72, 14, 1.1], [90, 86, 10, 1.7],
  [14, 92, 12, 0.4], [52, 95, 9, 1.3], [70, 90, 13, 0.8], [36, 88, 10, 2.1],
];

function Star({ x, y, s, d }: { x: number; y: number; s: number; d: number }) {
  return (
    <span
      aria-hidden
      className="nbu-star pointer-events-none absolute"
      style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }}
    />
  );
}

export default function NanpureBigUpdate() {
  return (
    <div className="relative">
      <style>{`
        .nbu-star { background: radial-gradient(circle, #fff 0 18%, ${GOLD} 30%, transparent 62%);
          clip-path: polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%);
          animation: nbu-twinkle 2.4s ease-in-out infinite; }
        @keyframes nbu-twinkle { 0%,100% { transform: scale(.3) rotate(0deg); opacity: .2 } 50% { transform: scale(1.25) rotate(45deg); opacity: 1 } }
        .nbu-rays { background: repeating-conic-gradient(from 0deg, rgba(255,215,106,.22) 0 8deg, transparent 8deg 20deg);
          animation: nbu-spin 40s linear infinite; }
        @keyframes nbu-spin { to { transform: rotate(360deg) } }
        .nbu-shine { background: linear-gradient(100deg, transparent 30%, rgba(255,255,255,.75) 50%, transparent 70%);
          background-size: 250% 100%; animation: nbu-sweep 3.2s ease-in-out infinite; }
        @keyframes nbu-sweep { 0% { background-position: 150% 0 } 60%,100% { background-position: -100% 0 } }
        .nbu-title { background: linear-gradient(90deg, #fff6c9, ${GOLD}, #fff, ${PINK}, ${GOLD}, #fff6c9);
          background-size: 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: nbu-flow 5s linear infinite; }
        @keyframes nbu-flow { to { background-position: 300% 0 } }
        .nbu-float { animation: nbu-float 4s ease-in-out infinite; }
        @keyframes nbu-float { 0%,100% { transform: translateY(0) rotate(-4deg) } 50% { transform: translateY(-8px) rotate(3deg) } }
        .nbu-btn { animation: nbu-pulse 1.8s ease-in-out infinite; }
        @keyframes nbu-pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(255,215,106,.7), 0 8px 24px -8px #000 } 50% { box-shadow: 0 0 0 12px rgba(255,215,106,0), 0 8px 24px -8px #000 } }
        @media (prefers-reduced-motion: reduce) { .nbu-star, .nbu-rays, .nbu-shine, .nbu-title, .nbu-float, .nbu-btn { animation: none } }
      `}</style>

      {/* うしろの光 */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[32px]"
        style={{ background: `radial-gradient(circle at 50% 30%, ${GOLD}88, ${PINK}55 45%, transparent 75%)` }}
      />

      <article
        className="relative overflow-hidden rounded-3xl text-center"
        style={{
          background: "radial-gradient(circle at 50% 18%, #4a2a7a 0%, #24124a 45%, #120827 100%)",
          color: "#fff",
          boxShadow: `0 0 0 2px ${GOLD}, 0 0 0 6px ${PINK}55, 0 30px 80px -24px rgba(0,0,0,.9)`,
        }}
      >
        {/* 回る光のすじ */}
        <span aria-hidden className="nbu-rays pointer-events-none absolute left-1/2 top-[22%] h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2" />
        {STARS.map(([x, y, s, d], i) => (
          <Star key={i} x={x} y={y} s={s} d={d} />
        ))}

        <div className="relative px-3 pb-8 pt-7 min-[380px]:px-5 sm:px-10 sm:pb-10 sm:pt-9">
          {/* 上の札 */}
          <p
            className="relative mx-auto inline-flex items-center gap-2 overflow-hidden rounded-full px-4 py-1.5 text-xs font-black tracking-[0.2em] sm:text-sm"
            style={{ background: `linear-gradient(90deg, ${PINK}, #ff9a3c, ${GOLD})`, color: "#2a0f3d" }}
          >
            <span aria-hidden className="nbu-shine absolute inset-0" />
            <span className="relative">✨ 大型アップデート ✨</span>
          </p>

          <p className="mt-5 text-base font-bold sm:text-lg" style={{ color: "#f3e6ff" }}>
            ついに……
            <br />
            <span className="inline-block whitespace-nowrap">あの 大人気の</span>{" "}
            <span className="inline-block whitespace-nowrap">ナンプレのアプリが</span>
          </p>

          <h3 className="mt-2 text-[2.15rem] font-black leading-[1.15] tracking-tight min-[380px]:text-[2.9rem] sm:text-6xl">
            <span className="nbu-title inline-block" style={{ filter: `drop-shadow(0 3px 0 #5a1d6e) drop-shadow(0 0 18px ${GOLD}99)` }}>
              <span className="block whitespace-nowrap">大型</span>
              <span className="block whitespace-nowrap">アップデート!!</span>
            </span>
          </h3>

          <p className="mt-3 text-lg font-black sm:text-2xl" style={{ color: GOLD, textShadow: `0 0 14px ${GOLD}aa, 0 2px 0 #3b1450` }}>
            <span className="inline-block whitespace-nowrap">ものすごいものが</span>{" "}
            <span className="inline-block whitespace-nowrap">生まれました。</span>
          </p>

          {/* 絵: まん中に 記念カード、まわりに 世界遺産と花の絵はがき */}
          <div className="relative mx-auto mt-7 h-[300px] w-full max-w-[420px] sm:h-[360px]">
            <img src="/nanpure-update/sekai1.webp" alt="" className="absolute left-0 top-6 w-[42%] -rotate-[10deg] rounded-lg border-4 border-white shadow-xl" />
            <img src="/nanpure-update/sekai2.webp" alt="" className="absolute right-0 top-2 w-[42%] rotate-[9deg] rounded-lg border-4 border-white shadow-xl" />
            <img src="/nanpure-update/hana.jpg" alt="" className="absolute bottom-0 left-[4%] w-[30%] rotate-[6deg] rounded-lg border-4 border-white shadow-xl" />
            <img src="/nanpure-update/sekai3.webp" alt="" className="absolute bottom-3 right-[2%] w-[38%] -rotate-[7deg] rounded-lg border-4 border-white shadow-xl" />
            <div className="nbu-float absolute left-1/2 top-1/2 w-[42%] -translate-x-1/2 -translate-y-1/2">
              <div className="relative overflow-hidden rounded-xl" style={{ boxShadow: `0 0 0 3px ${GOLD}, 0 0 34px 8px ${GOLD}88, 0 18px 30px -10px #000` }}>
                <img src="/nanpure-update/card-back.webp" alt="クリスマスの記念カード(うら)" className="block w-full" />
                <span
                  className="absolute bottom-[7%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-black min-[380px]:text-xs"
                  style={{ background: "rgba(18,8,39,.78)", color: GOLD, boxShadow: `0 0 0 1px ${GOLD}` }}
                >
                  遊ぶと もらえる
                </span>
                <span aria-hidden className="nbu-shine absolute inset-0" />
              </div>
            </div>
          </div>

          {/* 新しくなったところ */}
          <ul className="mx-auto mt-8 grid max-w-xl grid-cols-2 gap-2 text-left min-[380px]:gap-2.5 sm:gap-3">
            {NEWS.map((n) => (
              <li
                key={n.title}
                className="rounded-xl px-2 py-2.5 min-[380px]:px-3"
                style={{ background: "rgba(255,255,255,.08)", boxShadow: `inset 0 0 0 1px ${GOLD}55` }}
              >
                <p className="whitespace-nowrap text-[13px] font-black leading-snug min-[380px]:text-[15px] sm:text-base" style={{ color: GOLD }}>
                  <span aria-hidden className="mr-1">{n.icon}</span>
                  {n.title}
                </p>
                <p className="mt-0.5 text-[13px] leading-snug sm:text-sm" style={{ color: "#eadcff" }}>
                  {n.text.map((t) => (
                    <span key={t} className="inline-block whitespace-nowrap">{t}</span>
                  ))}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-sm font-bold sm:text-base" style={{ color: "#f3e6ff" }}>
            <span className="inline-block whitespace-nowrap">広告なし・無料・登録なし。</span>
            <span className="inline-block whitespace-nowrap">スマホですぐ遊べます。</span>
          </p>

          <a
            href={URL}
            className="nbu-btn mt-4 inline-flex items-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-base font-black min-[380px]:px-8 min-[380px]:text-lg sm:text-xl"
            style={{ background: `linear-gradient(90deg, ${GOLD}, #ffb347, ${PINK})`, color: "#2a0f3d" }}
          >
            🧩 やさしいナンプレで 遊ぶ
          </a>
        </div>
      </article>
    </div>
  );
}
