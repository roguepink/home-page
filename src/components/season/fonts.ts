import { Great_Vibes } from "next/font/google";

// 「Merry Christmas」の筆記体。クリスマス版のときだけ使う(先読みはしない)
export const script = Great_Vibes({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
