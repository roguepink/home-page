// 音の土台: Web Audio(効果音)と、BGM の入れ物(audio/bgm-*.mp3 が あれば鳴らす・無ければ黙る)
//   音は「はじめる」などを押してから。画面を離れたら止める。自動プレイ(#auto)では いっさい鳴らさない。
import { hashFlag } from './util.js';
import { Save } from './save.js';

export const Sound = {
  ctx: null, master: null, sfx: null, noiseBuf: null,
  muted: hashFlag('auto') || hashFlag('mute'),
  bgmName: null, bgmEl: null, bgmMissing: {}, _fade: null, paused: false,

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
    } catch (e) { /* 音が出せない端末は黙る */ }
  },
  applySettings() {
    if (this.sfx) this.sfx.gain.value = Save.data.settings.sfx ? 0.55 : 0;
    if (this.bgmEl) { this.bgmEl.muted = !Save.data.settings.bgm; this.bgmEl.volume = Save.data.settings.bgm ? 0.5 : 0; }   // iPhone は volume が効かないので muted も
  },
  now() { return this.ctx ? this.ctx.currentTime : 0; },

  // 音の部品(今の 2D 版と同じ考え: 波と雑音を その場で作る)
  tone(o) {
    if (!this.ctx || this.paused) return;
    const c = this.ctx, t = (o.t || 0) + c.currentTime;
    const osc = c.createOscillator(); osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.d);
    const g = c.createGain(), v = o.v != null ? o.v : 0.2, a = o.a != null ? o.a : 0.005;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0008, t + o.d);
    osc.connect(g); g.connect(this.sfx); osc.start(t); osc.stop(t + o.d + 0.03);
  },
  noise(o) {
    if (!this.ctx || this.paused) return;
    const c = this.ctx, t = (o.t || 0) + c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const g = c.createGain(); g.gain.setValueAtTime(o.v != null ? o.v : 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + o.d);
    let n = s;
    if (o.f) { const fl = c.createBiquadFilter(); fl.type = o.hp ? 'highpass' : 'lowpass'; fl.frequency.setValueAtTime(o.f, t); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + o.d); s.connect(fl); n = fl; }
    n.connect(g); g.connect(this.sfx); s.start(t); s.stop(t + o.d + 0.03);
  },

  // BGM: name = 'title' / 'mura' / 'field' / 'dungeon' / 'fire' / 'castle' / 'boss' / 'maou' / 'clear'
  //   ファイルが無いときは何も鳴らさない(エラーにしない)。0.6秒で入れかえる。
  bgm(name, loop = true) {
    if (this.muted) return;
    if (!this.ctx) { this._want = name; return; }
    if (name === this.bgmName) return;
    this.bgmName = name;
    const old = this.bgmEl; this.bgmEl = null;
    if (old) this._fadeOut(old);
    if (!name || this.bgmMissing[name]) return;
    let el;
    try { el = new Audio('audio/bgm-' + name + '.mp3'); } catch (e) { return; }
    el.loop = loop; el.volume = 0; el.muted = !Save.data.settings.bgm; el.preload = 'auto';
    el.addEventListener('error', () => { this.bgmMissing[name] = true; if (this.bgmEl === el) this.bgmEl = null; });
    this.bgmEl = el;
    const p = el.play(); if (p && p.catch) p.catch(() => {});
    const target = Save.data.settings.bgm ? 0.5 : 0;
    let v = 0; const iv = setInterval(() => { if (this.bgmEl !== el) { clearInterval(iv); return; } v = Math.min(target, v + 0.05); el.volume = v; if (v >= target) clearInterval(iv); }, 60);
  },
  _fadeOut(el) {
    let v = el.volume; const iv = setInterval(() => { v -= 0.06; if (v <= 0) { clearInterval(iv); try { el.pause(); el.src = ''; } catch (e) { /* */ } } else el.volume = v; }, 60);
  },
  // 画面を離れた・中断した → 止める / 戻った → 鳴らす
  suspend() { this.paused = true; if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); if (this.bgmEl) try { this.bgmEl.pause(); } catch (e) { /* */ } },
  resume() {
    this.paused = false;
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (this.bgmEl) { const p = this.bgmEl.play(); if (p && p.catch) p.catch(() => {}); }
  },
};
