// ───── お正月版の期間(2026-12-27 ノブさん「1月1日0時を回った途端に変わる」「10日までのタイミングで」)
export const SHOGATSU_START = Date.parse("2027-01-01T00:00:00+09:00");
export const SHOGATSU_END = Date.parse("2027-01-11T00:00:00+09:00");

/** <head> に入れる命令。最初の絵が出る前に お正月の色にする(黒い画面が ちらっと見えないように) */
export const TOKI_HEAD = `(function(){try{var w=window,q=/[?&]toki=([^&]+)/.exec(location.search),s=sessionStorage,k="rp-zure",v=q&&decodeURIComponent(q[1]);
if(v==="ima")s.removeItem(k);else if(v){var t=Date.parse(/[zZ]|[+-]\\d\\d:?\\d\\d$/.test(v)?v:v+"+09:00");if(t)s.setItem(k,String(t-Date.now()))}
w.__zure=Number(s.getItem(k))||0}catch(e){}
var n=Date.now()+(window.__zure||0);if(n>=${SHOGATSU_START}&&n<${SHOGATSU_END}){var r=document.documentElement;r.dataset.season="oshougatsu";var m=document.querySelector('meta[name="theme-color"]');if(m)m.content="#fbf5e8"}})();`;
