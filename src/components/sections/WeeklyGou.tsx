// 2026-12-19 ノブさん「週刊誌のように毎週ホームページを変えていきたい」→ 週刊 ROGUE PINK の号。
// トップには いちばん新しい号(表紙の帯+今週の中身)、/weekly には これまでの号を全部。中身は src/lib/gou.ts。
// 動きなし・絵なしの軽い作り(読み込みの重さは ほぼ増えない)。
import Link from "next/link";
import { LATEST, gouDate, type Gou } from "@/lib/gou";

function Item({ it, i }: { it: Gou["items"][number]; i: number }) {
  const outside = it.href.startsWith("http");
  const inner = (
    <>
      <span aria-hidden className="w-7 shrink-0 pt-0.5 font-mono text-xs text-pink-light/80">{String(i + 1).padStart(2, "0")}</span>
      <span className="min-w-0 flex-1">
        <span className="mr-2 inline-block rounded-sm border border-pink/60 px-1.5 py-px align-[2px] text-[10px] font-bold tracking-wider text-pink-light">
          {it.tag}
        </span>
        <span className="font-bold text-foreground [word-break:auto-phrase] group-hover:text-pink-light">{it.title}</span>
        <span className="mt-1 block text-xs leading-relaxed text-muted [word-break:auto-phrase]">{it.note}</span>
      </span>
      <span aria-hidden className="shrink-0 pt-0.5 text-sm text-muted group-hover:text-pink-light">→</span>
    </>
  );
  const cls = "group flex gap-2 py-3.5";
  return (
    <li className="border-t border-border first:border-t-0">
      {outside ? (
        <a href={it.href} target="_blank" rel="noopener" className={cls}>{inner}</a>
      ) : (
        <Link href={it.href} className={cls}>{inner}</Link>
      )}
    </li>
  );
}

export function GouIssue({ g, top = false }: { g: Gou; top?: boolean }) {
  return (
    <article className="relative overflow-hidden rounded-2xl border border-border bg-background-elevated/80 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)]">
      {/* 表紙の帯(雑誌の題字) */}
      <div className="relative bg-pink px-5 pb-3 pt-4 text-white sm:px-7">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.35em] opacity-90">WEEKLY</p>
            <p className="whitespace-nowrap text-[min(7vw,1.75rem)] font-black leading-none tracking-tight">
              週刊 ROGUE PINK
            </p>
          </div>
          <div className="shrink-0 text-right">
            {g.label && <p className="text-[11px] font-bold tracking-widest">{g.label}</p>}
            <p className="whitespace-nowrap text-[min(8vw,2rem)] font-black leading-none">
              <span className="text-[0.5em] font-bold">第</span>{g.no}<span className="text-[0.5em] font-bold">号</span>
            </p>
          </div>
        </div>
        <p className="mt-2 text-[11px] opacity-90"><span className="inline-block">{gouDate(g.date)} 発行</span>{" ・ "}<span className="inline-block">毎週金曜日に新しい号</span></p>
      </div>

      <div className="px-5 pb-4 pt-2 sm:px-7">
        <p className="pt-2 text-[11px] font-bold tracking-[0.3em] text-pink-light">{top ? "今週の中身" : "この号の中身"}</p>
        <ol className="mt-1">
          {g.items.map((it, i) => (
            <Item key={i} it={it} i={i} />
          ))}
        </ol>
        {top && (
          <p className="border-t border-border pt-3 text-center text-xs">
            <Link href="/weekly" className="text-muted underline underline-offset-4 hover:text-pink-light">
              これまでの号(バックナンバー)を見る
            </Link>
          </p>
        )}
      </div>
    </article>
  );
}

export default function WeeklyGou() {
  return <GouIssue g={LATEST} top />;
}

