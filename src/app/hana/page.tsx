// 2026-12-27 ノブさん: フラワーレターを、この場でつくって LINE で送れるページ。くわしくは Hana.tsx の頭
import type { Metadata } from "next";
import Hana from "./Hana";

const TITLE = "フラワーレター | つぼみが咲いて、お手紙がひらく";
const DESCRIPTION = "動く花束のお手紙を、その場で無料でつくって LINE で送れます。つぼみが咲いて、家族みんなの手紙が1通ずつ出てきます。";

export const metadata: Metadata = {
  title: TITLE,
  // 試しのあいだは 検索に出さない(本番として出すときに外す)
  robots: { index: false, follow: false },
  description: DESCRIPTION,
  openGraph: { title: "フラワーレターが とどきました", description: DESCRIPTION, siteName: "ROGUE PINK", locale: "ja_JP", type: "website", url: "/hana", images: [{ url: "/flower-letter/teaser.jpg" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/flower-letter/teaser.jpg"] },
};

export default function Page() {
  return <Hana />;
}
