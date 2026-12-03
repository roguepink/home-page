// 2026-11-15 ノブさん: 執筆の新しいのが出たことを「小さく」お知らせ。大きなカードではなく、小さめで分かりやすく。見た目は可愛らしく。
// 2026-12-03 ノブさん: 新しい2本(同じ日に書いたもの)を、ホームページのいちばん上に。前の1本(ニューゲームの下の札)は外して、執筆ページだけに。
// 中身は、いちばん新しい日付の執筆を自動で出す(同じ日のものは MAX_ITEMS 本まで並べる)。新しい執筆を足せば勝手に入れ替わる。
// 古くなったお知らせが残らないように、書いた日から SHOW_DAYS 日たったら出さない。
// 朗読がノブの声(src/lib/nobu-voice.ts)の記事には、「ノブの声で聞けます」の印をつける。

import { WRITING_ENTRIES } from "@/app/writing/entries";
import { NOBU_VOICE_SLUGS } from "@/lib/nobu-voice";

const SHOW_DAYS = 30;
const MAX_ITEMS = 3;

// ふわっと散らす小さな飾り(動かさない)
const SPARKLES = [
  { left: "3%", top: "10%", char: "♡", color: "#ff7eb0", size: "text-xs" },
  { left: "8%", top: "86%", char: "✦", color: "#ffc4dc", size: "text-[10px]" },
  { left: "91%", top: "8%", char: "✦", color: "#ffb1cf", size: "text-[10px]" },
  { left: "95%", top: "52%", char: "♡", color: "#ff9cc2", size: "text-[11px]" },
];

function daysSince(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const written = Date.UTC(y, m - 1, d);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor((today - written) / 86400000);
}

function shortDate(date: string) {
  const [, m, d] = date.split("-").map(Number);
  return `${m}月${d}日`;
}

export default function NewWritingNote() {
  const latest = WRITING_ENTRIES[0];
  if (!latest || daysSince(latest.date) > SHOW_DAYS) return null;
  const items = WRITING_ENTRIES.filter((e) => e.date === latest.date).slice(0, MAX_ITEMS);
  const count = items.length === 1 ? "" : `${items.length}本 `;

  return (
    <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#ffc4dc] bg-gradient-to-br from-[#fff0f6] to-[#ffe3ef] px-4 pb-3 pt-3.5 text-[#6b2341] shadow-[0_10px_28px_-14px_rgba(255,110,170,0.8)]">
      {SPARKLES.map((s, i) => (
        <span
          key={i}
          aria-hidden
          className={`pointer-events-none absolute leading-none ${s.size}`}
          style={{ left: s.left, top: s.top, color: s.color }}
        >
          {s.char}
        </span>
      ))}

      {/* 上: えんぴつのまる と お知らせ */}
      <div className="relative flex items-center gap-2.5">
        <span
          aria-hidden
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-[inset_0_0_0_2px_#ffc4dc]"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
            <path d="M4 20l1.2-4.6L15.6 5a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z" fill="#ffd36b" stroke="#c2477a" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M13.8 6.8l3.4 3.4" stroke="#c2477a" strokeWidth="1.6" />
            <path d="M4 20l1.2-4.6 3.4 3.4z" fill="#ff8fb8" stroke="#c2477a" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          <span className="absolute -right-1 -top-1 rounded-full bg-[#ff5c9a] px-1.5 py-px text-[9px] font-black tracking-wider text-white motion-safe:animate-pulse">
            NEW
          </span>
        </span>
        <span className="min-w-0">
          <span className="block whitespace-nowrap text-xs font-black tracking-[0.06em] text-[#d14d85] sm:text-[13px]">
            執筆を {count}書きました
            <span className="ml-1.5 font-medium text-[#e07aa6]">{shortDate(latest.date)}</span>
          </span>
        </span>
      </div>

      {/* 下: 1本ずつ、押すとその記事へ */}
      <ul className="relative mt-2.5 space-y-2">
        {items.map((e) => {
          const nobu = NOBU_VOICE_SLUGS.includes(e.slug);
          return (
            <li key={e.slug}>
              <a
                href={`/writing#${e.slug}`}
                className="group flex items-center gap-2.5 rounded-xl bg-white/75 px-3 py-2.5 shadow-[inset_0_0_0_1px_#ffd3e4] transition-transform hover:-translate-y-0.5 focus-visible:-translate-y-0.5 motion-reduce:transition-none"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-black leading-snug text-balance sm:text-[15px]">
                    {e.title}
                  </span>
                  {nobu && (
                    <span className="mt-0.5 block text-[10px] font-bold tracking-[0.08em] text-[#e07aa6] sm:text-[11px]">
                      🎙 ノブの声で聞けます
                    </span>
                  )}
                </span>
                <span className="shrink-0 rounded-full bg-[#ff7eb0] px-2.5 py-1 text-[11px] font-black text-white transition-colors group-hover:bg-[#ff5c9a] sm:px-3 sm:text-xs">
                  よむ →
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
