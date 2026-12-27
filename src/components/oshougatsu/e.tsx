// お正月版の絵(全部 線で描いた SVG。画像ファイルなし)。2026-12-27
// ★ 鏡餅など食べ物は 必ず台(三方)の上。4本の手・固定のウインクはなし
import type { ReactNode } from "react";

type P = { className?: string };
const Svg = ({ vb, className, children }: P & { vb: string; children: ReactNode }) => (
  <svg viewBox={vb} className={className} aria-hidden>
    {children}
  </svg>
);

/** 梅の花 */
export function Ume({ x = 0, y = 0, r = 10, c = "#e0344a", kage = "#b3152b" }: { x?: number; y?: number; r?: number; c?: string; kage?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx="0" cy="-5.6" r="4.9" fill={c} stroke={kage} strokeWidth=".5" transform={`rotate(${a})`} />
      ))}
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d="M0 0V-5.4" stroke="#ffe08a" strokeWidth=".7" transform={`rotate(${a + 36})`} />
      ))}
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx="0" cy="-5.6" r=".95" fill="#ffd34d" transform={`rotate(${a + 36})`} />
      ))}
      <circle r="1.9" fill="#ffd34d" />
    </g>
  );
}

function Take({ x, h, w = 19 }: { x: number; h: number; w?: number }) {
  const top = 150 - h;
  return (
    <g>
      <path d={`M${x} ${top + w * 0.95} L${x + w} ${top - w * 0.15} V150 H${x}Z`} fill="url(#sg-take)" />
      <ellipse cx={x + w / 2} cy={top + w * 0.4} rx={w * 0.72} ry={w * 0.24} transform={`rotate(-48 ${x + w / 2} ${top + w * 0.4})`} fill="#f6efcf" stroke="#d7c98c" />
      <ellipse cx={x + w / 2} cy={top + w * 0.4} rx={w * 0.4} ry={w * 0.11} transform={`rotate(-48 ${x + w / 2} ${top + w * 0.4})`} fill="#cdb56a" />
      {[0.42, 0.74].map((k) => (
        <g key={k}>
          <path d={`M${x} ${top + h * k}h${w}`} stroke="#2c6b36" strokeWidth="2.2" />
          <path d={`M${x} ${top + h * k + 2}h${w}`} stroke="#bfe08c" strokeWidth="1" />
        </g>
      ))}
    </g>
  );
}
const matsuba = (cx: number, cy: number, a0: number, a1: number, n: number, l: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    const k = l * (0.84 + 0.16 * ((i * 7) % 3) / 2);
    return `M${cx} ${cy}L${(cx + Math.cos(a) * k).toFixed(1)} ${(cy - Math.sin(a) * k).toFixed(1)}`;
  }).join("");

/** 門松 */
export function Kadomatsu({ className }: P) {
  return (
    <Svg vb="0 0 120 200" className={className}>
      <defs>
        <linearGradient id="sg-take" x1="0" x2="1">
          <stop offset="0" stopColor="#4d9a47" />
          <stop offset=".35" stopColor="#a6d27a" />
          <stop offset="1" stopColor="#357a3c" />
        </linearGradient>
        <linearGradient id="sg-wara" x1="0" x2="1">
          <stop offset="0" stopColor="#c79a4a" />
          <stop offset=".45" stopColor="#f2d592" />
          <stop offset="1" stopColor="#b88637" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="192" rx="50" ry="6" fill="#5a3a1a" opacity=".22" />
      <path d={matsuba(30, 132, 78, 182, 19, 42)} stroke="#1f6b3f" strokeWidth="2" strokeLinecap="round" />
      <path d={matsuba(90, 132, -2, 102, 19, 42)} stroke="#1f6b3f" strokeWidth="2" strokeLinecap="round" />
      <Take x={27} h={104} />
      <Take x={74} h={86} />
      <Take x={50} h={142} w={21} />
      <path d={matsuba(46, 138, 40, 150, 17, 30)} stroke="#2f8a4e" strokeWidth="1.8" strokeLinecap="round" />
      <path d={matsuba(76, 138, 30, 140, 17, 30)} stroke="#2f8a4e" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 134 Q60 146 100 134 L95 190 Q60 198 25 190Z" fill="url(#sg-wara)" />
      <path d="M30 138v52M40 140v53M50 141v54M60 141v54M70 141v54M80 140v53M90 138v52" stroke="#a87a30" strokeWidth=".9" opacity=".7" />
      {[150, 163, 177].map((y) => (
        <path key={y} d={`M22 ${y} Q60 ${y + 11} 98 ${y}`} stroke="#8a5a20" strokeWidth="4" fill="none" strokeDasharray="5 1.6" />
      ))}
      <path d="M60 152 l-17 -11 v22z M60 152 l17 -11 v22z" fill="#c8202c" stroke="#fff" strokeWidth="1.4" />
      <circle cx="60" cy="152" r="4.6" fill="#ffd34d" />
      <Ume x={34} y={126} r={10} />
      <Ume x={85} y={124} r={11} c="#fff" kage="#e58a9a" />
      <Ume x={60} y={131} r={8.5} />
    </Svg>
  );
}

/** 鏡餅(三方の上) */
export function Kagamimochi({ className }: P) {
  return (
    <Svg vb="0 0 140 150" className={className}>
      <ellipse cx="70" cy="144" rx="52" ry="5" fill="#5a3a1a" opacity=".22" />
      <path d="M34 104h72l6 38H28z" fill="#e6b878" />
      <path d="M34 104h72l1 8H33z" fill="#c8924c" />
      <circle cx="70" cy="125" r="8.5" fill="#8a5424" />
      <path d="M16 90h108l-7 15H23z" fill="#f3cd93" />
      <path d="M16 90h108l-1.5 4h-105z" fill="#fff0d0" />
      <path d="M46 91 L62 112 L78 91Z" fill="#fff" stroke="#e6ddd0" strokeWidth=".6" />
      <path d="M62 91 L78 112 L94 91Z" fill="#d92b3a" />
      <ellipse cx="70" cy="75" rx="44" ry="18" fill="#fffdf6" stroke="#e2d6c2" />
      <path d="M28 80q42 20 84 0q-10 13-42 13t-42-13z" fill="#eadfcb" opacity=".8" />
      <ellipse cx="70" cy="51" rx="32" ry="14" fill="#fffdf6" stroke="#e2d6c2" />
      <path d="M40 55q30 15 60 0q-8 10-30 10t-30-10z" fill="#eadfcb" opacity=".8" />
      <path d="M52 40q-20 3-30 18 20 0 32-12z M88 40q20 3 30 18-20 0-32-12z" fill="#2f8a4e" />
      <circle cx="70" cy="28" r="15" fill="#f28a1c" />
      <circle cx="65" cy="23" r="5" fill="#ffc46b" opacity=".8" />
      <path d="M70 14q-2-7 3-11" stroke="#5a7a2a" strokeWidth="2.4" fill="none" />
      <path d="M72 10q12-12 25-5-9 11-25 5z" fill="#3f9a55" />
    </Svg>
  );
}

/** 水引の梅結び */
export function Mizuhiki({ className }: P) {
  const wa = (r: number, c: string, w: number) =>
    [0, 72, 144, 216, 288].map((a) => <path key={`${r}${a}`} d={`M0 0C${-r * 1.25} ${-r * 0.7} ${-r * 0.8} ${-r * 1.75} 0 ${-r * 1.75}S${r * 1.25} ${-r * 0.7} 0 0`} fill="none" stroke={c} strokeWidth={w} transform={`rotate(${a})`} />);
  return (
    <Svg vb="0 0 150 80" className={className}>
      <g fill="none" strokeLinecap="round">
        {[
          ["#d99a22", 0],
          ["#fff", 3.4],
          ["#c8202c", 6.8],
        ].map(([c, o]) => (
          <g key={c} stroke={c as string} strokeWidth="2.6">
            <path d={`M75 ${40 + (o as number)}C50 ${54 + (o as number)} 26 ${50 + (o as number)} 4 ${60 + (o as number)}`} />
            <path d={`M75 ${40 + (o as number)}C100 ${54 + (o as number)} 124 ${50 + (o as number)} 146 ${60 + (o as number)}`} />
          </g>
        ))}
      </g>
      <g transform="translate(75 40)">
        {wa(19, "#c8202c", 3.2)}
        {wa(16.4, "#fff", 3)}
        {wa(13.8, "#d99a22", 2.8)}
        <circle r="4.6" fill="#ffd34d" stroke="#c8202c" strokeWidth="1.6" />
      </g>
    </Svg>
  );
}

/** 折り鶴 */
export function Tsuru({ className, iro = "#c8202c" }: P & { iro?: string }) {
  return (
    <Svg vb="0 0 120 80" className={className}>
      <path d="M60 52 L30 6 L52 58Z" fill={iro} />
      <path d="M60 52 L96 2 L68 58Z" fill={iro} opacity=".82" />
      <path d="M52 58 L68 58 L60 70Z" fill="#fff4d6" />
      <path d="M52 58 L6 34 L60 70Z" fill={iro} opacity=".9" />
      <path d="M68 58 L104 32 L60 70Z" fill={iro} opacity=".7" />
      <path d="M104 32 L117 37 L101 38Z" fill="#ffd34d" />
      <path d="M60 52 L30 6 L47 42Z" fill="#fff" opacity=".28" />
      <path d="M60 52 L96 2 L74 42Z" fill="#fff" opacity=".2" />
    </Svg>
  );
}

/** ひつじ(2027年は ひつじ年) */
export function Hitsuji({ className }: P) {
  const moko: [number, number, number][] = [[40, 46, 17], [56, 36, 18], [76, 34, 19], [95, 42, 17], [100, 58, 16], [84, 68, 17], [62, 70, 17], [44, 63, 16], [70, 52, 24]];
  return (
    <Svg vb="0 0 140 112" className={className}>
      <ellipse cx="70" cy="106" rx="42" ry="4" fill="#5a3a1a" opacity=".18" />
      <path d="M54 80v22M66 82v22M84 82v22M95 78v23" stroke="#4a352c" strokeWidth="6" strokeLinecap="round" />
      {moko.map(([x, y, r]) => <circle key={`${x}${y}a`} cx={x} cy={y} r={r + 1.6} fill="#e0cdb4" />)}
      {moko.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#fffaf0" />)}
      <path d="M58 44q5-7 11 0t11 0M66 62q5-7 11 0t11 0" stroke="#eadcc6" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="30" cy="50" rx="17" ry="19" fill="#ffe6d2" stroke="#e5b99a" strokeWidth="1" />
      <path d="M44 40q14-3 13 8q-9 4-14-2z" fill="#f3c9ac" />
      <path d="M36 30q14-14 20 0q3 12-9 11q-6-2-3-7" fill="none" stroke="#cf9a3f" strokeWidth="5" strokeLinecap="round" />
      <circle cx="22" cy="33" r="7" fill="#fffaf0" /><circle cx="31" cy="29" r="8" fill="#fffaf0" />
      <circle cx="24" cy="49" r="2.5" fill="#3a2418" /><circle cx="35" cy="49" r="2.5" fill="#3a2418" />
      <circle cx="19" cy="56" r="3.2" fill="#ff9d9d" opacity=".7" /><circle cx="40" cy="56" r="3.2" fill="#ff9d9d" opacity=".7" />
      <path d="M26 58q3 3.4 6 0" stroke="#3a2418" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M22 68 Q36 78 46 66" stroke="#c8202c" strokeWidth="5" fill="none" /><circle cx="33" cy="76" r="5.4" fill="#ffd34d" stroke="#b9821a" /><path d="M33 76v4" stroke="#7a4a00" strokeWidth="1.4" />
      <Ume x={104} y={34} r={9} />
    </Svg>
  );
}

/** 羽子板と羽根 */
export function Hagoita({ className }: P) {
  return (
    <Svg vb="0 0 120 130" className={className}>
      <g transform="rotate(14 50 70)">
        <path d="M30 6h42l-6 74H36z" fill="#c8202c" stroke="#e2b04a" strokeWidth="3" />
        <path d="M46 80h10v38q-5 5-10 0z" fill="#e6b878" stroke="#b07a35" />
        <circle cx="51" cy="34" r="16" fill="#ffd98a" /><path d="M30 60 L46 34 L52 40 L58 31 L70 60Z" fill="#3b62a0" /><path d="M46 34l6 6 6-9 4 9-5 4-5-4-6 5-4-3z" fill="#fff" />
        <Ume x={41} y={68} r={7} c="#fff" kage="#e58a9a" /><Ume x={60} y={70} r={6} c="#ffd1d8" />
      </g>
      <g transform="translate(94 24) rotate(18)">
        <path d="M0 14 L-12 -8 Q-6 -14 -2 -4 Q0 -18 3 -4 Q8 -14 13 -8Z" fill="#fff" stroke="#d99a22" strokeWidth="1" />
        <path d="M0 14 L-5 -5 M0 14 L6 -5" stroke="#c8202c" strokeWidth="1.6" /><circle cx="0" cy="17" r="5" fill="#2a1a14" />
      </g>
    </Svg>
  );
}

/** 梅の枝 */
export function UmeEda({ className }: P) {
  return (
    <Svg vb="0 0 180 80" className={className}>
      <path d="M2 74 C40 60 60 66 92 44 S150 24 176 8" stroke="#5a3626" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M60 60 C66 40 84 34 88 14 M112 34 C126 42 138 40 152 48" stroke="#5a3626" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Ume x={60} y={56} r={12} /><Ume x={88} y={18} r={11} c="#fff" kage="#e58a9a" /><Ume x={106} y={38} r={13} /><Ume x={144} y={22} r={11} c="#ffc2cc" kage="#e06a80" /><Ume x={150} y={48} r={9} /><Ume x={28} y={64} r={8} c="#fff" kage="#e58a9a" />
      <circle cx="80" cy="34" r="3.6" fill="#e0344a" /><circle cx="168" cy="14" r="4" fill="#e0344a" /><circle cx="128" cy="38" r="3.2" fill="#ffc2cc" />
    </Svg>
  );
}

/** 獅子舞の頭。kuchi = 口が開いているか */
export function Shishi({ className }: P) {
  return (
    <Svg vb="0 0 200 190" className={className}>
      <path d="M32 70 Q-6 150 22 186 H178 Q206 150 168 70Z" fill="#1f7a47" />
      <g stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".95">
        <path d="M22 172c-6-18 14-24 16-10 1 8-9 8-9 1M178 172c6-18-14-24-16-10-1 8 9 8 9 1M22 130c0-14 16-14 15-2M178 130c0-14-16-14-15-2" />
      </g>
      <g className="sg-ago"><path d="M46 122 Q100 176 154 122 L148 150 Q100 186 52 150Z" fill="#a3162a" stroke="#7a0f1f" strokeWidth="2" /><path d="M56 132 Q100 168 144 132 L142 140 Q100 174 58 140Z" fill="#ffd34d" /></g>
      <path d="M30 78 Q28 20 100 18 Q172 20 170 78 Q172 118 146 126 Q100 140 54 126 Q28 118 30 78Z" fill="#d3212f" stroke="#8d1226" strokeWidth="2.4" />
      <path d="M56 121 Q100 136 144 121 L142 131 Q100 146 58 131Z" fill="#ffd34d" stroke="#b9821a" />
      <path d="M72 125v11M86 128v11M100 129v11M114 128v11M128 125v11" stroke="#b9821a" strokeWidth="1.6" />
      <path d="M40 34 Q22 14 34 4 Q52 8 58 28Z M160 34 Q178 14 166 4 Q148 8 142 28Z" fill="#d3212f" stroke="#8d1226" strokeWidth="2" /><path d="M42 28q-8-10-5-16 8 3 13 13z M158 28q8-10 5-16-8 3-13 13z" fill="#ffd34d" />
      <path d="M50 22 Q100 -14 150 22 Q126 12 100 20 Q74 12 50 22Z" fill="#fffaf0" /><circle cx="100" cy="20" r="10" fill="#ffd34d" stroke="#b9821a" strokeWidth="1.6" />
      <circle cx="68" cy="66" r="19" fill="#ffd34d" stroke="#b9821a" strokeWidth="2" /><circle cx="132" cy="66" r="19" fill="#ffd34d" stroke="#b9821a" strokeWidth="2" />
      <circle cx="70" cy="68" r="12" fill="#fff" /><circle cx="130" cy="68" r="12" fill="#fff" /><circle cx="72" cy="69" r="6.4" fill="#1a1010" /><circle cx="128" cy="69" r="6.4" fill="#1a1010" /><circle cx="74" cy="66" r="2" fill="#fff" /><circle cx="130" cy="66" r="2" fill="#fff" />
      <path d="M44 46 Q66 28 90 48 Q66 42 48 54Z M156 46 Q134 28 110 48 Q134 42 152 54Z" fill="#fffaf0" stroke="#d9c9a8" />
      <path d="M80 88 Q100 76 120 88 Q130 106 114 106 Q100 100 86 106 Q70 106 80 88Z" fill="#a3162a" stroke="#ffd34d" strokeWidth="2" /><circle cx="91" cy="97" r="3.6" fill="#3a0a12" /><circle cx="109" cy="97" r="3.6" fill="#3a0a12" />
      <path d="M50 104q14-8 24 4M150 104q-14-8-24 4" stroke="#ffd34d" strokeWidth="3" fill="none" strokeLinecap="round" />
    </Svg>
  );
}

/** 平らなロゴ(紅と松の緑・金のふち)。上の帯と、立体が出ない端末で使う */
export function RMon({ className, outer, inner }: P & { outer: string; inner: string }) {
  return (
    <Svg vb="112 0 473 498" className={className}>
      <path d={outer} fill="#c8202c" stroke="#d9a441" strokeWidth="9" />
      <path d={inner} fill="#1f7a47" stroke="#d9a441" strokeWidth="9" />
    </Svg>
  );
}

/** いちばん下: 初日の出・富士山・松・波 */
export function Fuukei({ className }: P) {
  return (
    <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <circle cx="400" cy="92" r="62" fill="#d8261f" />
      <path d="M60 240 Q300 190 372 74 Q386 66 400 72 T428 74 Q500 190 740 240Z" fill="#41679f" />
      <path d="M322 142 Q352 106 372 74 Q386 66 400 72 T428 74 Q448 106 478 142 L456 128 L440 150 L418 126 L400 152 L382 128 L360 150 L344 128Z" fill="#fffdf8" />
      <g fill="#edbd5b" stroke="#c8902f" strokeWidth="1.5"><rect x="-30" y="120" width="250" height="20" rx="10" /><rect x="-60" y="140" width="330" height="22" rx="11" /><rect x="590" y="150" width="260" height="20" rx="10" /><rect x="530" y="170" width="330" height="22" rx="11" /><rect x="560" y="46" width="150" height="16" rx="8" /></g>
      {[[70, 214, 1], [150, 226, 0.75], [690, 212, 1.05], [610, 228, 0.7]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-3 30 Q-8 -10 6 -52" stroke="#5a3626" strokeWidth="8" fill="none" /><ellipse cx="6" cy="-58" rx="36" ry="15" fill="#2c7a48" /><ellipse cx="-22" cy="-34" rx="32" ry="12" fill="#1f6b3f" /><ellipse cx="26" cy="-28" rx="30" ry="12" fill="#37895a" /><ellipse cx="-6" cy="-8" rx="38" ry="12" fill="#1f6b3f" /></g>
      ))}
      <path d="M0 236 Q200 224 400 236 T800 236 V260 H0Z" fill="#c8202c" />
    </svg>
  );
}
