// 2027-01-01 ノブさん「フラワーレターの方も LINE の送った時の見え方をシンプルに」
// 届いたフラワーレターのページ(/hana/k3x9a2mq)。中身は 60日だけ預かっている(src/lib/hana-store.ts)。
// LINE に貼ると「〇〇さんから フラワーレターが届きました」と 絵つきで出る。検索には出さない(送られた人だけのページ)。
import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Hana from "../Hana";
import { hanaLoad } from "@/lib/hana-store";
import { sanKara } from "@/lib/hana-san";

const load = cache((id: string) => hanaLoad(id));
const DESCRIPTION = "押すと ひらきます。つぼみが咲いて、お手紙がひらきます。";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const d = await load(id);
  const rin = d?.v === "r";
  const from = d ? (d.v === "r" ? d.c.f : (d.c.L.map((x) => x.f).filter(Boolean)[0] ?? "")) : "";
  const what = rin ? "一輪のお花が届きました" : "フラワーレターが届きました";
  const title = from ? `${sanKara(from)} ${what}` : what;
  const img = rin ? "/flower-letter/todoita_rin.jpg" : "/flower-letter/todoita.jpg";
  return {
    title,
    description: DESCRIPTION,
    robots: { index: false, follow: false },
    openGraph: { title, description: DESCRIPTION, siteName: "ROGUE PINK", locale: "ja_JP", type: "website", images: [{ url: img, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description: DESCRIPTION, images: [img] },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await load(id);
  if (!d) {
    return (
      <main className="grid min-h-[100svh] place-items-center bg-[#fbf6ee] px-6 text-center">
        <div>
          <p className="text-[19px] font-bold leading-relaxed text-[#8e2c48]">
            このフラワーレターは、
            <br />
            いまは ひらけません
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-[#6a5a52]">
            見られるのは、送られてから 60日の間です。
            <br />
            リンクが 途中で切れているときも ひらけません。
          </p>
          <Link href="/hana" className="mt-7 inline-block rounded-full bg-[#8e2c48] px-8 py-3.5 text-[16px] font-bold text-white shadow-lg">
            自分でも フラワーレターをつくる
          </Link>
        </div>
      </main>
    );
  }
  return <Hana saved={d} />;
}
