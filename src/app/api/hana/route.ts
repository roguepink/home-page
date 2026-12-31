// フラワーレターの中身を預かって、短い番号を返す入口(くわしくは src/lib/hana-store.ts)
import { NextRequest } from "next/server";
import { hanaBudget, hanaEnabled, hanaSave, hanaSeiri } from "@/lib/hana-store";

// よそのサイトからは 預けられない(ありがとうボタン・年賀状の入口と同じ考え方)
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
  if (!hanaEnabled()) return Response.json({ id: null });
  // 手紙は 5通まで・1通 400字まで(日本語で 約 8,000 バイト)。それより大きいものは うちの物ではないので 読まない
  if (Number(request.headers.get("content-length") ?? 0) > 16000) return Response.json({ id: null }, { status: 413 });
  let data;
  try {
    data = hanaSeiri(await request.json());
  } catch {
    data = null;
  }
  if (!data) return Response.json({ id: null }, { status: 400 });
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!(await hanaBudget(ip))) return Response.json({ id: null, limited: true }, { status: 429 });
    return Response.json({ id: await hanaSave(data) });
  } catch {
    return Response.json({ id: null });
  }
}
