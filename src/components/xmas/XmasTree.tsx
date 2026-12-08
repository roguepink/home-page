// クリスマスツリーの絵(線で描くので、どの大きさでもくっきり)。
// lit = 電球がついているか。id は 1ページに何本か置くときに色の名前がぶつからないように
type Props = { className?: string; lit?: boolean; id: string };

const BULB = ["#ff4d5e", "#ffcf5a", "#6ab8ff", "#ff8fc4", "#4fd18b"];
// 電球の場所(3段のかざりひもに沿って)
const BULBS: [number, number][] = [
  [78, 92], [92, 97], [106, 99], [120, 96],
  [66, 142], [82, 150], [100, 154], [118, 151], [134, 144],
  [52, 196], [70, 206], [90, 212], [110, 213], [130, 208], [148, 198],
];
const BALLS: [number, number, string][] = [
  [86, 120, "#e3283a"], [118, 124, "#ffcf5a"], [70, 176, "#ffcf5a"], [100, 182, "#e3283a"], [134, 178, "#6ab8ff"],
  [60, 226, "#e3283a"], [140, 228, "#ffcf5a"], [100, 236, "#ff8fc4"],
];

export default function XmasTree({ className, lit = true, id }: Props) {
  return (
    <svg viewBox="0 0 200 280" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3fae6a" />
          <stop offset="0.55" stopColor="#1f7a47" />
          <stop offset="1" stopColor="#0f4f2d" />
        </linearGradient>
        <radialGradient id={`${id}-star`}>
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="1" stopColor="#ffb800" />
        </radialGradient>
      </defs>
      {/* 幹と鉢 */}
      <rect x="90" y="246" width="20" height="18" rx="3" fill="#7a4a26" />
      <path d="M72 258 H128 L122 278 H78 Z" fill="#c8202f" />
      <rect x="70" y="255" width="60" height="7" rx="2" fill="#ffcf5a" />
      {/* 3段の葉(下から) */}
      <path d="M100 150 L172 248 Q100 262 28 248 Z" fill={`url(#${id}-g)`} />
      <path d="M100 96 L156 196 Q100 208 44 196 Z" fill={`url(#${id}-g)`} />
      <path d="M100 40 L138 140 Q100 150 62 140 Z" fill={`url(#${id}-g)`} />
      {/* 積もった雪 */}
      <path d="M28 248 Q100 262 172 248 Q166 240 156 246 Q140 236 126 246 Q112 238 100 247 Q86 238 74 246 Q58 236 44 246 Q34 240 28 248 Z" fill="#fbfdff" opacity="0.95" />
      <path d="M44 196 Q100 208 156 196 Q150 189 140 194 Q126 186 114 195 Q100 187 88 195 Q74 186 60 194 Q50 189 44 196 Z" fill="#fbfdff" opacity="0.95" />
      <path d="M62 140 Q100 150 138 140 Q132 134 122 139 Q110 132 100 140 Q88 132 78 139 Q68 134 62 140 Z" fill="#fbfdff" opacity="0.95" />
      {/* かざりひも */}
      <path d="M74 92 Q100 104 124 94" stroke="#ffcf5a" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M62 140 Q100 160 138 142" stroke="#ffcf5a" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M48 194 Q100 220 152 196" stroke="#ffcf5a" strokeWidth="2" fill="none" opacity="0.8" />
      {/* オーナメントの玉 */}
      {BALLS.map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="7" fill={c} />
          <circle cx={x - 2.3} cy={y - 2.3} r="2.2" fill="#fff" opacity="0.7" />
        </g>
      ))}
      {/* 電球 */}
      {BULBS.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="3.6"
          fill={lit ? BULB[i % BULB.length] : "#3a4a40"}
          className={lit ? "xs-bulb" : undefined}
          style={lit ? { color: BULB[i % BULB.length], animationDelay: `${(i % 4) * 0.6}s` } : undefined}
        />
      ))}
      {/* てっぺんの星 */}
      <g className={lit ? "xs-twinkle" : undefined}>
        {lit && <circle cx="100" cy="30" r="22" fill="#ffd95a" opacity="0.25" />}
        <path
          d="M100 8 L106.5 23 L122 24 L110 34 L114 50 L100 41 L86 50 L90 34 L78 24 L93.5 23 Z"
          fill={`url(#${id}-star)`}
          stroke="#c98a00"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  );
}
