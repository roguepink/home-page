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
