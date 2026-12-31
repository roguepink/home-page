// 2027-01-01 ノブさん「フラワーレターの方も LINE の送った時の見え方をシンプルに。ちゃんと作り込んで」
// フラワーレター(花束の手紙・お返しの一輪)の中身を 60日だけ預かり、短い番号にする。年賀状(nenga-store.ts)と同じ考え方。
// → リンクが https://www.roguepink.com/hana/k3x9a2mq の形になる(前は 英字が 何百字もついていた)。写真そのものは 今までどおり 受付係に。
import { randomBytes } from "node:crypto";
import { getRedis } from "@/lib/redis";

export type HanaItem = { t: string; b: string; f: string; p?: string };
export type HanaCard = { h: string; k: string; i: string; s: string; m: string; z: string; L: HanaItem[]; a?: string[] };
export type HanaRin = { r: string; t: string; b: string; f: string; m: string };
/** v: "h" = 花束の手紙 / "r" = お返しの一輪 */
export type HanaData = { v: "h"; c: HanaCard } | { v: "r"; c: HanaRin };

const KEY = (id: string) => `roguepink:hana:c:${id}`;
const TTL = 60 * 24 * 60 * 60; // 60日(写真を預かる日数と同じ)
const ABC = "abcdefghijkmnpqrstuvwxyz23456789"; // まちがえやすい字(l・o・0・1)は使わない
export const HANA_ID = /^[a-km-np-z2-9]{8}$/;

// 改行は残す(手紙の本文に入る)。ほかの 見えない字は 空白に
const txt = (v: unknown, n: number) => (typeof v === "string" ? Array.from(v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ")).slice(0, n).join("") : "");
const name = (v: unknown, n = 40) => (typeof v === "string" && new RegExp(`^[a-z0-9_]{1,${n}}$`).test(v) ? v : "");
const pid = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{32}$/.test(v);

/** 受け取った中身を 決まった形だけにする(長さ・字の種類)。お花や色が本当にあるかの確かめは 画面側の clean() */
export function hanaSeiri(o: unknown): HanaData | null {
  if (!o || typeof o !== "object") return null;
  const w = o as { v?: unknown; c?: unknown };
  if (!w.c || typeof w.c !== "object") return null;
  const r = w.c as Record<string, unknown>;
  if (w.v === "r") {
    const c: HanaRin = { r: name(r.r), t: txt(r.t, 40), b: txt(r.b, 60), f: txt(r.f, 40), m: name(r.m, 12) };
    return c.r && c.b.trim() ? { v: "r", c } : null;
  }
  if (w.v !== "h") return null;
  const L = (Array.isArray(r.L) ? r.L : []).slice(0, 5).map((x) => {
    const it = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
    const out: HanaItem = { t: txt(it.t, 60), b: txt(it.b, 400), f: txt(it.f, 60) };
    if (pid(it.p)) out.p = it.p;
    return out;
  });
  const c: HanaCard = { h: name(r.h), k: name(r.k, 24), i: name(r.i, 24), s: name(r.s, 24), m: name(r.m, 12), z: txt(r.z, 40), L };
  const a = (Array.isArray(r.a) ? r.a : []).filter(pid).slice(0, 5);
  if (a.length) c.a = a;
  return c.h && L.some((it) => it.b.trim()) ? { v: "h", c } : null;
}

// 手元の試し用(NENGA_MEM=1 のときだけ)。本番では使わない
const mem = (): Map<string, HanaData> | null => {
  if (process.env.NENGA_MEM !== "1") return null;
  const g = globalThis as unknown as { __hanaMem?: Map<string, HanaData> };
  return (g.__hanaMem ??= new Map());
};

export function hanaEnabled() {
  return !!getRedis() || !!mem();
}

function newId() {
  const b = randomBytes(8);
  let s = "";
  for (let i = 0; i < 8; i++) s += ABC[b[i] & 31];
  return s;
}

/** 預けて 番号を返す。置き場が無い・失敗したときは null(画面は 今までの長いリンクで送る) */
export async function hanaSave(data: HanaData): Promise<string | null> {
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
    if (await redis.set(KEY(id), data, { ex: TTL, nx: true })) return id;
  }
  return null;
}

export async function hanaLoad(id: string): Promise<HanaData | null> {
  if (!HANA_ID.test(id)) return null;
  const m = mem();
  if (m) return m.get(id) ?? null;
  const redis = getRedis();
  if (!redis) return null;
  try {
    return hanaSeiri(await redis.get<HanaData>(KEY(id)));
  } catch {
    return null;
  }
}

/** 1つの回線から 10分に 60通まで(人が送るぶんには当たらない・機械のいたずらを止める) */
export async function hanaBudget(ip: string): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return true;
  const key = `roguepink:hana:budget:${ip}`;
  const used = await redis.incr(key);
  if (used === 1 || (used > 60 && (await redis.ttl(key)) < 0)) await redis.expire(key, 600);
  return used <= 60;
}
