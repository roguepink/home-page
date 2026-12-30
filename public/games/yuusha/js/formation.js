// たいれつ(隊列の形)。形で「並び」と「こうげきの広がり・強さ」が変わる。
//   dmg = こうげきの倍率 / width = 斬撃の幅の倍率 / spread = 弾を横に並べる間 / fan = 矢の広がる角度 / crit = 会心の上のせ / guard = 先頭が受けるダメージをへらす割合
export const FORMS = {
  tate: { name: 'たて', hint: 'ほそい・まえに つよい', dmg: 1.18, width: 0.78, spread: 0.5, fan: 0.0, crit: 0.1, guard: 0 },
  yoko: { name: 'よこ', hint: 'ひろく あたる', dmg: 0.88, width: 1.7, spread: 2.1, fan: 0.2, crit: 0, guard: 0 },
  kusabi: { name: 'くさび', hint: 'せんとうが まもる', dmg: 1.0, width: 1.15, spread: 1.25, fan: 0.1, crit: 0, guard: 0.3 },
};
export const FORM_ORDER = ['tate', 'yoko', 'kusabi'];

// i 番目(0 = 先頭)の人が立つ場所。x = 左右、z = うしろ(+)
export function slot(form, i, n) {
  if (form === 'tate') return { x: 0, z: i * 1.08 };
  if (form === 'yoko') { const k = Math.ceil(i / 2), s = i % 2 ? -1 : 1; return { x: i === 0 ? 0 : s * k * 1.28, z: k * 0.12 }; }
  // くさび: 先頭1人・うしろが三角
  const K = [[0, 0], [-0.85, 1.05], [0.85, 1.05], [-1.7, 2.1], [1.7, 2.1], [0, 2.1], [-0.85, 3.15], [0.85, 3.15]];
  const k = K[Math.min(i, K.length - 1)];
  return { x: k[0], z: k[1] };
}
// 隊の左右の広がり(まん中から はしまで)
export function halfWidth(form, n) {
  if (form === 'tate') return 0;
  let w = 0; for (let i = 0; i < n; i++) w = Math.max(w, Math.abs(slot(form, i, n).x));
  return w;
}
