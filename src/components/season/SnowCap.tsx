// カードのふちに積もった雪(クリスマス版)。カードの上の辺にのせる
export default function SnowCap() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 22"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-4 w-full drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)] sm:h-5"
    >
      <path
        d="M0 0 H400 V8 C390 14 382 9 372 13 C360 19 352 9 340 11 C328 13 322 20 308 16 C296 12 290 7 276 10 C262 13 258 21 242 17 C228 13 222 8 208 11 C194 14 188 19 174 15 C160 11 156 6 142 10 C128 14 122 21 106 17 C92 13 86 8 72 11 C58 14 52 20 38 15 C26 11 18 8 0 12 Z"
        fill="#fbfdff"
      />
      <path d="M0 4 H400" stroke="rgba(200,225,255,0.6)" strokeWidth="2" />
    </svg>
  );
}
