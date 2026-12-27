"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { IS_XMAS } from "@/lib/season";
import { SgShimenawa } from "@/components/oshougatsu";
import SgRogo from "@/components/oshougatsu/SgRogo";
import XmasLights from "@/components/season/XmasLights";

// 横並びのメニューは lg(1024px)から。項目が増えて、iPad を縦にした幅では文字が折れて崩れたため
const NAV_ITEMS = [
  { href: "/#concept", label: "コンセプト" },
  { href: "/#businesses", label: "プロジェクト" },
  { href: "/#vision", label: "世界観" },
  { href: "/weekly", label: "週刊" },
  { href: "/journal", label: "制作日誌" },
  { href: "/writing", label: "執筆" },
  { href: "/travel", label: "旅" },
  { href: "/#contact", label: "連絡先" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50 border-b border-border/60"
    >
      {/* すりガラスの背景は、別の層にする(中に入れると、はみ出した電球のひもが iPhone で黒い四角になったため 2026-12-09) */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-background/90" />
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3 sm:px-10">
        <Link href="/#top" className="flex items-center gap-2">
          <Image
            src="/logo.jpg"
            alt="ROGUE PINK"
            width={32}
            height={32}
            className="sg-itsumo h-8 w-8 rounded-md"
          />
          <SgRogo />
          <span className="whitespace-nowrap text-sm font-black tracking-[0.2em] text-foreground">
            ROGUE PINK
          </span>
        </Link>
        <nav className="hidden gap-8 whitespace-nowrap text-sm font-medium text-muted lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-pink-light"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/#contact"
            className="hidden whitespace-nowrap rounded-full bg-pink px-4 py-2 text-xs font-bold tracking-wide text-white shadow-[0_0_20px_rgba(255,46,136,0.45)] transition-transform hover:scale-105 sm:inline-block sm:text-sm"
          >
            連絡する
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "メニューを閉じる" : "メニューを開く"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
          >
            <span className="relative block h-3 w-4">
              <motion.span
                className="absolute inset-x-0 top-0 h-0.5 bg-current"
                animate={{ rotate: menuOpen ? 45 : 0, y: menuOpen ? 6 : 0 }}
              />
              <motion.span
                className="absolute inset-x-0 bottom-0 h-0.5 bg-current"
                animate={{ rotate: menuOpen ? -45 : 0, y: menuOpen ? -6 : 0 }}
              />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-border/60 lg:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-2 py-3 text-base font-medium text-muted transition-colors hover:bg-background-elevated hover:text-pink-light"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/#contact"
                onClick={() => setMenuOpen(false)}
                className="mt-2 rounded-full bg-pink px-4 py-3 text-center text-sm font-bold text-white"
              >
                連絡する
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
      {/* クリスマス版: ヘッダーの下に電球のひも(メニューを開いていないときだけ) */}
      {IS_XMAS && !menuOpen && <XmasLights />}
      {/* お正月版: しめ縄 */}
      {!menuOpen && <SgShimenawa />}
    </motion.header>
  );
}
