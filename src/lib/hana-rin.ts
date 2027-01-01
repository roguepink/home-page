// お返しの一輪のお花(2026-12-28 ノブさん「一輪だけ返す」「全部で10本に」)。
// /hana(作る・受け取る)と /flower-letter(紹介)の両方で使うので、ここに1つだけ書く。
// 花の動画・絵は public/flower-letter/jibun/rin/<id>.mp4 / .jpg / _hiraki.jpg / _mini.jpg
// (2027-01-01 作り直し: 絵は Google Flow・咲く動きは Higgsfield。元は digital-bouquet の samples/rin2)
export type RinFlower = { id: string; name: string; accent: string; paper: string };
export const RIN: RinFlower[] = [
  { id: "akabara", name: "赤いバラ", accent: "#c9505b", paper: "#fff8f4" },
  { id: "pinkbara", name: "ピンクのバラ", accent: "#cf7891", paper: "#fff9fa" },
  { id: "carnation", name: "カーネーション", accent: "#c23b45", paper: "#fff7f5" },
  { id: "gerbera", name: "ガーベラ", accent: "#e07a96", paper: "#fffafa" },
  { id: "tulip", name: "チューリップ", accent: "#d98aa2", paper: "#fffafb" },
  { id: "shakuyaku", name: "芍薬", accent: "#c48596", paper: "#fffafb" },
  { id: "ranunculus", name: "ラナンキュラス", accent: "#d47a2e", paper: "#fffaf3" },
  { id: "himawari", name: "ひまわり", accent: "#c7a04c", paper: "#fffcf3" },
  { id: "yuri", name: "ユリ", accent: "#8c9a64", paper: "#fcfcf6" },
  { id: "sakura", name: "桜", accent: "#d0859b", paper: "#fffafc" },
];
export const rinMini = (id: string) => `/flower-letter/jibun/rin/${id}_mini.jpg`;
