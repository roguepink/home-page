// 2026-12-03 ノブさん: 朗読を「ノブの声」(イレブンラボの大将ノブ・Bの声)にする記事の一覧。
// まずは新しい2本だけで試す(友だちに聞いてもらって OK なら、ほかの記事も順に差しかえる)。
// ここに slug を足すと、scripts/make-voice.py がその記事をノブの声で作る(ほかは今までどおり Gemini の声)。
// make-voice.py はこのファイルを文字として読むので、1行に1つ "slug" の形をくずさないこと。
export const NOBU_VOICE_SLUGS: string[] = [
  "2026-12-03-yatte-kara-benkyou-suru",
  "2026-12-03-minna-ga-hyougensha-ni-naru",
];
