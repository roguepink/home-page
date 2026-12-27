// 2026-12-27 ノブさん「お正月の音楽を入れてください。10曲ぐらい。思いっきりお正月っぽい音楽。音だけ(歌・声なし)」
// → Flow Music(Google)で作った 歌なしの10曲。ファイルは public/nenga/bgm/<番号>.m4a
//   年賀状のリンクには 曲の番号(b)だけ入れる。0 は「音楽なし」。b が無い古いリンクも 音楽なし。
//   鳴らすのは「ひらく」「▶」を押したときだけ(開いただけでは鳴らさない)。

export type Bgm = { n: number; name: string; note: string };

export const BGMS: Bgm[] = [
  { n: 1, name: "春のしらべ", note: "琴と尺八・おだやかな元日の朝" },
  { n: 2, name: "初日の出", note: "雅楽ふう・おごそかに明ける" },
  { n: 3, name: "和太鼓まつり", note: "太鼓と篠笛・にぎやか" },
  { n: 4, name: "獅子舞", note: "笛と鉦(かね)・おどる獅子" },
  { n: 5, name: "福笑い", note: "三味線と琴・かわいく楽しい" },
  { n: 6, name: "凧あげ", note: "琴のポップス・青空に元気よく" },
  { n: 7, name: "松竹梅", note: "琴の合奏・はなやかでおめでたい" },
  { n: 8, name: "雪の初詣", note: "琴と鈴・しずかな神社の朝" },
  { n: 9, name: "寿", note: "三味線と太鼓・歌舞伎ふうに威勢よく" },
  { n: 10, name: "新春ポップ", note: "和楽器とドラム・明るくノリよく" },
];

export const DEFAULT_BGM = 1;
export const bgmSrc = (n: number) => `/nenga/bgm/${String(n).padStart(2, "0")}.m4a`;
export const isBgm = (n: unknown): n is number => typeof n === "number" && BGMS.some((b) => b.n === n);

/** 1つだけの音の再生係(曲をかえると前の曲は止まる) */
let audio: HTMLAudioElement | null = null;
let current = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());
export function bgmSubscribe(f: () => void) {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}
export const bgmPlaying = () => (audio && !audio.paused ? current : 0);
export function bgmPlay(n: number, loop = true) {
  if (!isBgm(n)) return bgmStop();
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
    audio.addEventListener("play", emit);
    audio.addEventListener("pause", emit);
    audio.addEventListener("ended", emit);
  }
  if (current !== n) {
    audio.src = bgmSrc(n);
    current = n;
  }
  audio.loop = loop;
  audio.volume = 0.85;
  const r = audio.play();
  if (r && typeof r.catch === "function") r.catch(() => emit());
  emit();
}
export function bgmStop() {
  if (audio) audio.pause();
  emit();
}
