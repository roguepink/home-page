// 2026-12-19 週刊 ROGUE PINK のバックナンバー(これまでの号を新しい順に全部)。中身は src/lib/gou.ts
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { GouIssue } from "@/components/sections/WeeklyGou";
import { GOU } from "@/lib/gou";

const TITLE = "週刊 ROGUE PINK バックナンバー | ROGUE PINK";
const DESCRIPTION = "毎週すこしずつ変わっていく ROGUE PINK。これまでの号を まとめて読めます。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: "ROGUE PINK", locale: "ja_JP", type: "website", url: "/weekly" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function WeeklyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-6 pb-24 pt-28 sm:pt-32">
        <p className="text-center text-xs font-bold tracking-[0.35em] text-pink-light">BACK NUMBER</p>
        <h1 className="mt-2 text-center text-2xl font-black sm:text-3xl">週刊 ROGUE PINK</h1>
        <p className="mt-3 text-center text-sm text-muted">
          <span className="inline-block">毎週すこしずつ、</span><span className="inline-block">新しいものが増えていきます。</span>
        </p>
        <div className="mt-10 space-y-10">
          {GOU.map((g) => (
            <GouIssue key={g.no} g={g} />
          ))}
        </div>
        <p className="mt-12 text-center text-sm">
          <Link href="/" className="text-muted underline underline-offset-4 hover:text-pink-light">
            ROGUE PINK のトップへ
          </Link>
        </p>
      </main>
      <Footer />
    </>
  );
}
