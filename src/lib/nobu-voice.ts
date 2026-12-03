// 2026-12-03 ノブさん: 朗読を「ノブの声」(イレブンラボの大将ノブ・Bの声)にする。
// はじめは新しい2本だけで試した(NOBU_VOICE_SLUGS)。
// 同じ日にノブさん「ホームページにあるもの全部この声に」→ NOBU_VOICE_ALL = true で、執筆・日誌の全部(これから書く記事も)をノブの声で作る。
// scripts/make-voice.py はこのファイルを文字として読むので、「NOBU_VOICE_ALL = true」と、1行に1つ "slug" の形をくずさないこと。
export const NOBU_VOICE_ALL = true;

export const NOBU_VOICE_SLUGS: string[] = [
  "2026-12-03-yatte-kara-benkyou-suru",
  "2026-12-03-minna-ga-hyougensha-ni-naru",
];

export function isNobuVoice(slug: string) {
  return NOBU_VOICE_ALL || NOBU_VOICE_SLUGS.includes(slug);
}
