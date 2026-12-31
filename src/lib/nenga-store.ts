// 2027-01-01 ノブさん「LINE に貼ったとき 英語の文字がいっぱい…もっと分かりやすく、かっこよく」
// 年賀状の中身(デザイン・あいさつ・ひとこと・名前・写真の番号)を 60日だけ預かり、短い番号にする。
// → リンクが https://www.roguepink.com/nenga/k3x9a2mq の形になる(前は 英字が 200字以上ついていた)。
// 置き場は ありがとうボタンと同じ(Upstash)。60日たつと 自分で消える。写真そのものは 今までどおり 受付係(Cloudflare)に。
import { randomBytes } from "node:crypto";
import { getRedis } from "@/lib/redis";

export type NengaData = { d: string; g: string; m: string; f: string; t: string; p?: string; b?: number };

const KEY = (id: string) => `roguepink:nenga:c:${id}`;
const TTL = 60 * 24 * 60 * 60; // 60日(写真を預かる日数と同じ)
// まちがえやすい字(l・o・0・1)は使わない。8字 = 約1兆通りで、当てずっぽうでは開けない
const ABC = "abcdefghijkmnpqrstuvwxyz23456789";
export const NENGA_ID = /^[a-km-np-z2-9]{8}$/;

const txt = (v: unknown, n: number) => (typeof v === "string" ? Array.from(v.replace(/[\u0000-\u001f\u007f]/g, " ")).slice(0, n).join("") : "");

/** 受け取った中身を 決まった形だけにする(長さ・字の種類)。デザインごとの細かい確かめは 画面側の clean() */
export function seiri(o: unknown): NengaData | null {
  if (!o || typeof o !== "object") return null;
  const r = o as Record<string, unknown>;
  const name = (v: unknown) => (typeof v === "string" && /^[a-z0-9_]{1,24}$/.test(v) ? v : null);
  const d = name(r.d);
  const g = name(r.g);
  if (!d || !g) return null;
  const p = typeof r.p === "string" && /^[0-9a-f]{32}$/.test(r.p) ? r.p : undefined;
  const b = typeof r.b === "number" && Number.isInteger(r.b) && r.b >= 0 && r.b <= 99 ? r.b : undefined;
  return { d, g, m: txt(r.m, 60), f: txt(r.f, 16), t: txt(r.t, 14), ...(p ? { p } : {}), ...(b !== undefined ? { b } : {}) };
}

// 手元の試し用(NENGA_MEM=1 のときだけ)。本番では使わない
const mem = (): Map<string, NengaData> | null => {
  if (process.env.NENGA_MEM !== "1") return null;
  const g = globalThis as unknown as { __nengaMem?: Map<string, NengaData> };
  return (g.__nengaMem ??= new Map());
};

export function nengaEnabled() {
  return !!getRedis() || !!mem();
}

function newId() {
  const b = randomBytes(8);
  let s = "";
  for (let i = 0; i < 8; i++) s += ABC[b[i] & 31];
  return s;
}

/** 預けて 番号を返す。置き場が無い・失敗したときは null(画面は 今までの長いリンクで送る) */
export async function nengaSave(data: NengaData): Promise<string | null> {
  const m = mem();
  if (m) {
    const id = newId();
    m.set(id, data);
    return id;
  }
  const redis = getRedis();
  if (!redis) return null;
  for (let i = 0; i < 3; i++) {
    const id = newId();
    const ok = await redis.set(KEY(id), data, { ex: TTL, nx: true });
    if (ok) return id;
  }
  return null;
}

export async function nengaLoad(id: string): Promise<NengaData | null> {
  if (!NENGA_ID.test(id)) return null;
  const m = mem();
  if (m) return m.get(id) ?? null;
  const redis = getRedis();
  if (!redis) return null;
  try {
    return seiri(await redis.get<NengaData>(KEY(id)));
  } catch {
    return null;
  }
}

/** 1つの回線から 10分に 60通まで(人が送るぶんには当たらない・機械のいたずらを止める) */
export async function nengaBudget(ip: string): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return true;
  const key = `roguepink:nenga:budget:${ip}`;
  const used = await redis.incr(key);
  if (used === 1 || (used > 60 && (await redis.ttl(key)) < 0)) await redis.expire(key, 600);
  return used <= 60;
}
