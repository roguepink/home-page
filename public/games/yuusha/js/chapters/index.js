// 章の一覧。章を足すときは、chNN.js を作って ここに2行(import と CHAPTERS)足すだけ。
import ch01 from './ch01.js';
import ch02 from './ch02.js';
import ch03 from './ch03.js';
import ch04 from './ch04.js';
import ch05 from './ch05.js';
import ch06 from './ch06.js';
import ch07 from './ch07.js';
import ch08 from './ch08.js';
import ch09 from './ch09.js';
import ch10 from './ch10.js';

// 番号 → 章の設定
export const CHAPTERS = { 1: ch01, 2: ch02, 3: ch03, 4: ch04, 5: ch05, 6: ch06, 7: ch07, 8: ch08, 9: ch09, 10: ch10 };

// 章えらびに出す名前(10章ぶん。設計書 5-2)
export const CHAPTER_NAMES = ['', 'そうげん', 'もり', 'どうくつ', 'はかば', 'かざん', 'こおりのどうくつ', 'てんくう', 'やみのもり', 'しろのまえ', 'まおうのしろ'];
