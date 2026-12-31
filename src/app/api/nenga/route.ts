// 年賀状の中身を預かって、短い番号を返す入口(くわしくは src/lib/nenga-store.ts)
import { NextRequest } from "next/server";
import { nengaBudget, nengaEnabled, nengaSave, seiri } from "@/lib/nenga-store";

// よそのサイトからは 預けられない(ありがとうボタンの入口と同じ考え方)
function sameSite(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const host = new URL(origin).host;
    return host === request.headers.get("host") || host === "www.roguepink.com" || host === "roguepink.com";
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!sameSite(request)) return Response.json({ id: null }, { status: 403 });
  if (!nengaEnabled()) return Response.json({ id: null });
  // 中身は 名前・ひとこと(60字)・番号だけ。大きいものは うちの物ではないので 読まない
  if (Number(request.headers.get("content-length") ?? 0) > 2000) return Response.json({ id: null }, { status: 413 });
  let data;
  try {
    data = seiri(await request.json());
  } catch {
    data = null;
  }
  if (!data) return Response.json({ id: null }, { status: 400 });
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!(await nengaBudget(ip))) return Response.json({ id: null, limited: true }, { status: 429 });
    return Response.json({ id: await nengaSave(data) });
  } catch {
    return Response.json({ id: null });
  }
}
