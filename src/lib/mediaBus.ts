// 「なにかが音を出しはじめた」をサイトの中で知らせ合うしくみ(2026-12-09 ノブさん
// 「BGM を流しているときに、ほかの何かを再生したら止まるように」)。
// 音を出す部品は、鳴らしはじめに announcePlay("自分の名前") を呼ぶ。
// ほかの部品は onOtherPlay で聞いて、自分の音を止める
export const MEDIA_EVENT = "rp-media-start";

export function announcePlay(source: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(MEDIA_EVENT, { detail: source }));
}

export function onOtherPlay(source: string, stop: () => void) {
  const handler = (e: Event) => {
    if ((e as CustomEvent<string>).detail !== source) stop();
  };
  window.addEventListener(MEDIA_EVENT, handler);
  return () => window.removeEventListener(MEDIA_EVENT, handler);
}

// 「サイトの音を全部止めて」の知らせ(2026-12-13 ノブさん「ホームページを開いている時だけ鳴るように」)。
// SoundGuard が、ページが見えなくなったとき("leave")・サイトの中でページを移ったとき("page")に出す。
// ファイルを使わない音(AudioContext など)を鳴らす部品は onStopAll で聞いて止める
export const STOP_ALL_EVENT = "rp-media-stop-all";

export function stopAllSounds(reason: "leave" | "page") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(STOP_ALL_EVENT, { detail: reason }));
}

export function onStopAll(stop: (reason: "leave" | "page") => void) {
  const handler = (e: Event) => stop((e as CustomEvent<"leave" | "page">).detail);
  window.addEventListener(STOP_ALL_EVENT, handler);
  return () => window.removeEventListener(STOP_ALL_EVENT, handler);
}
