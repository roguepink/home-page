// カードとカードのあいだに つるす、小さなクリスマスの飾り(2026-12-13 ノブさん「重くならない程度に、少しクリスマスっぽく」)
// 絵のファイルは使わず、線で描くだけ(軽い)。ゆれる動きは MotionCalm が「見えたときに少しだけ」にしてくれる
import { script } from "./fonts";

type Kind = "bauble" | "bells" | "candy" | "star" | "stocking" | "snowman";

const GOLD = "#ffd36b";
const RED = "#e3283a";
const GREEN = "#1f9d55";

function Leaf({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 9) ${flip ? "scale(-1 1)" : ""}`}>
      <path d="M0 0 C6 -6 14 -6 20 -2 C16 0 14 4 18 7 C12 8 6 6 0 0 Z" fill={GREEN} />
      <circle cx="-1" cy="2" r="2.6" fill={RED} />
    </g>
  );
}

function Ornament({ kind }: { kind: Kind }) {
  switch (kind) {
    case "bauble":
      return (
        <g>
          <rect x="-4" y="0" width="8" height="5" rx="1" fill={GOLD} />
          <circle cx="0" cy="17" r="13" fill={RED} />
          <path d="M-13 17 Q0 23 13 17" stroke={GOLD} strokeWidth="2" fill="none" />
          <circle cx="-5" cy="11" r="3.2" fill="#ffffff" opacity="0.55" />
        </g>
      );
    case "bells":
      return (
        <g>
          <path d="M-3 0 Q0 4 3 0" stroke={RED} strokeWidth="3" fill="none" />
          <g transform="rotate(-14)">
            <path d="M-11 6 C-11 -2 -1 -2 -1 6 L0 18 H-12 Z" fill={GOLD} />
            <circle cx="-6" cy="20" r="2.4" fill="#c99a2e" />
          </g>
          <g transform="rotate(14)">
            <path d="M1 6 C1 -2 11 -2 11 6 L12 18 H0 Z" fill={GOLD} />
            <circle cx="6" cy="20" r="2.4" fill="#c99a2e" />
          </g>
          <path d="M-7 2 C-12 -4 -2 -6 0 0 C2 -6 12 -4 7 2" fill={RED} />
        </g>
      );
    case "candy":
      return (
        <g>
          <path d="M5 34 V10 A6 6 0 0 0 -7 10" stroke="#ffffff" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M5 34 V10 A6 6 0 0 0 -7 10" stroke={RED} strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray="4 4" />
        </g>
      );
    case "star":
      return (
        <path
          d="M0 2 L4.7 12.5 L16 13.6 L7.4 21 L10 32 L0 26.2 L-10 32 L-7.4 21 L-16 13.6 L-4.7 12.5 Z"
          fill={GOLD}
          stroke="#fff3c4"
          strokeWidth="1.2"
        />
      );
    case "stocking":
      return (
        <g>
          <path d="M-7 4 H7 V20 C7 24 10 26 14 27 C18 28 18 36 12 36 H-2 C-8 36 -7 30 -7 26 Z" fill={RED} />
          <rect x="-9" y="0" width="18" height="7" rx="3" fill="#ffffff" />
          <path d="M8 31 C10 30 14 30 15 33" stroke="#ffffff" strokeWidth="2.5" fill="none" />
        </g>
      );
    case "snowman":
      return (
        <g>
          <circle cx="0" cy="26" r="10" fill="#fbfdff" />
          <circle cx="0" cy="11" r="7.5" fill="#fbfdff" />
          <rect x="-7" y="1" width="14" height="3" fill="#222" />
          <rect x="-4.5" y="-6" width="9" height="8" fill="#222" />
          <circle cx="-2.5" cy="10" r="1.2" fill="#222" />
          <circle cx="2.5" cy="10" r="1.2" fill="#222" />
          <path d="M0 12 L6 13.5 L0 14.2 Z" fill="#ff8a2a" />
          <path d="M-7 17 Q0 21 7 17" stroke={RED} strokeWidth="3" fill="none" />
        </g>
      );
  }
}

const SIDE: Kind[] = ["bauble", "star", "bells", "bauble", "candy", "star"];
const BULBS = ["#ff5a6a", "#ffd36b", "#5ad18a", "#6ab8ff", "#ff8fc8"];

// たるんだ緑の飾りひも(ガーランド)の上の点。0〜1 の位置で
function swagY(t: number) {
  return 10 + Math.sin(Math.PI * t) * 26;
}

function Hang({ x, drop, kind, delay, scale = 1 }: { x: number; drop: number; kind: Kind; delay: number; scale?: number }) {
  const y = swagY(x / 360);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="xd-swing" style={{ animationDelay: `${delay}s` }}>
        <path d={`M0 0 V${drop}`} stroke={GOLD} strokeWidth="1.1" />
        <g transform={`translate(0 ${drop}) scale(${scale})`}>
          <Ornament kind={kind} />
        </g>
      </g>
    </g>
  );
}

export default function XmasDivider({ kind, words }: { kind: Kind; words?: string }) {
  const i = (["bauble", "bells", "candy", "star", "stocking", "snowman"] as Kind[]).indexOf(kind);
  const left = SIDE[(i + 1) % SIDE.length];
  const right = SIDE[(i + 3) % SIDE.length];
  // ひもの線(左はしから右はしへ たるむ)
  const pts = Array.from({ length: 25 }, (_, k) => {
    const t = k / 24;
    return `${(t * 360).toFixed(1)},${swagY(t).toFixed(1)}`;
  });
  return (
    <div aria-hidden className="pointer-events-none -mx-6 mb-3 flex flex-col items-center sm:mx-auto sm:mb-5 sm:max-w-xl">
      <svg viewBox="0 -4 360 112" className="w-full overflow-visible">
        {/* 緑の飾りひも: 太い緑 + 明るい緑の葉っぽい点線 */}
        <polyline points={pts.join(" ")} fill="none" stroke="#14532d" strokeWidth="9" strokeLinecap="round" />
        <polyline points={pts.join(" ")} fill="none" stroke={GREEN} strokeWidth="6" strokeLinecap="round" strokeDasharray="2 5" />
        {/* ひもの上の小さな電球(光らせない・色だけ) */}
        {Array.from({ length: 11 }, (_, k) => {
          const t = (k + 0.5) / 11;
          return <circle key={k} cx={t * 360} cy={swagY(t) + 4} r="2.6" fill={BULBS[k % BULBS.length]} />;
        })}
        {/* 両はしの ひいらぎ */}
        <Leaf x={14} />
        <Leaf x={346} flip />
        <Hang x={95} drop={14} kind={left} delay={0.4} scale={0.8} />
        <Hang x={180} drop={20} kind={kind} delay={0} />
        <Hang x={265} drop={14} kind={right} delay={0.8} scale={0.8} />
      </svg>
      {words && (
        <p className={`${script.className} -mt-2 text-2xl text-[color:var(--pink-light)] sm:text-3xl`}>{words}</p>
      )}
    </div>
  );
}
