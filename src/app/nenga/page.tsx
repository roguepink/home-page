// 2026-12-27 ノブさん: 年賀状(2027 ひつじ年)をその場で作って LINE で送れるページ。くわしくは Nenga.tsx の頭
import type { Metadata } from "next";
import Nenga from "./Nenga";

const TITLE = "花がひらく、動く年賀状 2027 | フラワーレター";
const DESCRIPTION = "ひつじ年の年賀状を、その場で無料でつくれます。花が咲いて ひつじが出てくる動く年賀状を LINE で送れて、はがきの画像にもなります。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: "年賀状が とどきました | 花がひらく、動く年賀状", description: DESCRIPTION, siteName: "ROGUE PINK", locale: "ja_JP", type: "website", url: "/nenga", images: [{ url: "/nenga/ogp.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/nenga/ogp.jpg"] },
};

export default function Page() {
  return <Nenga />;
}
