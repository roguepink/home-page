import type { MetadataRoute } from "next";

// 検索ロボット向けの ページの一覧(2026-11-30)。新しいページ(src/app/<名前>/page.tsx)を足したら、ここにも足す
const BASE = "https://www.roguepink.com";
const PAGES = ["", "/writing", "/journal", "/music", "/music/kiiro-ga-suki", "/games", "/apps", "/travel", "/pv", "/obra-eterna", "/flower-letter", "/hana", "/weekly"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
