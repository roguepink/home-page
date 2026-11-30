import type { MetadataRoute } from "next";

// 検索ロボット向けの案内(2026-11-30)。全部のページを見てよい。データの入口(/api)だけ 見なくてよい
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: "https://www.roguepink.com/sitemap.xml",
  };
}
