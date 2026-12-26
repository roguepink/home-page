"use client";

// 2026-12-26 ノブさん:「30円の先生の中で 説明文を入れて『オープンセットに入れます』みたいな形で」
//   「どうやってアニメを作っているかを公開していきたい。適当に画像を作っているわけではなくて、
//    ちゃんとセットから作って、物語も1から考えて、なるべく先のことまで考えながら作っています、という説明もしていきたい」
// 町(オープンセット)は別のリポジトリ roguepink/hikarizaka(github.io)。町を直せば、ここはそのままで新しくなる。
// 見くらべの絵: public/anime-30en/openset/ima_set.jpg(町のセット)・ima_e.jpg(第3話の絵)。同じ大きさ・同じ場所を写したもの。
import { useState, useSyncExternalStore } from "react";

// 2026-12-26 ノブさん「年末年始版は1月10日まで」→ 1月11日0時(日本)から、町もこの入口も自分で「冬の町」に替わる(町のほうは index.html の HZ_OWARI)
const OWARI = Date.UTC(2027, 0, 10, 15);
const nashi = () => () => {};

export const OPENSET_URL = "https://roguepink.github.io/hikarizaka/";

const TEJUN = [
  ["物語", "1話だけで終わらせず、先の話まで考えて台本に"],
  ["町", "学校も商店街も、家の中まで3Dで建てる"],
  ["カメラ", "町の中に立って、写す場所と光を決める"],
  ["絵", "写したセットを見本に、AI といっしょに描く"],
  ["声と音", "絵を動かして、声と音楽を重ねる"],
];

export default function OpensetEntry({ fontClass }: { fontClass: string }) {
  const [x, setX] = useState(50);
  const owatta = useSyncExternalStore(nashi, () => Date.now() >= OWARI, () => false);
  return (
    <section
      id="openset"
      aria-label="30円の先生 オープンセット"
      className="mb-8 scroll-mt-24 overflow-hidden rounded-[22px] bg-[#171334] text-white shadow-[0_18px_40px_-20px_rgba(23,19,52,0.9)]"
    >
      <a href={OPENSET_URL} className="block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={owatta ? "/anime-30en/openset/machi_fuyu.jpg" : "/anime-30en/openset/machi.jpg"}
          alt={owatta ? "夕焼けの ひかり坂商店街の入口" : "夕焼けの ひかり坂商店街の入口。歳末大売り出しの幕と提灯が下がっている"}
          width={900}
          height={603}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
        />
      </a>
      <div className="px-5 pb-7 pt-5 sm:px-8">
        {!owatta && (
          <p className="text-center">
            <span className="inline-block rounded-full bg-[#b5382a] px-3 py-1 text-xs font-black">🎍 年末年始とくべつ版<span className="inline-block pl-1.5">1月10日まで</span></span>
          </p>
        )}
        <h4 className={`${fontClass} mt-3 text-center text-[clamp(21px,6.2vw,32px)] leading-snug text-[#ffe9ae]`}>
          <span className="inline-block">オープンセットに</span>
          <span className="inline-block">入れます</span>
        </h4>
        <p className="mx-auto mt-3 max-w-[30em] text-[15px] leading-[1.9]">
          アニメの舞台「ひかり坂」の町を、スマホで歩けます。商店街も、学校も、嵐くんの家の中も。{!owatta && "いまは提灯と門松の年末年始版で、神社では初詣もできます。"}
        </p>
        <p className="mt-5 text-center">
          <a
            href={OPENSET_URL}
            className={`${fontClass} inline-flex min-h-[54px] items-center rounded-full bg-gradient-to-b from-[#ffdf86] to-[#f3b93f] px-7 text-[17px] text-[#2a1c00] shadow-[0_0_0_3px_rgba(255,255,255,0.9)]`}
          >
            町に入って歩く
          </a>
        </p>

        <div className="mt-8 border-t border-white/20 pt-6">
          <h5 className={`${fontClass} text-center text-[clamp(18px,5.2vw,25px)] leading-snug text-[#ffe9ae]`}>
            <span className="inline-block">アニメは、</span>
            <span className="inline-block">この町から作っています</span>
          </h5>
          <p className="mx-auto mt-3 max-w-[30em] text-[15px] leading-[1.9]">
            先に町を建てて、カメラを置いて、それを見本に絵を描いています。線を左右に動かすと、セットとできた絵を見くらべられます。
          </p>
          <div className="relative mx-auto mt-4 w-full max-w-[300px] overflow-hidden rounded-2xl" style={{ aspectRatio: "600 / 1018" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/anime-30en/openset/ima_set.jpg" alt="町のセット。嵐くんの家の、夜の居間" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/anime-30en/openset/ima_e.jpg"
              alt="同じ場所の、できあがったアニメの絵。お父さんと嵐くんが机をはさんで座っている"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ clipPath: `inset(0 0 0 ${x}%)`, WebkitClipPath: `inset(0 0 0 ${x}%)` }}
            />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white" style={{ left: `${x}%` }}>
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-2 text-xs text-[#171334]">◀ ▶</span>
            </div>
            <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/75 px-2.5 py-1 text-xs font-bold">セット</span>
            <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/75 px-2.5 py-1 text-xs font-bold">できた絵</span>
            <input
              type="range"
              min={0}
              max={100}
              value={x}
              onChange={(e) => setX(Number(e.target.value))}
              aria-label="セットと、できた絵を見くらべる線"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              style={{ touchAction: "pan-y" }}
            />
          </div>
          <ol className="mx-auto mt-6 grid max-w-[30em] gap-2.5">
            {TEJUN.map(([na, bun], i) => (
              <li key={na} className="grid grid-cols-[30px_1fr] gap-3 rounded-xl bg-white/10 px-3 py-2.5 text-[14px] leading-relaxed">
                <span aria-hidden className="grid h-[30px] w-[30px] place-items-center rounded-full bg-[#ffd873] font-black text-[#2a1c00]">{i + 1}</span>
                <span>
                  <b className="block text-[15px] text-[#ffe9ae]">{na}</b>
                  {bun}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-center">
            <a href={`${OPENSET_URL}?tsukurikata`} className="inline-flex min-h-[48px] items-center rounded-full border-2 border-[#ffd873] px-6 text-[15px] font-bold text-[#ffe9ae]">
              ほかの場面も見くらべる
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
