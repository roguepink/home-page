// 2027-01-01 ノブさん「LINE に貼ると 英語の文字がいっぱい。もっと分かりやすく・かっこよく」
// 届いた年賀状のページ(/nenga/k3x9a2mq)。中身は 60日だけ預かっている(src/lib/nenga-store.ts)。
// LINE に貼ると「〇〇さんから 年賀状が届きました」と 絵つきで出る。検索には出さない(送られた人だけのページ)。
import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Nenga from "../Nenga";
import { nengaLoad } from "@/lib/nenga-store";

const load = cache((id: string) => nengaLoad(id));
const DESCRIPTION = "押すと ひらきます。花がひらく、動く年賀状。";
const IMAGES = [{ url: "/nenga/todoita.jpg", width: 1200, height: 630 }];

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const card = await load(id);
  const title = card?.f ? `${card.f}さんから 年賀状が届きました` : "年賀状が届きました";
  return {
    title,
    description: DESCRIPTION,
    robots: { index: false, follow: false },
    openGraph: { title, description: DESCRIPTION, siteName: "ROGUE PINK", locale: "ja_JP", type: "website", images: IMAGES },
    twitter: { card: "summary_large_image", title, description: DESCRIPTION, images: ["/nenga/todoita.jpg"] },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await load(id);
  if (!card) {
    return (
      <main className="grid min-h-[100svh] place-items-center bg-[#f6efe4] px-6 text-center">
        <div>
          <p className="text-[19px] font-bold leading-relaxed text-[#7a1f33]">
            この年賀状は、
            <br />
            いまは ひらけません
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-[#6a5a52]">
            年賀状を見られるのは、送られてから 60日の間です。
            <br />
            リンクが 途中で切れているときも ひらけません。
          </p>
          <Link href="/nenga" className="mt-7 inline-block rounded-full bg-[#c8283f] px-8 py-3.5 text-[16px] font-bold text-white shadow-lg">
            自分でも 年賀状をつくる
          </Link>
        </div>
      </main>
    );
  }
  return <Nenga saved={card} />;
}
