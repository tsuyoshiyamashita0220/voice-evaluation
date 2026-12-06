/* VOICE EVALUATION — labs.js
   聴覚実験室：教育用の合成信号を「その場で計算して」鳴らす。外部音源ファイルに頼らない。
   人間の声が必要な実験は audio-manifest.json に登録された収録音源か、読者が読み込んだファイルだけを使う。
   ここで作る音はすべて「合成信号」であり、人間の音声の代わりではない。 */
(() => {
  'use strict';
  const FS = 48000;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ve:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ve:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };

  /* =========================================================
     信号処理の部品
     ========================================================= */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const N = (sec) => Math.round(sec * FS);
  const dbToLin = (db) => Math.pow(10, db / 20);
  const linToDb = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);

  function rms(x, a = 0, b = x.length) { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); }
  function peak(x) { let p = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > p) p = v; } return p; }
  function scale(x, g) { for (let i = 0; i < x.length; i++) x[i] *= g; return x; }
  function setRms(x, db) { const r = rms(x); return r > 0 ? scale(x, dbToLin(db) / r) : x; }
  function fade(x, ms = 15) { const n = Math.min(N(ms / 1000), x.length >> 1); for (let i = 0; i < n; i++) { const g = 0.5 - 0.5 * Math.cos(Math.PI * i / n); x[i] *= g; x[x.length - 1 - i] *= g; } return x; }
  function concat(...parts) { const len = parts.reduce((s, p) => s + p.length, 0); const o = new Float32Array(len); let k = 0; parts.forEach((p) => { o.set(p, k); k += p.length; }); return o; }
  const silence = (sec) => new Float32Array(N(sec));
  function addAt(dst, src, at) { for (let i = 0; i < src.length && at + i < dst.length; i++) dst[at + i] += src[i]; return dst; }

  function tone(f, sec, db = -20) { const x = new Float32Array(N(sec)); for (let i = 0; i < x.length; i++) x[i] = Math.sin(2 * Math.PI * f * i / FS); return fade(setRms(x, db), 20); }

  // 二次共振（フォルマント）の振幅特性：中心 F、帯域幅 B（Hz）
  function resGain(f, F, B) { const h = B / 2; return (F * F + h * h) / Math.sqrt(((f - F) ** 2 + h * h) * ((f + F) ** 2 + h * h)); }
  const VOWELS = { // 教育用の近似値（成人話者の典型的な範囲の目安。特定話者の実測値ではない）
    a: [[750, 90], [1250, 110], [2600, 160], [3500, 250]],
    i: [[300, 60], [2250, 120], [3000, 180], [3700, 250]],
    u: [[350, 70], [1350, 110], [2450, 160], [3500, 250]],
    e: [[480, 70], [1900, 110], [2600, 160], [3600, 250]],
    o: [[480, 80], [900, 90], [2550, 160], [3500, 250]]
  };
  /* 音源・フィルタ型の加算合成。f0 は数値か、時間(秒)→Hz の関数。
     音源：倍音 k の振幅 1/k（声門音源 -12dB/oct と口唇放射 +6dB/oct をまとめた近似） */
  function vowel(opt) {
    const { v = 'a', sec = 0.8, db = -20, breath = 0, seed = 7 } = opt;
    const f0fn = typeof opt.f0 === 'function' ? opt.f0 : () => (opt.f0 || 120);
    const fm = opt.formants || VOWELS[v];
    const n = N(sec), x = new Float32Array(n), r = rng(seed);
    const K = 160, ph = new Float64Array(K + 1), amp = new Float64Array(K + 1);
    let f0 = f0fn(0);
    const upd = () => { let mx = 0; for (let k = 1; k <= K; k++) { const f = k * f0; if (f >= 20000) { amp[k] = 0; continue; } let g = 1 / k; for (const [F, B] of fm) g *= resGain(f, F, B); amp[k] = g; if (g > mx) mx = g; } for (let k = 1; k <= K; k++) if (amp[k] < mx * 1e-4) amp[k] = 0; };
    upd();
    for (let i = 0; i < n; i++) {
      if ((i & 63) === 0) { f0 = f0fn(i / FS); upd(); }
      let s = 0; const w = 2 * Math.PI * f0 / FS;
      for (let k = 1; k <= K; k++) { if (!amp[k]) continue; ph[k] += w * k; s += amp[k] * Math.sin(ph[k]); }
      if (breath) s += breath * (r() * 2 - 1) * 0.02;
      x[i] = s;
    }
    return fade(setRms(x, db), 25);
  }

  // RBJ 双二次フィルタ
  function biquad(x, type, f, q = 0.707) {
    const w = 2 * Math.PI * f / FS, cs = Math.cos(w), al = Math.sin(w) / (2 * q);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; }
    else if (type === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; } // bp（ピーク利得 0dB）
    a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al;
    const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const o = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = o; y[i] = o; }
    return y;
  }
  function white(sec, seed = 1) { const r = rng(seed), x = new Float32Array(N(sec)); for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1; return x; }
  function pink(sec, seed = 2) { // Paul Kellet の近似フィルタ
    const r = rng(seed), x = new Float32Array(N(sec)); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < x.length; i++) { const w = r() * 2 - 1; b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; x[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362; b6 = w * 0.115926; }
    return x;
  }
  // 摩擦音「s」に似せた帯域雑音（教育用の近似。実際の /s/ の音響は話者・母音環境で大きく変わる）
  function sib(sec, db, seed = 3) { let x = white(sec, seed); x = biquad(biquad(x, 'hp', 3800, 0.7), 'hp', 3800, 0.7); x = biquad(x, 'lp', 15000, 0.7); x = biquad(x, 'bp', 7000, 0.9); return fade(setRms(x, db), 18); }
  // 窓関数法の FIR 低域通過（Blackman 窓）
  function firLowpass(x, fc, taps = 511) {
    const h = new Float64Array(taps), M = taps - 1, wc = 2 * Math.PI * fc / FS; let s = 0;
    for (let n = 0; n < taps; n++) { const m = n - M / 2; const sinc = m === 0 ? wc / Math.PI : Math.sin(wc * m) / (Math.PI * m); const w = 0.42 - 0.5 * Math.cos(2 * Math.PI * n / M) + 0.08 * Math.cos(4 * Math.PI * n / M); h[n] = sinc * w; s += h[n]; }
    for (let n = 0; n < taps; n++) h[n] /= s;
    const y = new Float32Array(x.length), d = M / 2;
    for (let i = 0; i < x.length; i++) { let a = 0; for (let n = 0; n < taps; n++) { const j = i + d - n; if (j >= 0 && j < x.length) a += h[n] * x[j]; } y[i] = a; }
    return y;
  }
  function hardClip(x, thr) { const y = Float32Array.from(x); for (let i = 0; i < y.length; i++) y[i] = Math.max(-thr, Math.min(thr, y[i])); return y; }
  function mixSnr(sig, noise, snrDb) { // 信号区間の RMS を基準に雑音を合わせる
    const n = noise.subarray(0, sig.length), g = rms(sig) / (rms(n) * dbToLin(snrDb)); const y = Float32Array.from(sig); for (let i = 0; i < y.length; i++) y[i] += n[i] * g; return y;
  }

  // FFT（基数2、その場で）
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) { const ur = re[i + j], ui = im[i + j], vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr; re[i + j] = ur + vr; im[i + j] = ui + vi; re[i + j + len / 2] = ur - vr; im[i + j + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
  }
  function spectrum(x, size = 8192, from = 0) { // 平均パワースペクトル（Hann 窓、50% 重なり）→ dB
    const half = size / 2, acc = new Float64Array(half); let cnt = 0;
    for (let s = from; s + size <= x.length; s += half) { const re = new Float64Array(size), im = new Float64Array(size); for (let i = 0; i < size; i++) re[i] = x[s + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (size - 1))); fft(re, im); for (let k = 0; k < half; k++) acc[k] += re[k] * re[k] + im[k] * im[k]; cnt++; }
    if (!cnt) return spectrum(concat(x, new Float32Array(size)), size, 0);
    return Array.from(acc, (v) => 10 * Math.log10(v / cnt + 1e-20));
  }
  function stft(x, size = 512, hop = 192) {
    const frames = []; const win = new Float64Array(size); for (let i = 0; i < size; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (size - 1));
    for (let s = 0; s + size <= x.length; s += hop) { const re = new Float64Array(size), im = new Float64Array(size); for (let i = 0; i < size; i++) re[i] = x[s + i] * win[i]; fft(re, im); const m = new Float32Array(size / 2); for (let k = 0; k < size / 2; k++) m[k] = 10 * Math.log10(re[k] * re[k] + im[k] * im[k] + 1e-12); frames.push(m); }
    return frames;
  }

  /* =========================================================
     教育用刺激（すべて決定的に生成：同じ条件なら毎回同じ音）
     ========================================================= */
  const seq = (...ps) => concat(...ps);
  const syl = (v, sec, f0 = 120) => vowel({ v, sec, f0 });
  function sa(sDb = -26, seed = 3) { return seq(sib(0.16, sDb, seed), vowel({ v: 'a', sec: 0.45, f0: 125 })); }
  let _ph = null;
  function phrase(seed = 3) { if (seed === 3 && _ph) return Float32Array.from(_ph); const out = phraseRaw(seed); if (seed === 3) _ph = Float32Array.from(out); return out; }
  function phraseRaw(seed) { return seq(silence(0.12), sa(-26, seed), silence(0.08), syl('i', 0.3, 135), silence(0.06), syl('o', 0.42, 110), silence(0.15)); }

  const STIM = {};
  const def = (id, label, kind, make, note = '') => { STIM[id] = { id, label, kind, make, note }; };
  // 第2章：物理
  def('tone-220', '220 Hz 純音', 'synthetic', () => tone(220, 1.2));
  def('tone-440', '440 Hz 純音', 'synthetic', () => tone(440, 1.2));
  def('tone-440-m6', '440 Hz 純音（−6 dB）', 'synthetic', () => tone(440, 1.2, -26));
  def('tone-1000', '1000 Hz 純音', 'synthetic', () => tone(1000, 1.2));
  // 第4章：母音（音源・フィルタ合成）
  ['a', 'i', 'u', 'e', 'o'].forEach((v) => def('vowel-' + v, `合成母音「${{ a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' }[v]}」F0 120 Hz`, 'synthetic', () => vowel({ v, sec: 1.0, f0: 120 })));
  def('vowel-a-200', '合成母音「あ」F0 200 Hz', 'synthetic', () => vowel({ v: 'a', sec: 1.0, f0: 200 }));
  // 第5章：F0 の動き
  def('contour-rise', '上昇調（F0 120→175 Hz）', 'synthetic', () => vowel({ v: 'a', sec: 1.0, f0: (t) => 120 + 55 * Math.max(0, (t - 0.45) / 0.55) ** 1.5 }));
  def('contour-fall', '下降調（F0 140→100 Hz）', 'synthetic', () => vowel({ v: 'a', sec: 1.0, f0: (t) => 140 - 40 * Math.min(1, t / 1.0) }));
  const two = (h1, h2) => seq(silence(0.1), vowel({ v: 'a', sec: 0.28, f0: h1 }), vowel({ v: 'a', sec: 0.32, f0: (t) => h1 + (h2 - h1) * Math.min(1, t / 0.08) }), silence(0.1));
  def('accent-hl', '2拍「高低」型の模式音', 'synthetic', () => two(150, 105));
  def('accent-lh', '2拍「低高」型の模式音', 'synthetic', () => two(105, 150));
  // 第6章：時間構造（8拍の母音列）
  const train = (gaps, d = 0.16) => seq(silence(0.1), ...gaps.flatMap((g, i) => [vowel({ v: 'aiueoaio'[i % 8], sec: d, f0: 130 - i * 3 }), silence(g)]), silence(0.1));
  def('rate-slow', '拍の列：遅い（1拍 約0.26秒）', 'synthetic', () => train(new Array(8).fill(0.06), 0.2));
  def('rate-fast', '拍の列：速い（1拍 約0.14秒）', 'synthetic', () => train(new Array(8).fill(0.02), 0.12));
  def('pause-even', '間：均等に配置', 'synthetic', () => train([0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0]));
  def('pause-group', '間：4拍＋4拍にまとめる', 'synthetic', () => train([0.02, 0.02, 0.02, 0.32, 0.02, 0.02, 0.02, 0]));
  // 第13章：劣化
  const base = () => phrase(3);
  def('clean', '基準（劣化なし）', 'synthetic', () => base());
  [40, 30, 20, 10].forEach((s) => def('snr-' + s, `ピンク雑音 SNR ${s} dB`, 'synthetic', () => { const b = base(); return mixSnr(b, pink(b.length / FS + 0.1, 11), s); }));
  [['sib-0', 0, '歯擦音 基準'], ['sib-6', 6, '歯擦音 +6 dB'], ['sib-12', 12, '歯擦音 +12 dB']].forEach(([id, g, l]) => def(id, l, 'synthetic', () => seq(silence(0.12), sa(-26 + g, 5), silence(0.1), sa(-26 + g, 6), silence(0.12))));
  def('plos-0', '破裂の衝撃なし', 'synthetic', () => seq(silence(0.12), vowel({ v: 'a', sec: 0.6, f0: 120 }), silence(0.12)));
  def('plos-1', '強い低域の衝撃（ポップ様）', 'synthetic', () => { const v = vowel({ v: 'a', sec: 0.6, f0: 120 }); let p = biquad(white(0.09, 9), 'lp', 120, 0.9); for (let i = 0; i < p.length; i++) p[i] *= Math.exp(-i / (FS * 0.02)); p = setRms(p, -19); return seq(silence(0.12), p, v, silence(0.12)); });
  def('clip-0', 'クリッピングなし', 'synthetic', () => setRms(base(), -20));
  def('clip-1', '軽いクリッピング', 'synthetic', () => { const b = setRms(base(), -14); return setRms(hardClip(b, peak(b) * 0.45), -20); });
  def('clip-2', '強いクリッピング', 'synthetic', () => { const b = setRms(base(), -14); return setRms(hardClip(b, peak(b) * 0.15), -20); });
  def('click', 'クリック（過渡音）を1つ含む', 'synthetic', () => { const b = base(); const i = N(0.62); b[i] += 0.45; b[i + 1] -= 0.3; return b; });
  def('dropout', '30 ms の音切れを含む', 'synthetic', () => { const b = base(); b.fill(0, N(0.66), N(0.69)); return b; });
  // 第12章：サンプリング周波数
  def('sr-48', '48 kHz 条件（マスターそのまま）', 'synthetic', () => setRms(sr48(), -20));
  def('sr-24', '24 kHz 相当（11 kHz 以下に帯域制限）', 'synthetic', () => setRms(firLowpass(sr48(), 11000), -20));
  [12000, 14000, 16000].forEach((f) => def('hf-' + f / 1000, `${f / 1000} kHz 確認音（小さめ）`, 'synthetic', () => tone(f, 1.2, -36)));
  // 一対比較の実例
  def('pair-a', '一対比較 A', 'synthetic', () => setRms(base(), -20));
  // B：雑音を含んだ状態で録音レベルが高すぎてクリップし、編集でクリックが入った、という順序を模す
  def('pair-b', '一対比較 B', 'synthetic', () => { let b = setRms(base(), -16); b = mixSnr(b, pink(b.length / FS + 0.1, 21), 32); b = hardClip(b, peak(b) * 0.55); const g = dbToLin(-20) / rms(b); scale(b, g); b[N(0.62)] += 0.3; b[N(0.62) + 1] -= 0.2; return b; });

  // サンプリング周波数比較用のマスター：12 kHz 以上にも成分をもつ「さ・さ・さ」
  let _sr = null;
  function sr48() {
    if (_sr) return Float32Array.from(_sr);
    const s = (seed) => { let x = white(0.18, seed); x = biquad(biquad(x, 'hp', 4500, 0.7), 'hp', 4500, 0.7); return fade(setRms(x, -24), 18); };
    _sr = seq(silence(0.1), s(31), vowel({ v: 'a', sec: 0.4, f0: 125, breath: 1 }), silence(0.08), s(32), vowel({ v: 'a', sec: 0.4, f0: 118, breath: 1 }), silence(0.1));
    return Float32Array.from(_sr);
  }

  const cache = new Map();
  function get(id) { if (!cache.has(id)) { const s = STIM[id]; if (!s) throw new Error('unknown stimulus ' + id); cache.set(id, s.make()); } return cache.get(id); }

  /* =========================================================
     再生
     ========================================================= */
  const A = { ctx: null, src: null, gain: null, vol: store.get('vol', 0.6), playingBtn: null, ext: new Map() };
  function ctx() {
    if (!A.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; A.ctx = new AC(); A.gain = A.ctx.createGain(); A.gain.gain.value = A.vol; A.gain.connect(A.ctx.destination); }
    if (A.ctx.state === 'suspended') A.ctx.resume();
    return A.ctx;
  }
  function stop() { if (A.src) { try { A.src.onended = null; A.src.stop(); } catch (e) { /* 既に停止 */ } A.src = null; } if (A.playingBtn) { A.playingBtn.classList.remove('is-playing'); A.playingBtn = null; } }
  function playData(data, rate = FS, btn = null) {
    const c = ctx(); if (!c) { toast('この端末では音を鳴らせません'); return null; }
    stop();
    const buf = c.createBuffer(1, data.length, rate); buf.copyToChannel ? buf.copyToChannel(data, 0) : buf.getChannelData(0).set(data);
    const src = c.createBufferSource(); src.buffer = buf; src.connect(A.gain); src.start();
    A.src = src; A.startedAt = c.currentTime; A.dur = buf.duration;
    if (btn) { A.playingBtn = btn; btn.classList.add('is-playing'); }
    return new Promise((res) => { src.onended = () => { if (A.src === src) { A.src = null; if (A.playingBtn === btn && btn) { btn.classList.remove('is-playing'); A.playingBtn = null; } } res(); }; });
  }
  function play(id, btn) { if (A.playingBtn && A.playingBtn === btn) { stop(); return null; } try { return playData(get(id), FS, btn); } catch (e) { toast('この音は用意できませんでした'); return null; } }
  function playExt(key, btn) { const e = A.ext.get(key); if (!e) return null; if (A.playingBtn && A.playingBtn === btn) { stop(); return null; } return playDecoded(e.buffer, btn); }
  function playDecoded(buffer, btn) { const c = ctx(); if (!c) return null; stop(); const src = c.createBufferSource(); src.buffer = buffer; src.connect(A.gain); src.start(); A.src = src; A.startedAt = c.currentTime; A.dur = buffer.duration; if (btn) { A.playingBtn = btn; btn.classList.add('is-playing'); } return new Promise((res) => { src.onended = () => { if (A.src === src) { A.src = null; if (btn) { btn.classList.remove('is-playing'); if (A.playingBtn === btn) A.playingBtn = null; } } res(); }; }); }
  const nowPos = () => (A.src && A.ctx ? Math.min(A.dur, A.ctx.currentTime - A.startedAt) : null);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function toast(msg) { const t = $('#toast'); if (!t) return; if (window.VE_T) msg = window.VE_T(msg); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2400); }

  /* =========================================================
     図：波形・スペクトル・スペクトログラム（合成信号から計算）
     ========================================================= */
  function cssVar(n, d) { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v || d; }
  function fitCanvas(cv) { const r = cv.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1); const w = Math.max(10, Math.round(r.width * dpr)), h = Math.max(10, Math.round(r.height * dpr)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return { w, h, dpr }; }
  function drawWave(cv, x, opt = {}) {
    const { w, h, dpr } = fitCanvas(cv), g = cv.getContext('2d'); g.clearRect(0, 0, w, h);
    g.fillStyle = opt.bg || '#F7F5ED'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(38,52,56,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    if (opt.clip) { g.setLineDash([4 * dpr, 4 * dpr]); g.strokeStyle = '#B79560'; [opt.clip, -opt.clip].forEach((c) => { const y = h / 2 - c * h * 0.45 / (opt.range || 1); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }); g.setLineDash([]); }
    g.fillStyle = opt.color || '#122A2D'; const step = x.length / w, range = opt.range || peak(x) || 1;
    for (let px = 0; px < w; px++) { let mn = 1, mx = -1; const a = Math.floor(px * step), b = Math.min(x.length, Math.floor((px + 1) * step) + 1); for (let i = a; i < b; i++) { if (x[i] < mn) mn = x[i]; if (x[i] > mx) mx = x[i]; } const y1 = h / 2 - mx / range * h * 0.45, y2 = h / 2 - mn / range * h * 0.45; g.fillRect(px, y1, 1, Math.max(1, y2 - y1)); }
    if (opt.mark != null) { g.fillStyle = '#B79560'; g.fillRect(opt.mark / (x.length / FS) * w - dpr, 0, 2 * dpr, h); }
  }
  function drawSpec(cv, x, opt = {}) {
    const { w, h, dpr } = fitCanvas(cv), g = cv.getContext('2d'); const fmax = opt.fmax || 5000, size = 8192;
    const s = spectrum(x, size); const bin = FS / size; const top = Math.max(...s.slice(1, Math.floor(fmax / bin))); const floor = top - (opt.dbRange || 70);
    g.fillStyle = '#F7F5ED'; g.fillRect(0, 0, w, h); const padL = 34 * dpr, padB = 18 * dpr, pw = w - padL - 6 * dpr, ph = h - padB - 6 * dpr;
    g.font = `${10 * dpr}px "IBM Plex Sans", sans-serif`; g.fillStyle = '#5a6669'; g.strokeStyle = 'rgba(38,52,56,.12)';
    const ticks = opt.ticks || [0, 1000, 2000, 3000, 4000, 5000];
    ticks.forEach((f) => { const xx = padL + f / fmax * pw; g.beginPath(); g.moveTo(xx, 6 * dpr); g.lineTo(xx, 6 * dpr + ph); g.stroke(); g.textAlign = 'center'; g.fillText(f >= 1000 ? f / 1000 + 'k' : String(f), xx, h - 4 * dpr); });
    [0, -20, -40, -60].forEach((d) => { const yy = 6 * dpr + (-d) / (top - floor) * ph; if (yy > 6 * dpr + ph) return; g.beginPath(); g.moveTo(padL, yy); g.lineTo(padL + pw, yy); g.stroke(); g.textAlign = 'right'; g.fillText(d + ' dB', padL - 4 * dpr, yy + 3 * dpr); });
    if (opt.band) { g.fillStyle = 'rgba(183,149,96,.16)'; const x1 = padL + opt.band[0] / fmax * pw, x2 = padL + Math.min(fmax, opt.band[1]) / fmax * pw; g.fillRect(x1, 6 * dpr, x2 - x1, ph); }
    g.strokeStyle = opt.color || '#122A2D'; g.lineWidth = 1.4 * dpr; g.beginPath();
    for (let k = 1; k * bin <= fmax; k++) { const xx = padL + k * bin / fmax * pw, yy = 6 * dpr + Math.min(1, Math.max(0, (top - s[k]) / (top - floor))) * ph; k === 1 ? g.moveTo(xx, yy) : g.lineTo(xx, yy); }
    g.stroke();
    if (opt.overlay) { g.strokeStyle = '#B79560'; g.setLineDash([5 * dpr, 3 * dpr]); g.beginPath(); const s2 = spectrum(opt.overlay, size); for (let k = 1; k * bin <= fmax; k++) { const xx = padL + k * bin / fmax * pw, yy = 6 * dpr + Math.min(1, Math.max(0, (top - s2[k]) / (top - floor))) * ph; k === 1 ? g.moveTo(xx, yy) : g.lineTo(xx, yy); } g.stroke(); g.setLineDash([]); }
  }
  function drawSpectrogram(cv, x, opt = {}) {
    const { w, h, dpr } = fitCanvas(cv), g = cv.getContext('2d'); const fmax = opt.fmax || 16000, size = 512; const fr = stft(x, size, 160); const bins = Math.floor(fmax / (FS / size));
    const padB = 16 * dpr, ph = h - padB; let mx = -200; fr.forEach((m) => { for (let k = 0; k < bins; k++) if (m[k] > mx) mx = m[k]; });
    const img = g.createImageData(w, Math.max(1, Math.round(ph)));
    const c0 = [247, 245, 237], c1 = [139, 175, 165], c2 = [18, 42, 45];
    for (let px = 0; px < w; px++) { const m = fr[Math.min(fr.length - 1, Math.floor(px / w * fr.length))]; if (!m) continue;
      for (let py = 0; py < img.height; py++) { const k = Math.floor((1 - py / img.height) * bins); const t = Math.min(1, Math.max(0, (m[k] - (mx - 70)) / 70)); const c = t < 0.5 ? c0.map((v, i) => v + (c1[i] - v) * t * 2) : c1.map((v, i) => v + (c2[i] - v) * (t - 0.5) * 2); const o = (py * w + px) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255; } }
    g.fillStyle = '#F7F5ED'; g.fillRect(0, 0, w, h); g.putImageData(img, 0, 0);
    g.font = `${10 * dpr}px "IBM Plex Sans", sans-serif`; g.fillStyle = '#263438'; g.textAlign = 'left';
    g.fillText(`0–${fmax / 1000} kHz`, 4 * dpr, h - 4 * dpr); g.textAlign = 'right'; g.fillText((x.length / FS).toFixed(2) + ' s', w - 4 * dpr, h - 4 * dpr);
    if (opt.line) { opt.line.forEach((f) => { const y = (1 - f / fmax) * ph; g.strokeStyle = '#B79560'; g.setLineDash([4 * dpr, 3 * dpr]); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); g.setLineDash([]); g.fillStyle = '#7a5f33'; g.fillText(f / 1000 + ' kHz', w - 4 * dpr, y - 3 * dpr); }); }
  }
  // 測定値（合成信号から計算）
  function metrics(x) {
    // 平坦区間：同じ値が3サンプル以上続き、かつ振幅がピークの30%以上の区間（ハードクリップで波の頭が切られた跡）
    const p = peak(x), r = rms(x); let flat = 0, run = 1;
    for (let i = 1; i < x.length; i++) { if (x[i] === x[i - 1] && Math.abs(x[i]) >= p * 0.3) { run++; if (run === 3) flat++; } else run = 1; }
    return { peakDb: linToDb(p), rmsDb: linToDb(r), crest: linToDb(p) - linToDb(r), flat, dur: x.length / FS };
  }

  /* 本の紙面上の図（canvas[data-fig]）を描く */
  const FIGS = {
    'spec-vowel-a': (cv) => drawSpec(cv, get('vowel-a')),
    'spec-vowel-i': (cv) => drawSpec(cv, get('vowel-i'), { overlay: get('vowel-a') }),
    'wave-clip': (cv) => drawWave(cv, get('clip-2').subarray(N(0.3), N(0.36))),
    'sg-sib': (cv) => drawSpectrogram(cv, get('sib-12'), { fmax: 16000 }),
    'sg-sr': (cv) => drawSpectrogram(cv, get('sr-24'), { fmax: 24000, line: [11000] }),
    'sg-pair-b': (cv) => drawSpectrogram(cv, get('pair-b'), { fmax: 16000 })
  };
  function drawFigs(root = document) { root.querySelectorAll('canvas[data-fig]').forEach((cv) => { const f = FIGS[cv.dataset.fig]; if (!f) return; try { if (cv.getBoundingClientRect().width > 4) { f(cv); cv.dataset.drawn = '1'; } } catch (e) { /* 図が描けなくても本文は読める */ } }); }

  /* =========================================================
     実験室（全画面の作業台）
     ========================================================= */
  let MANIFEST = { recordings: [] };
  fetch('audio-manifest.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((m) => { if (m) MANIFEST = m; }).catch(() => {});
  const recFor = (lab) => (MANIFEST.recordings || []).filter((r) => r.lab === lab && r.status === 'recorded' && r.file);

  const LABS = [
    { id: 'pitch', no: '01', name: 'PITCH LAB', ja: '音高の微細な差', kind: '合成信号', ch: 5 },
    { id: 'prosody', no: '02', name: 'PROSODY LAB', ja: '速度・抑揚・間', kind: '合成信号＋収録音声（未収録）', need: true, ch: 6 },
    { id: 'emotion', no: '03', name: 'EMOTION LAB', ja: '知覚した感情と根拠', kind: '収録音声が必要', need: true, ch: 7 },
    { id: 'intention', no: '04', name: 'INTENTION LAB', ja: '意図と文脈', kind: '収録音声が必要', need: true, ch: 8 },
    { id: 'noise', no: '05', name: 'NOISE LAB', ja: '段階的な雑音', kind: '合成信号', ch: 13 },
    { id: 'sibilance', no: '06', name: 'SIBILANCE & TRANSIENT LAB', ja: '歯擦音・破裂・過渡音', kind: '合成信号', ch: 13 },
    { id: 'samplerate', no: '07', name: 'SAMPLE RATE LAB', ja: '24 kHz と 48 kHz', kind: '合成信号', ch: 12 },
    { id: 'naturalness', no: '08', name: 'NATURALNESS LAB', ja: '台本読みと自発話', kind: '収録音声が必要', need: true, ch: 9 },
    { id: 'abx', no: '09', name: 'ABX LAB', ja: 'ABX 識別テスト', kind: '合成信号', ch: 16 },
    { id: 'annotation', no: '10', name: 'ANNOTATION LAB', ja: '評価の記録と書き出し', kind: '合成信号＋読み込んだ音声', ch: 17 }
  ];

  let opener = null;
  function openLab(id, from) {
    opener = from || document.activeElement;
    const lab = LABS.find((l) => l.id === id);
    const el = $('#lab'), body = $('#lab-body');
    $('#lab-title').innerHTML = lab ? `<span class="lab-no">LAB ${lab.no}</span>${esc(lab.name)}<small>${esc(lab.ja)}</small>` : '聴覚実験室<small>LISTENING LABS</small>';
    body.innerHTML = ''; body.scrollTop = 0;
    (RENDER[id] || RENDER.index)(body, lab);
    $('#lab-scrim').hidden = false; el.hidden = false;
    setTimeout(() => $('#lab-close').focus({ preventScroll: true }), 30);
    document.dispatchEvent(new CustomEvent('ve:lab', { detail: { open: true } }));
  }
  function closeLab() { stop(); $('#lab').hidden = true; $('#lab-scrim').hidden = true; if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true }); document.dispatchEvent(new CustomEvent('ve:lab', { detail: { open: false } })); }
  const isOpen = () => !!$('#lab') && !$('#lab').hidden;

  const pbtn = (id, label = STIM[id]?.label) => `<button type="button" class="play" data-play="${esc(id)}"><span class="ic" aria-hidden="true"></span>${esc(label)}</button>`;
  const condNote = (txt) => `<p class="cond"><b>条件</b>${txt}</p>`;
  const SAFE = '再生前に音量を小さめにしてから、少しずつ上げてください。長時間の連続試聴は聴覚疲労の原因になります。';
  const kindTag = (l) => `<span class="kind kind--${l.need ? 'need' : l.kind === '合成信号' || l.kind === 'Synthetic' ? 'syn' : 'mix'}">${esc(l.kind)}</span>`;

  const RENDER = {};
  RENDER.index = (b) => {
    b.innerHTML = `<p class="lab-lead">10の実験室は、合成信号で動くものと、人間の収録音声が必要なものに分かれます。合成信号は聴取の練習用であり、人間の音声の代わりにはなりません。</p>
      ${condNote(SAFE)}
      <ul class="lab-list">${LABS.map((l) => `<li><button type="button" data-lab="${l.id}"><span class="no">LAB ${l.no}</span><span class="nm">${esc(l.name)}</span><span class="ja">${esc(l.ja)}</span>${kindTag(l)}</button></li>`).join('')}</ul>
      <div class="vol-row"><label for="lab-vol">実験室の音量</label><input type="range" id="lab-vol" min="0.05" max="1" step="0.05" value="${A.vol}"><output id="lab-vol-out">${Math.round(A.vol * 100)}%</output></div>`;
  };

  // ---------- LAB 01 PITCH ----------
  RENDER.pitch = (b) => {
    const st = { cents: 20, base: 220, type: 'tone', n: 0, ok: 0, log: [] };
    b.innerHTML = `<p class="lab-lead">2つの音を続けて鳴らします。2つ目は1つ目より高いか低いかを答えてください。純音（1つの周波数だけの音）と、倍音を含む合成母音で、同じ差でも聞こえ方が変わるかを比べます。</p>
      ${condNote('差は「セント」で指定します（100セント＝半音、1セント＝半音の1/100）。合成母音は加算合成の近似で、人間の声ではありません。実際の発話のピッチ識別は、収録音声が揃った段階で追加します。' + SAFE)}
      <div class="ctl"><span class="lbl">音の種類</span><span class="seg" role="group" aria-label="音の種類"><button type="button" data-t="tone" aria-pressed="true">純音</button><button type="button" data-t="vowel" aria-pressed="false">合成母音</button></span></div>
      <div class="ctl"><span class="lbl">高さの差</span><span class="seg" role="group" aria-label="差">${[100, 50, 20, 10, 5].map((c) => `<button type="button" data-c="${c}" aria-pressed="${c === 20}">${c}¢</button>`).join('')}</span></div>
      <div class="trial"><button type="button" class="big" id="p-play">▶ 2音を鳴らす</button>
        <div class="ans"><button type="button" class="ansb" data-a="up" disabled>2つ目が高い</button><button type="button" class="ansb" data-a="down" disabled>2つ目が低い</button></div>
        <p class="fb" id="p-fb" aria-live="polite"></p></div>
      <p class="score" id="p-score">まだ回答はありません。</p>
      <details class="more"><summary>この結果の読み方</summary><p>ここでの正答数は、あなたの今の環境（機器・音量・集中度）での練習記録です。聴取能力の検定や、何らかの基準への合否を示すものではありません。純音の周波数弁別閾は条件によって変わり、中音域で約0.2〜0.5%程度という報告があります（Wier ほか 1977）。1%は約17セントです。</p></details>`;
    let cur = null;
    const seg = (sel, key) => b.querySelectorAll(sel).forEach((x) => x.addEventListener('click', () => { b.querySelectorAll(sel).forEach((y) => y.setAttribute('aria-pressed', String(y === x))); st[key] = key === 'cents' ? +x.dataset.c : x.dataset.t; }));
    seg('[data-t]', 'type'); seg('[data-c]', 'cents');
    const mk = (f) => (st.type === 'tone' ? tone(f, 0.6) : vowel({ v: 'a', sec: 0.6, f0: f / 1.8333 }));
    $('#p-play', b).addEventListener('click', async () => {
      const dir = Math.random() < 0.5 ? 'up' : 'down'; const base = st.base * Math.pow(2, (Math.random() * 6 - 3) / 12);
      const f2 = base * Math.pow(2, (dir === 'up' ? 1 : -1) * st.cents / 1200);
      cur = { dir, cents: st.cents, type: st.type };
      b.querySelectorAll('.ansb').forEach((x) => { x.disabled = true; }); $('#p-fb', b).textContent = '';
      await playData(concat(mk(base), silence(0.35), mk(f2)));
      b.querySelectorAll('.ansb').forEach((x) => { x.disabled = false; });
    });
    b.querySelectorAll('.ansb').forEach((x) => x.addEventListener('click', () => {
      if (!cur) return; const ok = x.dataset.a === cur.dir; st.n++; if (ok) st.ok++;
      st.log.push({ ...cur, answer: x.dataset.a, correct: ok, at: new Date().toLocaleString('ja-JP') }); store.set('pitch-log', st.log.slice(-200));
      $('#p-fb', b).textContent = ok ? '正解です。' : `違いました（2つ目は${cur.dir === 'up' ? '高い' : '低い'}音でした）。`;
      $('#p-score', b).textContent = `この回の記録：${st.n}試行中 ${st.ok}回正答（直前の試行：${cur.type === 'tone' ? '純音' : '合成母音'}・${cur.cents}セント。条件を変えた試行も合算しています）`;
      cur = null; b.querySelectorAll('.ansb').forEach((y) => { y.disabled = true; });
    }));
  };

  // ---------- LAB 02 PROSODY ----------
  RENDER.prosody = (b) => {
    b.innerHTML = `<p class="lab-lead">発話の速度・抑揚・間の違いを、まず模式音で聴き分けます。模式音は「母音の列」なので言葉の意味はありません。韻律だけを取り出して聴くための練習台です。</p>
      ${condNote('模式音はすべて合成信号です。実際の日本語の発話（同じ文を速度・抑揚・間・強調を変えて読んだもの）は収録台本 P-01〜P-08 で収録予定です。')}
      <h3>抑揚（F0 の動き）</h3><div class="plays">${pbtn('contour-rise')}${pbtn('contour-fall')}</div>
      <h3>2拍のアクセント型（模式）</h3><div class="plays">${pbtn('accent-hl')}${pbtn('accent-lh')}</div>
      <h3>速度</h3><div class="plays">${pbtn('rate-slow')}${pbtn('rate-fast')}</div>
      <h3>間の配置</h3><div class="plays">${pbtn('pause-even')}${pbtn('pause-group')}</div>
      <div class="task"><b>課題</b>「間：4拍＋4拍にまとめる」を聴き、どこで区切りを感じたかを、拍の番号（1〜8）で書き留めてください。区切りの手がかりが「無音の長さ」だけだったか、それ以外もあったかを確かめます（この模式音では、手がかりは無音の長さとわずかな F0 の下降だけです）。</div>
      ${recordedBlock('prosody')}`;
  };

  // ---------- 収録音声が必要な実験室（03・04・08）と、読み込みファイル ----------
  function recordedBlock(lab) {
    const recs = recFor(lab);
    if (recs.length) return `<h3>収録音声</h3><div class="plays">${recs.map((r) => `<button type="button" class="play" data-rec="${esc(r.file)}"><span class="ic" aria-hidden="true"></span>${esc(r.id)}</button>`).join('')}</div>`;
    return `<div class="missing"><b>収録音声：未収録</b><p>この実験に使う人間の音声は、まだ収録されていません。音のないボタンは置いていません。収録台本と仕様は、目次の「付録：音源収録台本」と配布資料 recording-script.md にあります。</p></div>`;
  }
  const FORMS = {
    emotion: { lead: '音声を聴き、あなたが知覚した感情と、その判断の根拠になった音の特徴を記録します。この実験室は「感情の正解」を判定しません。話し手が実際にどう感じていたかは、音声からは確定できないためです。',
      fields: [['知覚した感情（複数可）', 'multi', ['喜び', '悲しみ', '怒り', '恐れ', '驚き', '落ち着き', 'いらだち', '判断できない']], ['快―不快（Valence）', 'scale', ['不快', '中立', '快']], ['覚醒度（Arousal）', 'scale', ['低い', '中程度', '高い']], ['根拠にした特徴', 'multi', ['声の高さ', '高さの変化幅', '速さ', '大きさ', '声質（息っぽさ・緊張）', '間', '語の内容']], ['確信度', 'one', ['低', '中', '高']]] },
    intention: { lead: '同じ文が、どんな意図（質問・依頼・命令・共感・皮肉など）で言われたように聞こえるかを記録します。まず文脈なしで判断し、次に文脈を読んでから判断し直して、判断が変わるかを確かめます。',
      fields: [['文脈なしの判断', 'one', ['質問', '依頼', '命令', '共感', '皮肉', '判断できない']], ['文脈ありの判断', 'one', ['質問', '依頼', '命令', '共感', '皮肉', '判断できない']], ['観察した手がかり', 'multi', ['文末の上昇', '文末の下降', '強調された語', '速さの変化', '間', '声質']], ['確信度', 'one', ['低', '中', '高']]] },
    naturalness: { lead: '音声が自然に聞こえるかの主観評価と、収録条件（台本読みか自発話か）の正解ラベルを分けて扱います。正解ラベルは収録時に記録した条件で決まり、「自然に聞こえたかどうか」では決まりません。',
      fields: [['あなたの推定', 'one', ['台本読み', '自発話', '判断できない']], ['自然に聞こえた度合い', 'scale', ['不自然', 'どちらでもない', '自然']], ['手がかり', 'multi', ['フィラー（えー等）', '言い直し', '間の位置', '速さの揺れ', '抑揚の均一さ', '語の選び方']], ['確信度', 'one', ['低', '中', '高']]] }
  };
  function formHtml(lab) {
    const f = FORMS[lab]; let k = 0;
    return f.fields.map(([label, type, opts]) => { const nm = `${lab}-f${k++}`; const input = type === 'multi' ? 'checkbox' : 'radio';
      return `<fieldset class="fld"><legend>${esc(label)}</legend><div class="opts">${opts.map((o, i) => `<label><input type="${input}" name="${nm}" value="${esc(o)}">${esc(o)}</label>`).join('')}</div></fieldset>`; }).join('');
  }
  function fileBlock(lab) {
    return `<div class="file-in"><label class="filebtn">自分の音声ファイルを読み込む<input type="file" accept="audio/*" data-file="${lab}"></label><span class="fname" id="${lab}-fname">ファイル未選択（端末の中だけで再生し、どこにも送信しません）</span><button type="button" class="play" id="${lab}-fplay" disabled><span class="ic" aria-hidden="true"></span>読み込んだ音声を再生</button></div>`;
  }
  ['emotion', 'intention', 'naturalness'].forEach((lab) => {
    RENDER[lab] = (b) => {
      b.innerHTML = `<p class="lab-lead">${esc(FORMS[lab].lead)}</p>${recordedBlock(lab)}
        <h3>自分の収録音声で試す</h3>${fileBlock(lab)}
        ${lab === 'intention' ? '<div class="ctx"><button type="button" id="ctx-toggle" aria-expanded="false">文脈を表示する</button><p id="ctx-text" hidden>文脈の例：（収録音源ごとに台本で指定。読み込んだ音声の場合は、自分で文脈をメモしてから判断を記録してください）</p></div>' : ''}
        ${lab === 'naturalness' ? '<fieldset class="fld"><legend>収録条件（正解ラベル）— 収録した人が記入</legend><div class="opts"><label><input type="radio" name="nat-truth" value="台本読み">台本読み</label><label><input type="radio" name="nat-truth" value="自発話">自発話</label><label><input type="radio" name="nat-truth" value="不明">不明</label></div></fieldset>' : ''}
        <form class="rec-form" id="${lab}-form">${formHtml(lab)}<label class="txt">判断の根拠（観察したこと）<textarea rows="3" id="${lab}-why" placeholder="例：文末で声が上がり、最後の語が長く伸びていた"></textarea></label>
        <div class="row-btns"><button type="submit" class="big">この判断を記録</button></div></form>
        <p class="score" id="${lab}-count"></p>`;
      const log = store.get(lab + '-log', []);
      const cnt = () => { $('#' + lab + '-count', b).textContent = log.length ? `この端末に ${log.length} 件の記録があります（ANNOTATION LAB から書き出せます）。` : ''; };
      cnt();
      const t = $('#ctx-toggle', b); if (t) t.addEventListener('click', () => { const on = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', String(on)); $('#ctx-text', b).hidden = !on; t.textContent = on ? '文脈を隠す' : '文脈を表示する'; });
      $('#' + lab + '-form', b).addEventListener('submit', (e) => {
        e.preventDefault(); const fd = new FormData(e.target); const rec = { lab, file: A.extName || '', at: new Date().toLocaleString('ja-JP') };
        FORMS[lab].fields.forEach(([label], i) => { rec[label] = fd.getAll(`${lab}-f${i}`).join(' / '); });
        if (lab === 'naturalness') rec['収録条件（正解ラベル）'] = (b.querySelector('[name="nat-truth"]:checked') || {}).value || '';
        rec['判断の根拠'] = $('#' + lab + '-why', b).value.trim();
        log.push(rec); store.set(lab + '-log', log); cnt(); toast('記録しました'); e.target.reset();
      });
    };
  });

  // ---------- LAB 05 NOISE ----------
  RENDER.noise = (b) => {
    b.innerHTML = `<p class="lab-lead">同じ合成音声（模式的な「さ・い・お」）に、ピンク雑音を段階的に加えます。雑音が「聞こえ始める」点と、「気になり始める」点は同じではありません。2つを分けて書き留めてください。</p>
      ${condNote('SNR は信号区間全体の RMS を基準に、この画面のプログラムが計算して混ぜています（ピンク雑音、乱数の種は固定）。各条件の全体の大きさはそろえていないため、雑音が多いほど少し大きく聞こえます。' + SAFE)}
      <div class="plays">${pbtn('clean')}${pbtn('snr-40')}${pbtn('snr-30')}${pbtn('snr-20')}${pbtn('snr-10')}</div>
      <div class="figbox"><canvas class="cv" id="n-cv" aria-label="選んだ条件の波形"></canvas><p class="cap">波形（合成信号から計算）：最後に再生した条件</p></div>
      <div class="task"><b>課題</b>①雑音の存在に気づいた最初の条件、②雑音が評価に影響すると判断した最初の条件、を書き留め、①と②の間で何が変わったかを言葉にしてください。</div>`;
    b.addEventListener('ve:played', (e) => { const id = e.detail; if (/^(clean|snr-)/.test(id)) drawWave($('#n-cv', b), get(id)); });
    requestAnimationFrame(() => drawWave($('#n-cv', b), get('clean')));
  };

  // ---------- LAB 06 SIBILANCE & TRANSIENT ----------
  RENDER.sibilance = (b) => {
    b.innerHTML = `<p class="lab-lead">歯擦音（サ行などの「シー」という成分）、破裂音の低い衝撃、クリック、音切れ、クリッピングを聴き、スペクトログラムや波形の上でどこに現れるかを対応づけます。</p>
      ${condNote('すべて合成信号です。歯擦音は約 4〜12 kHz を中心とする帯域雑音で近似しています。実際の /s/ の音響特性は話者・母音環境・マイク位置によって大きく変わります。' + SAFE)}
      <h3>歯擦音の強さ</h3><div class="plays">${pbtn('sib-0')}${pbtn('sib-6')}${pbtn('sib-12')}</div>
      <h3>破裂・過渡音・音切れ</h3><div class="plays">${pbtn('plos-0')}${pbtn('plos-1')}${pbtn('click')}${pbtn('dropout')}</div>
      <h3>クリッピング</h3><div class="plays">${pbtn('clip-0')}${pbtn('clip-1')}${pbtn('clip-2')}</div>
      <div class="figbox"><canvas class="cv tall" id="s-sg" aria-label="スペクトログラム"></canvas><p class="cap" id="s-cap">スペクトログラム（合成信号から計算）：横が時間、縦が周波数、濃いほど強い</p></div>
      <div class="figbox"><canvas class="cv" id="s-wv" aria-label="波形"></canvas><p class="cap">波形（同上）</p></div>
      <p class="meter" id="s-m"></p>`;
    const show = (id) => { const x = get(id); drawSpectrogram($('#s-sg', b), x, { fmax: 16000 }); drawWave($('#s-wv', b), x); const m = metrics(x); $('#s-m', b).textContent = `${STIM[id].label}：ピーク ${m.peakDb.toFixed(1)} dBFS ／ RMS ${m.rmsDb.toFixed(1)} dBFS ／ 波高率 ${m.crest.toFixed(1)} dB ／ 平坦区間 ${m.flat} か所（計算値）`; };
    b.addEventListener('ve:played', (e) => { if (STIM[e.detail] && /^(sib|plos|click|dropout|clip)/.test(e.detail)) show(e.detail); });
    requestAnimationFrame(() => show('sib-12'));
  };

  // ---------- LAB 07 SAMPLE RATE ----------
  RENDER.samplerate = (b) => {
    b.innerHTML = `<p class="lab-lead">同じマスター音源から作った「48 kHz 条件」と「24 kHz 相当」を比べます。ここで比べているのは、主に「約11〜12 kHz より上の成分があるかないか」です。</p>
      ${condNote('マスター：48 kHz で合成した「さ・さ」（歯擦音は 4.5 kHz 以上の雑音で、20 kHz 近くまで成分を持つ）。24 kHz 相当：511タップの窓関数法 FIR（Blackman 窓）で 11 kHz 付近から上を除去したもの。24 kHz に変換したときのアンチエイリアシング処理を、48 kHz のまま再現した形で、ブラウザの間引き・補間の品質に結果が左右されないようにしています。両者は RMS をそろえています。')}
      <div class="plays">${pbtn('sr-48')}${pbtn('sr-24')}</div>
      <div class="figbox"><canvas class="cv tall" id="sr-sg" aria-label="スペクトログラム"></canvas><p class="cap" id="sr-cap">スペクトログラム（合成信号から計算）。点線は 11 kHz。</p></div>
      <div class="warn"><b>差が聞こえなくても、異常ではありません。</b>
        <ul><li>高い周波数の聞こえは年齢とともに低下しやすく、個人差も大きい（ISO 7029）。</li>
        <li>再生機器（ヘッドホン・DAC）の高域特性で差が消えることがある。</li>
        <li>ブラウザや OS は内部で出力レート（例：44.1 kHz や 48 kHz）に変換して鳴らす。この端末の出力レート：<b id="sr-rate">—</b></li>
        <li>人の声のエネルギーの多くは低い帯域にあり、母音中心の発話では差が出にくい。差が出やすいのは歯擦音や息の成分。</li></ul>
        <p>つまり「サンプリング周波数が違えば必ず聞き分けられる」わけではありません。条件をそろえて、二重盲検の ABX で確かめるのが確実です（LAB 09 に同じ組み合わせがあります）。</p></div>
      <h3>自分の高域の聞こえを確かめる（任意）</h3>
      <p class="small">音量を十分に下げてから鳴らしてください。聞こえなくても無理に音量を上げないでください。</p>
      <div class="plays">${pbtn('hf-12')}${pbtn('hf-14')}${pbtn('hf-16')}</div>`;
    const c = ctx(); $('#sr-rate', b).textContent = c ? c.sampleRate.toLocaleString() + ' Hz' : '取得できません';
    const show = (id) => drawSpectrogram($('#sr-sg', b), get(id), { fmax: 24000, line: [11000] });
    b.addEventListener('ve:played', (e) => { if (/^sr-/.test(e.detail)) { show(e.detail); $('#sr-cap', b).textContent = `スペクトログラム（合成信号から計算）：${STIM[e.detail].label}。点線は 11 kHz。`; } });
    requestAnimationFrame(() => show('sr-48'));
  };

  // ---------- LAB 09 ABX ----------
  const ABX_SETS = {
    pitch5: { label: '合成母音 F0 差 5セント', a: () => vowel({ v: 'a', sec: 0.7, f0: 130 }), b: () => vowel({ v: 'a', sec: 0.7, f0: 130 * Math.pow(2, 5 / 1200) }) },
    pitch2: { label: '合成母音 F0 差 2セント', a: () => vowel({ v: 'a', sec: 0.7, f0: 130 }), b: () => vowel({ v: 'a', sec: 0.7, f0: 130 * Math.pow(2, 2 / 1200) }) },
    snr: { label: '雑音 SNR 40 dB と 30 dB', a: () => get('snr-40'), b: () => get('snr-30') },
    clip: { label: 'クリッピングなし と 軽いクリッピング', a: () => get('clip-0'), b: () => get('clip-1') },
    sr: { label: '48 kHz 条件 と 24 kHz 相当', a: () => get('sr-48'), b: () => get('sr-24') }
  };
  function binomP(k, n) { let p = 0; const lf = (m) => { let s = 0; for (let i = 2; i <= m; i++) s += Math.log(i); return s; }; for (let i = k; i <= n; i++) p += Math.exp(lf(n) - lf(i) - lf(n - i) - n * Math.LN2); return Math.min(1, p); }
  RENDER.abx = (b) => {
    const st = { set: 'clip', trials: 16, i: 0, x: null, hist: [], A: null, B: null, run: false };
    b.innerHTML = `<p class="lab-lead">A と B は条件の違う音です。X は毎回ランダムに A か B のどちらかと同じ音になります。X がどちらと同じかを答えてください。何度聴き直しても構いません。</p>
      ${condNote('X の割り当ては試行ごとに乱数で決まり、答えるまで表示されません（二重盲検に近い形：出題者も答えを知らない状態で、画面だけが記録します）。A と B の大きさは RMS でそろえています。当て推量でも 1/2 の確率で当たるため、正答率だけでなく「偶然でこの成績以上になる確率」も表示します。')}
      <div class="ctl"><label for="abx-set" class="lbl">比べる組</label><select id="abx-set">${Object.entries(ABX_SETS).map(([k, v]) => `<option value="${k}" ${k === st.set ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select></div>
      <div class="ctl"><label for="abx-n" class="lbl">試行回数</label><select id="abx-n">${[10, 16, 20, 30].map((n) => `<option ${n === 16 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="row-btns"><button type="button" class="big" id="abx-start">テストを始める</button></div>
      <div class="abx" id="abx-run" hidden>
        <p class="prog" id="abx-prog"></p>
        <div class="abx-btns"><button type="button" class="play" data-abx="A"><span class="ic"></span>A</button><button type="button" class="play" data-abx="B"><span class="ic"></span>B</button><button type="button" class="play" data-abx="X"><span class="ic"></span>X</button></div>
        <div class="ans"><button type="button" class="ansb" data-x="A">X は A</button><button type="button" class="ansb" data-x="B">X は B</button></div>
      </div>
      <div id="abx-res" aria-live="polite"></div>
      <h3>回答履歴（この端末に保存）</h3><div id="abx-hist"></div>
      <div class="row-btns"><button type="button" id="abx-exp">履歴を JSON で書き出す</button><button type="button" id="abx-clear" class="ghost">履歴を消す</button></div>`;
    const sessions = store.get('abx-sessions', []);
    const renderHist = () => { $('#abx-hist', b).innerHTML = sessions.length ? `<table class="tbl"><thead><tr><th>日時</th><th>組</th><th>正答</th><th>偶然以上の確率</th></tr></thead><tbody>${sessions.slice().reverse().map((s) => `<tr><td>${esc(s.at)}</td><td>${esc(s.label)}</td><td class="num">${s.correct}/${s.n}</td><td class="num">${s.p < 0.001 ? '< 0.001' : s.p.toFixed(3)}</td></tr>`).join('')}</tbody></table>` : '<p class="small">まだ記録はありません。</p>'; };
    renderHist();
    const next = () => { st.x = Math.random() < 0.5 ? 'A' : 'B'; $('#abx-prog', b).textContent = `試行 ${st.i + 1} / ${st.trials}`; };
    $('#abx-start', b).addEventListener('click', () => {
      st.set = $('#abx-set', b).value; st.trials = +$('#abx-n', b).value; st.i = 0; st.hist = [];
      const s = ABX_SETS[st.set]; st.A = setRms(Float32Array.from(s.a()), -20); st.B = setRms(Float32Array.from(s.b()), -20);
      $('#abx-run', b).hidden = false; $('#abx-res', b).innerHTML = ''; next();
    });
    b.querySelectorAll('[data-abx]').forEach((x) => x.addEventListener('click', () => { const k = x.dataset.abx; const d = k === 'A' ? st.A : k === 'B' ? st.B : (st.x === 'A' ? st.A : st.B); if (A.playingBtn === x) { stop(); return; } playData(d, FS, x); }));
    b.querySelectorAll('[data-x]').forEach((x) => x.addEventListener('click', () => {
      if (!st.x) return; stop(); st.hist.push({ trial: st.i + 1, x: st.x, answer: x.dataset.x, correct: st.x === x.dataset.x }); st.i++;
      if (st.i < st.trials) { next(); return; }
      const correct = st.hist.filter((h) => h.correct).length, p = binomP(correct, st.trials);
      const ses = { at: new Date().toLocaleString('ja-JP'), set: st.set, label: ABX_SETS[st.set].label, n: st.trials, correct, p, trials: st.hist };
      sessions.push(ses); store.set('abx-sessions', sessions.slice(-50)); st.x = null; $('#abx-run', b).hidden = true;
      $('#abx-res', b).innerHTML = `<div class="result"><b>${correct} / ${st.trials} 正答</b><p>当て推量だけでこの成績以上になる確率（片側二項検定）：${p < 0.001 ? '0.001 未満' : p.toFixed(3)}。この値が小さいほど「偶然ではなさそう」と言えますが、1回のテストだけで聴取能力を結論づけることはできません。日を変えて繰り返し、条件（機器・音量）を記録してください。</p></div>`;
      renderHist();
    }));
    $('#abx-exp', b).addEventListener('click', () => exportText('abx-history.json', JSON.stringify(sessions, null, 2), 'application/json'));
    $('#abx-clear', b).addEventListener('click', () => { if (!sessions.length) return; sessions.length = 0; store.set('abx-sessions', []); renderHist(); toast('履歴を消しました'); });
  };

  // ---------- LAB 10 ANNOTATION ----------
  const AXES = ['音響的忠実度', '明瞭度', '韻律の適切性', '感情表現の適合性', '意図の伝達', '発話の自然さ', '指示への適合性'];
  const ISSUE = ['雑音', 'クリッピング', '歯擦音', '破裂音（ポップ）', 'クリック・過渡音', '音切れ', '残響', '不自然なノイズ除去', '誤読', '脱落', '追加', 'その他'];
  RENDER.annotation = (b) => {
    const recs = store.get('annotations', []);
    const samples = ['pair-a', 'pair-b', 'clean', 'snr-20', 'clip-1', 'click', 'dropout', 'sib-12'];
    b.innerHTML = `<p class="lab-lead">音声を聴き、評価軸・得点・問題ラベル・タイムスタンプ・判断根拠・確信度を記録します。評価コメントは「観察」「評価への影響」「改善提案」に分けて書きます。</p>
      ${condNote('用意してある音は合成信号です。自分の収録音声を読み込んで評価することもできます（端末の中だけで処理し、送信しません）。記録はこの端末のブラウザに保存されます。')}
      <div class="ctl"><label for="an-s" class="lbl">音声</label><select id="an-s">${samples.map((s) => `<option value="${s}">${esc(s)}：${esc(STIM[s].label)}</option>`).join('')}<option value="__file">読み込んだファイル</option></select></div>
      ${fileBlock('annotation')}
      <div class="trial"><button type="button" class="play" id="an-play"><span class="ic"></span>再生／停止</button><button type="button" id="an-ts">いまの位置で時刻を打つ</button><span class="ts" id="an-ts-out">時刻：—</span></div>
      <form id="an-form" class="rec-form">
        <div class="ctl"><label for="an-axis" class="lbl">評価軸</label><select id="an-axis">${AXES.map((a) => `<option>${a}</option>`).join('')}</select></div>
        <fieldset class="fld"><legend>得点（1〜5）または評価不能</legend><div class="opts">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="an-score" value="${n}">${n}</label>`).join('')}<label><input type="radio" name="an-score" value="N/A">評価不能</label></div></fieldset>
        <fieldset class="fld"><legend>問題ラベル（複数可）</legend><div class="opts">${ISSUE.map((x) => `<label><input type="checkbox" name="an-issue" value="${x}">${x}</label>`).join('')}</div></fieldset>
        <div class="ctl"><label for="an-t" class="lbl">タイムスタンプ（秒）</label><input id="an-t" inputmode="decimal" placeholder="例 0.62"></div>
        <label class="txt">観察（Observation）<textarea id="an-o" rows="2" placeholder="例：0.62 秒付近に短いクリック音がある"></textarea></label>
        <label class="txt">評価への影響（Assessment）<textarea id="an-a" rows="2" placeholder="例：内容の理解は妨げないが、品質の印象を下げる"></textarea></label>
        <label class="txt">改善提案（Recommendation）<textarea id="an-r" rows="2" placeholder="例：編集点の処理を見直す"></textarea></label>
        <fieldset class="fld"><legend>確信度</legend><div class="opts">${['低', '中', '高'].map((x) => `<label><input type="radio" name="an-conf" value="${x}">${x}</label>`).join('')}</div></fieldset>
        <label class="chk"><input type="checkbox" id="an-hold">評価を保留する（理由を観察欄に書く）</label>
        <div class="row-btns"><button type="submit" class="big">記録する</button></div>
      </form>
      <h3>記録一覧</h3><div id="an-list"></div>
      <div class="row-btns"><button type="button" id="an-csv">CSV で書き出す</button><button type="button" id="an-json">JSON で書き出す</button><button type="button" id="an-all">他の実験室の記録も含めて JSON</button><button type="button" class="ghost" id="an-clear">記録を消す</button></div>
      <div id="exp-out"></div>`;
    const list = () => { $('#an-list', b).innerHTML = recs.length ? `<table class="tbl"><thead><tr><th>音声</th><th>軸</th><th>点</th><th>時刻</th><th>ラベル</th><th>確信</th></tr></thead><tbody>${recs.map((r) => `<tr><td>${esc(r.sample)}</td><td>${esc(r.axis)}</td><td class="num">${esc(r.score)}</td><td class="num">${esc(r.timestamp_s)}</td><td>${esc(r.issues)}</td><td>${esc(r.confidence)}${r.on_hold ? '・保留' : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="small">まだ記録はありません。</p>'; };
    list();
    const cur = () => $('#an-s', b).value;
    $('#an-play', b).addEventListener('click', (e) => { const btn = e.currentTarget; if (cur() === '__file') { if (!playExt('annotation', btn)) toast('先にファイルを読み込んでください'); } else play(cur(), btn); });
    $('#an-ts', b).addEventListener('click', () => { const p = nowPos(); if (p == null) { toast('再生中に押してください'); return; } $('#an-t', b).value = p.toFixed(2); $('#an-ts-out', b).textContent = '時刻：' + p.toFixed(2) + ' 秒'; });
    $('#an-form', b).addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target; const score = (f.querySelector('[name="an-score"]:checked') || {}).value || '';
      const hold = $('#an-hold', b).checked;
      if (!score && !hold) { toast('得点か「評価不能」、または保留を選んでください'); return; }
      const t = $('#an-t', b).value.trim();
      if (t && !/^\d+(\.\d+)?$/.test(t)) { toast('タイムスタンプは秒の数値で入力してください'); return; }
      recs.push({ id: 'A' + String(recs.length + 1).padStart(4, '0'), sample: cur() === '__file' ? (A.extName || 'file') : cur(), sample_kind: cur() === '__file' ? 'user_file' : 'synthetic', axis: $('#an-axis', b).value, score, issues: [...f.querySelectorAll('[name="an-issue"]:checked')].map((x) => x.value).join('|'), timestamp_s: t, observation: $('#an-o', b).value.trim(), assessment: $('#an-a', b).value.trim(), recommendation: $('#an-r', b).value.trim(), confidence: (f.querySelector('[name="an-conf"]:checked') || {}).value || '', on_hold: hold, annotator: 'self', created_at: new Date().toLocaleString('ja-JP'), guideline_version: 'JSEG v0.1' });
      store.set('annotations', recs); list(); f.reset(); toast('記録しました');
    });
    const cols = ['id', 'sample', 'sample_kind', 'axis', 'score', 'issues', 'timestamp_s', 'observation', 'assessment', 'recommendation', 'confidence', 'on_hold', 'annotator', 'created_at', 'guideline_version'];
    const csvCell = (v) => { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    $('#an-csv', b).addEventListener('click', () => exportText('annotations.csv', '﻿' + [cols.join(','), ...recs.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\r\n'), 'text/csv'));
    $('#an-json', b).addEventListener('click', () => exportText('annotations.json', JSON.stringify({ schema: 've-annotation/0.1', guideline: 'Japanese Speech Evaluation Guideline v0.1', records: recs }, null, 2), 'application/json'));
    $('#an-all', b).addEventListener('click', () => exportText('all-lab-records.json', JSON.stringify({ annotations: recs, emotion: store.get('emotion-log', []), intention: store.get('intention-log', []), naturalness: store.get('naturalness-log', []), abx: store.get('abx-sessions', []), pitch: store.get('pitch-log', []) }, null, 2), 'application/json'));
    $('#an-clear', b).addEventListener('click', () => { if (!recs.length) return; if ($('#an-clear', b).dataset.confirm !== '1') { $('#an-clear', b).dataset.confirm = '1'; $('#an-clear', b).textContent = 'もう一度押すと消えます'; return; } recs.length = 0; store.set('annotations', []); list(); $('#an-clear', b).dataset.confirm = ''; $('#an-clear', b).textContent = '記録を消す'; toast('記録を消しました'); });
  };

  /* 書き出し：ダウンロードを試み、できない環境（埋め込み表示など）では本文を表示してコピーできるようにする */
  function exportText(name, text, type) {
    let ok = false;
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); ok = true; } catch (e) { ok = false; }
    const out = $('#exp-out') || (() => { const d = document.createElement('div'); d.id = 'exp-out'; $('#lab-body').appendChild(d); return d; })();
    out.innerHTML = `<div class="exp"><p>${esc(name)}　${ok ? '保存を試みました。保存されない表示環境では、下の内容をコピーして保存してください。' : '下の内容をコピーして保存してください。'}</p><textarea readonly rows="8" id="exp-ta"></textarea><button type="button" id="exp-copy">内容をコピー</button></div>`;
    $('#exp-ta').value = text;
    $('#exp-copy').onclick = async () => { try { await navigator.clipboard.writeText(text); toast('コピーしました'); } catch (e) { $('#exp-ta').select(); toast('選択しました。長押しでコピーしてください'); } };
    out.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- 配線 ---------- */
  function wire() {
    // 本の紙面・実験室の再生ボタン
    document.addEventListener('click', (e) => {
      const p = e.target.closest('[data-play]');
      if (p) { e.stopPropagation(); const id = p.dataset.play; const pr = play(id, p); const host = p.closest('#lab-body'); if (pr && host) host.dispatchEvent(new CustomEvent('ve:played', { detail: id })); return; }
      const r = e.target.closest('[data-rec]');
      if (r) { e.stopPropagation(); const c = ctx(); if (!c) return; fetch(r.dataset.rec).then((x) => x.arrayBuffer()).then((ab) => c.decodeAudioData(ab)).then((buf) => playDecoded(buf, r)).catch(() => toast('音声ファイルを読み込めませんでした')); return; }
      const l = e.target.closest('[data-lab]');
      if (l) { e.stopPropagation(); openLab(l.dataset.lab, l); }
    }, true);
    document.addEventListener('input', (e) => { if (e.target.id === 'lab-vol') { A.vol = +e.target.value; store.set('vol', A.vol); if (A.gain) A.gain.gain.value = A.vol; const o = $('#lab-vol-out'); if (o) o.textContent = Math.round(A.vol * 100) + '%'; } });
    document.addEventListener('change', (e) => {
      const f = e.target.closest('input[data-file]'); if (!f || !f.files[0]) return; const lab = f.dataset.file, file = f.files[0]; const c = ctx(); if (!c) return;
      file.arrayBuffer().then((ab) => c.decodeAudioData(ab)).then((buf) => { A.ext.set(lab, { buffer: buf }); A.extName = file.name; const n = $('#' + lab + '-fname'); if (n) n.textContent = `${file.name}（${buf.duration.toFixed(2)} 秒・${buf.sampleRate} Hz・${buf.numberOfChannels}ch）`; const pb = $('#' + lab + '-fplay'); if (pb) { pb.disabled = false; pb.onclick = () => playExt(lab, pb); } if (lab === 'annotation') { const s = $('#an-s'); if (s) s.value = '__file'; } })
        .catch(() => toast('このファイルは再生できない形式でした'));
    });
    if (!$('#lab')) return; // 実験室の作業台がないページ（ポートフォリオなど）では再生と図だけを使う
    $('#lab-close').addEventListener('click', closeLab);
    $('#lab-scrim').addEventListener('click', closeLab);
    $('#lab-home').addEventListener('click', () => openLab('index'));
    document.addEventListener('keydown', (e) => { if (!isOpen()) return; if (e.key === 'Escape') { e.preventDefault(); closeLab(); } e.stopPropagation(); }, true);
  }

  window.VE = { LABS, STIM, FORMS, ABX_SETS, play, stop, openLab, closeLab, isOpen, drawFigs, get, metrics, spectrum, FS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
