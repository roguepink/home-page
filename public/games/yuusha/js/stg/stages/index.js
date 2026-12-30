// 面の一覧。面を足すときは stages/stNN.js を作って、ここに1行足す(main.js は さわらなくてよい)。
import st01 from './st01.js';
import st02 from './st02.js';
import st03 from './st03.js';
import st04 from './st04.js';
import st05 from './st05.js';
import st06 from './st06.js';
import st07 from './st07.js';
import st08 from './st08.js';
import st09 from './st09.js';
import st10 from './st10.js';

import { RUN, tsugu } from './hashiri.js';
import { URA_MEN, URA_NO, uraStage } from './uramen.js';

const r = (n, d) => tsugu(d, RUN[n]);      // 走る場面を はさむ(1面は 表の 中に じかに 書いてある)
export const STAGES = { 1: st01, 2: r(2, st02), 3: r(3, st03), 4: r(4, st04), 5: r(5, st05), 6: r(6, st06), 7: r(7, st07), 8: r(8, st08), 9: r(9, st09), 10: r(10, st10) };
for (const n of URA_MEN) STAGES[URA_NO + n] = uraStage(n, STAGES[n]);      // うらステージ(101 = うら1面)
export const STAGE_NAMES = ['', 'そうげん', 'もり', 'どうくつ', 'はかば', 'かざん', 'こおりのどうくつ', 'てんくう', 'やみのもり', 'しろのまえ', 'まおうのしろ'];
