import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import MotionProvider from "@/components/MotionProvider";
import "./globals.css";
import "@/components/oshougatsu/shogatsu.css";
import { ShogatsuMain } from "@/components/oshougatsu";
import { TOKI_HEAD } from "@/lib/toki-head";
import { ACTIVE, IS_XMAS, SEASON } from "@/lib/season";
import BgmButton from "@/components/season/BgmButton";
import SoundGuard from "@/components/SoundGuard";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
});

// 共有したときに出る画像やリンクの読み込み元。必ずこのドメインにする。
// Vercel が自動でつける住所(VERCEL_URL)は公開するたびに変わるので、
// それを使うと、前に人へ送ったリンクの画像があとから出なくなる。
// ここは本番のドメインを直接書く。開発中もこの住所が使われるが、それでいい。
const SITE_URL = "https://www.roguepink.com";

const TITLE = "ROGUE PINK";
const DESCRIPTION =
  "ありがとうと言ってもらいたい。そして、ありがとうと言いたい。ROGUE PINKは、ひとりから始まる、なんでもありのブランドです。";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: TITLE,
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: IS_XMAS ? "#0a1a16" : "#0d0f16",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning data-season={SEASON} className={`${notoSansJP.variable} h-full`}>
      <head>
        {/* お正月版(1月1日0時〜1月10日)の色に、最初の絵が出る前に切りかえる(src/lib/toki-head.ts) */}
        <script dangerouslySetInnerHTML={{ __html: TOKI_HEAD }} />
      </head>
      <body className="min-h-full bg-background text-foreground antialiased">
        <MotionProvider>{children}</MotionProvider>
        {/* クリスマスの期間だけ、右下に BGM ボタン(押したときだけ鳴る) */}
        {ACTIVE?.bgm.src && <BgmButton />}
        <ShogatsuMain futsuu={SEASON} />
        {/* 音の見張り: ホームページが見えなくなったら音を全部止める(うしろで鳴らさない) */}
        <SoundGuard />
        <Analytics />
      </body>
    </html>
  );
}
