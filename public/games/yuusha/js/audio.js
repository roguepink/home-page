// 音の土台: Web Audio(効果音)と、BGM の入れ物(audio/bgm-*.mp3 が あれば鳴らす・無ければ黙る)
//   音は「はじめる」などを押してから。画面を離れたら止める。自動プレイ(#auto)では いっさい鳴らさない。
import { hashFlag } from './util.js';
import { Save } from './save.js';

// 音楽の大きさ。iPhone は これが 効かない(いつも 1)ので、曲のファイルの方を 先に 小さくしてある(tools/kyoku_oto.py)
const BGMV = 0.85;
export const Sound = {
  ctx: null, master: null, sfx: null, noiseBuf: null, _want: null,
  muted: hashFlag('auto') || hashFlag('mute'),
  bgmName: null, bgmEl: null, bgmMissing: {}, paused: false, k: 1,      // k = いまの 効果音の 大きさ(だいじな音は 大きく。sfx.js の OOKIKU)


  // 最初にさわった時に呼ぶ
  init() {
    if (this.ctx || this.muted) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ctx = new C();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.7; this.master.connect(this.ctx.destination);
      this.sfx = this.ctx.createGain(); this.sfx.connect(this.master);
      const len = this.ctx.sampleRate, buf = this.ctx.createBuffer(1, len, len), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      this.applySettings();
      if (this._want) { const w = this._want; this._want = null; this.bgm(w); }
      this._unlock();
    } catch (e) { /* 音が出せない端末は黙る */ }
  },
  applySettings() {
    if (this.sfx) this.sfx.gain.value = Save.data.settings.sfx ? 1 : 0;
    if (this.bgmEl) { this.bgmEl.muted = !Save.data.settings.bgm; this.bgmEl.volume = Save.data.settings.bgm ? BGMV : 0; }   // iPhone は volume が効かないので muted も
  },
  now() { return this.ctx ? this.ctx.currentTime : 0; },

  // 音の部品(今の 2D 版と同じ考え: 波と雑音を その場で作る)
  tone(o) {
    if (!this.ctx || this.paused) return;
    const c = this.ctx, t = (o.t || 0) + c.currentTime;
    const osc = c.createOscillator(); osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.d);
    const g = c.createGain(), v = (o.v != null ? o.v : 0.2) * this.k, a = o.a != null ? o.a : 0.005;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0008, t + o.d);
    osc.connect(g); g.connect(this.sfx); osc.start(t); osc.stop(t + o.d + 0.03);
  },
  noise(o) {
    if (!this.ctx || this.paused) return;
    const c = this.ctx, t = (o.t || 0) + c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const g = c.createGain(); g.gain.setValueAtTime((o.v != null ? o.v : 0.2) * this.k, t); g.gain.exponentialRampToValueAtTime(0.001, t + o.d);
    let n = s;
    if (o.f) { const fl = c.createBiquadFilter(); fl.type = o.hp ? 'highpass' : 'lowpass'; fl.frequency.setValueAtTime(o.f, t); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + o.d); s.connect(fl); n = fl; }
    n.connect(g); g.connect(this.sfx); s.start(t); s.stop(t + o.d + 0.03);
  },

  // BGM: name = 'title' / 'mura' / 'field' / 'dungeon' / 'fire' / 'castle' / 'boss' / 'midboss' / 'maou' / 'clear'
  //   ★ 音の ない時間を 作らない(2026-12-30 ノブさん「途中で 曲が 途切れる」): 曲の入れ物は 2つだけを 使い回し、
  //     次の曲が 本当に 鳴りはじめてから 前の曲を 小さくする。曲は warm() で 先に 読んでおく。
  //     曲のファイルは tools/kyoku_loop.py で 頭と おわりの 無音を 取り、おわり→頭が つながる形に してある。
  _els: null, _url: {}, _noBlob: false,
  _box() {
    if (!this._els) this._els = [new Audio(), new Audio()].map((el) => { el.loop = true; el.preload = 'auto'; el._tk = 0; return el; });
    return this._els;
  },
  // さわった時に 2つとも 鳴らせるようにする(iPhone は さわった時に 1度 鳴らした 入れ物しか、あとから 鳴らせない)
  _unlock() {
    for (const el of this._box()) { if (el.src) continue; const k = el._tk; el.muted = true; el.src = 'audio/bgm-title.mp3'; const p = el.play(); if (p && p.then) p.then(() => { if (el._tk === k) el.pause(); }).catch(() => {}); }
  },
  // 先に 読んでおく(中ボス・ボスの曲が すぐ 始まるように)
  warm(names) {
    if (this.muted || this._noBlob || !Save.data.settings.bgm) return;
    for (const n of names) { if (!n || this._url[n] !== undefined || this.bgmMissing[n]) continue; this._url[n] = ''; fetch('audio/bgm-' + n + '.mp3').then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => { if (!this._noBlob) this._url[n] = URL.createObjectURL(b); }).catch(() => { delete this._url[n]; }); }
  },
  bgm(name) {
    if (this.muted) return;
    if (!this.ctx) { this._want = name; return; }
    if (name === this.bgmName) return;
    this.bgmName = name;
    const old = this.bgmEl;
    if (!name) { this.bgmEl = null; if (old) this._fadeOut(old); return; }
    if (this.bgmMissing[name]) return;                                    // 曲が 読めない時は 前の曲の まま(だまらせない)
    const box = this._box(), el = box[0] === old ? box[1] : box[0], k = ++el._tk, plain = 'audio/bgm-' + name + '.mp3';
    el.pause(); el.volume = 0; el.muted = !Save.data.settings.bgm; el.src = this._url[name] || plain; this.bgmEl = el;
    let sw = false;
    const on = () => { if (sw || el._tk !== k) return; sw = true; if (old && old !== this.bgmEl) this._fadeOut(old); this._fadeIn(el, k); };
    el.onplaying = on;
    el.onerror = () => {
      if (el._tk !== k) return;
      if (el.src.startsWith('blob:')) { this._noBlob = true; this._url = {}; el.src = plain; this._go(el); return; }
      this.bgmMissing[name] = true; if (this.bgmEl === el) { this.bgmEl = old && !old.paused ? old : null; }
    };
    if (!this.paused) this._go(el);
  },
  _go(el) {
    const p = el.play(); if (!p || !p.catch) return;
    p.catch((e) => { if (e && e.name === 'NotAllowedError') addEventListener('pointerdown', () => { if (this.bgmEl === el && !this.paused) this._go(el); }, { once: true, capture: true }); });
  },
  _fadeIn(el, k) { const iv = setInterval(() => { if (el._tk !== k || this.bgmEl !== el) { clearInterval(iv); return; } const g = Save.data.settings.bgm ? BGMV : 0; el.volume = Math.min(g, el.volume + 0.1); if (el.volume >= g - 0.001) clearInterval(iv); }, 40); },
  _fadeOut(el) {
    const k = ++el._tk; el.volume = Math.min(el.volume, BGMV * 0.9); if (el.volume > BGMV * 0.9 + 0.001) { el.pause(); return; }      // iPhone は 音の大きさを 変えられない → すぐ 止める
    const iv = setInterval(() => { if (el._tk !== k) { clearInterval(iv); return; } const v = el.volume - 0.07; if (v <= 0) { clearInterval(iv); el.pause(); } else el.volume = v; }, 50);
  },
  // 画面を離れた・中断した → 止める / 戻った → 鳴らす
  suspend() { this.paused = true; if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); if (this._els) for (const el of this._els) el.pause(); },
  resume() {
    this.paused = false;
    if (this.ctx && this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume();
    if (this.bgmEl) this._go(this.bgmEl);
  },
};
