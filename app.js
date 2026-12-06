/* VOICE EVALUATION — app.js
   『人間語辞典』の製本システム（StPageFlip・紙面の比率組版・紙束の厚み・めくり音・パネル）を土台に、
   五十音の辞典構造を「部・章・見開き（左：概念／右：聴取と演習）」の教科書構造に組み替えたもの。
   本文は book.json だけで完結する。図は figures（模式図）と labs.js（合成信号から計算）が描く。 */
(() => {
  'use strict';

  const store = {
    get(k, d) { try { const v = localStorage.getItem('ve:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ve:' + k, JSON.stringify(v)); } catch (e) { /* 保存不可でも読書は続ける */ } }
  };
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = (h) => String(h ?? '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ');
  const mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const ROMAN = ['', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'];
  const LANG = document.documentElement.lang === 'en' ? 'en' : 'ja';
  const tr = (ja, en) => (LANG === 'en' ? en : ja);
  const chLabel = (n) => (LANG === 'en' ? `Chapter ${n}` : `第${n}章`);

  const S = {
    D: null, pages: [], byId: new Map(), chFirst: new Map(),
    pf: null, current: 0, flipState: 'read', orientation: 'landscape',
    favs: new Set(store.get('favs', [])),
    sound: store.get('sound', true),
    speed: store.get('speed', mqReduce.matches ? 'fast' : 'normal'),
    calm: store.get('calm', mqReduce.matches),
    large: store.get('large', false),
    panel: null, opener: null
  };
  const SPEEDS = { slow: 1150, normal: 780, fast: 460 };
  const PAGE_W = 500, PAGE_H = 707, MIN_W = 260, MAX_W = 520;
  const EDGE = 9;

  /* =========================================================
     図（模式図）— SVG はページ幅に合わせて伸縮する
     ========================================================= */
  const C = { teal: '#122A2D', ivory: '#F7F5ED', sage: '#8BAFA5', graph: '#263438', bronze: '#B79560', mute: '#6B7A7C' };
  const svg = (vb, inner, label) => `<svg class="fig-svg" viewBox="${vb}" role="img" aria-label="${esc(label)}" font-family="'IBM Plex Sans','Noto Sans JP',sans-serif">${inner}</svg>`;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 13}" fill="${o.fill || C.graph}" text-anchor="${o.anchor || 'start'}" font-weight="${o.weight || 500}">${esc(s)}</text>`;
  const FIG = {
    layers() {
      const L = LANG === 'en' ? [['5', 'EVALUATIVE', 'Evaluation', 'rating · labelling · QA'], ['4', 'COMMUNICATIVE', 'Communication', 'intent · naturalness · context'], ['3', 'EXPRESSIVE', 'Expression', 'prosody · emotion'], ['2', 'PERCEPTUAL', 'Perception', 'how it sounds to a listener'], ['1', 'PHYSICAL', 'Physical', 'measurable acoustics']] : [['5', 'EVALUATIVE', '評価', '分類・採点・品質保証'], ['4', 'COMMUNICATIVE', '伝達', '意図・自然さ・文脈'], ['3', 'EXPRESSIVE', '表現', '韻律・感情'], ['2', 'PERCEPTUAL', '知覚', '人の耳にどう聞こえるか'], ['1', 'PHYSICAL', '物理', '測れる音響特性']];
      return svg('0 0 400 250', L.map(([n, en, ja, d], i) => { const y = 8 + i * 47, w = 300 + i * 22, x = (400 - w) / 2; const fill = [C.teal, '#24464A', '#3E6A68', C.sage, '#C9D8D2'][i]; const fg = i < 3 ? C.ivory : C.teal;
        return `<rect x="${x}" y="${y}" width="${w}" height="40" rx="4" fill="${fill}"/>${T(x + 12, y + 25, n, { fill: C.bronze, size: 16, weight: 700 })}${T(x + 34, y + 18, en, { fill: fg, size: 10, weight: 600 })}${T(x + 34, y + 33, ja, { fill: fg, size: 13, weight: 700 })}${T(x + w - 10, y + 26, d, { fill: fg, size: 11.5, anchor: 'end' })}`; }).join(''), tr('5層の教育用モデル。下から物理、知覚、表現、伝達、評価', 'Five-layer teaching model: physical, perceptual, expressive, communicative, evaluative'));
    },
    wave() {
      let p = ''; for (let i = 0; i <= 360; i++) { const x = 20 + i, y = 80 - 50 * Math.sin(i / 360 * 4 * Math.PI); p += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
      return svg('0 0 400 170', `<line x1="20" y1="80" x2="385" y2="80" stroke="${C.mute}" stroke-width=".8"/><line x1="20" y1="20" x2="20" y2="140" stroke="${C.mute}" stroke-width=".8"/>
        <path d="${p}" fill="none" stroke="${C.teal}" stroke-width="2.2"/>
        <line x1="65" y1="22" x2="245" y2="22" stroke="${C.bronze}" stroke-width="1.4"/><line x1="65" y1="17" x2="65" y2="27" stroke="${C.bronze}"/><line x1="245" y1="17" x2="245" y2="27" stroke="${C.bronze}"/>${T(155, 14, tr('周期（1回の振動の時間）', 'Period (time of one cycle)'), { anchor: 'middle', size: 11.5, fill: '#7a5f33' })}
        <line x1="380" y1="80" x2="380" y2="30" stroke="${C.bronze}" stroke-width="1.4"/><line x1="375" y1="30" x2="385" y2="30" stroke="${C.bronze}"/>${T(372, 60, tr('振幅', 'Amplitude'), { anchor: 'end', size: 11.5, fill: '#7a5f33' })}
        ${T(385, 96, tr('時間 →', 'Time →'), { anchor: 'end', size: 11, fill: C.mute })}${T(26, 156, tr('周波数＝1秒あたりの周期の数（Hz）', 'Frequency = cycles per second (Hz)'), { size: 11.5 })}`, tr('正弦波の周期と振幅', 'Period and amplitude of a sine wave'));
    },
    ear() {
      const box = (x, w, t, s, f) => `<rect x="${x}" y="40" width="${w}" height="62" rx="6" fill="${f}" stroke="${C.teal}" stroke-width="1"/>${T(x + w / 2, 66, t, { anchor: 'middle', size: 13, weight: 700, fill: f === C.teal ? C.ivory : C.teal })}${T(x + w / 2, 86, s, { anchor: 'middle', size: 10.5, fill: f === C.teal ? C.ivory : C.graph })}`;
      const arr = (x) => `<path d="M${x} 71 l12 0 m-5 -5 l5 5 l-5 5" stroke="${C.bronze}" stroke-width="1.8" fill="none"/>`;
      return svg('0 0 400 150', `${box(4, 82, tr('外耳', 'Outer ear'), tr('集める・導く', 'collects'), '#E4ECE8')}${arr(89)}${box(104, 82, tr('中耳', 'Middle ear'), tr('鼓膜・耳小骨', 'drum · ossicles'), '#D3E1DC')}${arr(189)}${box(204, 88, tr('内耳（蝸牛）', 'Cochlea'), tr('周波数ごとに分解', 'splits by frequency'), C.sage)}${arr(295)}${box(310, 86, tr('聴神経・脳', 'Nerve · brain'), tr('知覚・判断', 'percept · judgment'), C.teal)}
        ${T(200, 130, tr('物理的な音 → 神経の信号 → 知覚（聞こえ方）', 'physical sound → nerve signals → percept'), { anchor: 'middle', size: 11.5, fill: C.mute })}`, tr('外耳から脳までの聴覚の経路', 'Auditory pathway from outer ear to brain'));
    },
    sourcefilter() {
      const bars = (x0, fn) => { let s = ''; for (let k = 1; k <= 14; k++) { const h = fn(k); s += `<line x1="${x0 + k * 7}" y1="110" x2="${x0 + k * 7}" y2="${110 - h}" stroke="${C.teal}" stroke-width="2.4"/>`; } return s; };
      const env = (k) => { const f = k * 0.12; return 18 + 62 * Math.exp(-((f - 0.75) ** 2) / 0.05) + 42 * Math.exp(-((f - 1.25) ** 2) / 0.05); };
      let curve = ''; for (let i = 0; i <= 100; i++) { const k = i / 100 * 14 + 0.5; curve += (i ? 'L' : 'M') + (150 + k * 7).toFixed(1) + ' ' + (110 - env(k)).toFixed(1); }
      return svg('0 0 400 150', `${T(55, 16, tr('音源（声帯）', 'Source (vocal folds)'), { anchor: 'middle', size: 12, weight: 700 })}${bars(0, (k) => 86 / Math.sqrt(k))}${T(55, 130, tr('倍音が並ぶ', 'harmonics'), { anchor: 'middle', size: 10.5, fill: C.mute })}
        ${T(122, 70, '×', { anchor: 'middle', size: 22, fill: C.bronze, weight: 700 })}
        ${T(205, 16, tr('フィルタ（声道）', 'Filter (vocal tract)'), { anchor: 'middle', size: 12, weight: 700 })}<path d="${curve}" fill="none" stroke="${C.bronze}" stroke-width="2.2"/>${T(205, 130, tr('共鳴＝フォルマント', 'resonances = formants'), { anchor: 'middle', size: 10.5, fill: C.mute })}
        ${T(272, 70, '=', { anchor: 'middle', size: 22, fill: C.bronze, weight: 700 })}
        ${T(340, 16, tr('声', 'Voice'), { anchor: 'middle', size: 12, weight: 700 })}${bars(285, (k) => (86 / Math.sqrt(k)) * env(k) / 80)}${T(340, 130, tr('倍音の強さが山形に', 'shaped harmonics'), { anchor: 'middle', size: 10.5, fill: C.mute })}`, tr('音源のスペクトルに声道のフィルタがかかって声になる', 'The vocal-tract filter shapes the source spectrum into a voice'));
    },
    accent() {
      const row = (y, w, hs, gloss) => { const xs = [120, 180, 250]; const pts = hs.map((h, i) => [xs[i], y + (h ? 0 : 26)]);
        return `${T(20, y + 18, w, { size: 15, weight: 700 })}${T(LANG === 'en' ? 266 : 52, y + 18, gloss, { size: 11, fill: C.mute })}<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${C.teal}" stroke-width="2"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i === 2 ? 4.5 : 5.5}" fill="${i === 2 ? C.ivory : C.teal}" stroke="${C.teal}" stroke-width="1.6"/>`).join('')}`; };
      return svg(LANG === 'en' ? '0 0 400 202' : '0 0 400 196', `${T(120, 14, 'は', { anchor: 'middle', size: 12, weight: 700 })}${T(180, 14, 'し', { anchor: 'middle', size: 12, weight: 700 })}${T(250, 14, '（が）', { anchor: 'middle', size: 12, fill: C.mute })}
        ${row(26, '箸', [1, 0, 0], tr('高低', 'H-L chopsticks'))}${row(84, '橋', [0, 1, 0], tr('低高（助詞で下がる）', 'L-H bridge'))}${row(142, '端', [0, 1, 1], tr('低高（下がらない）', 'L-H-H edge'))}
        ${LANG === 'en' ? T(20, 194, '● = mora of the word   ○ = following particle', { size: 10.5, fill: C.mute }) : T(300, 46, '●＝語の拍', { size: 10.5, fill: C.mute }) + T(300, 62, '○＝後に続く助詞', { size: 10.5, fill: C.mute })}`, tr('東京方言の「はし」の3つのアクセント型', 'Three accent patterns of hashi in Tokyo Japanese'));
    },
    va() {
      const pts = LANG === 'en' ? [['anger', 70, 52], ['fear', 110, 36], ['joy', 300, 58], ['excited', 250, 32], ['sad', 96, 168], ['bored', 150, 186], ['calm', 290, 168], ['content', 322, 142]] : [['怒り', 80, 52], ['恐れ', 110, 40], ['喜び', 300, 58], ['興奮', 268, 34], ['悲しみ', 96, 168], ['退屈', 150, 182], ['落ち着き', 290, 168], ['満足', 322, 142]];
      return svg('0 0 400 214', `<line x1="40" y1="108" x2="370" y2="108" stroke="${C.graph}" stroke-width="1"/><line x1="205" y1="14" x2="205" y2="200" stroke="${C.graph}" stroke-width="1"/>
        <circle cx="205" cy="108" r="86" fill="none" stroke="${C.sage}" stroke-dasharray="3 4"/>
        ${T(372, 104, tr('快', 'pleasant'), { anchor: 'end', size: 12, weight: 700 })}${T(40, 104, tr('不快', 'unpleasant'), { size: 12, weight: 700 })}${T(212, 24, tr('覚醒 高', 'high arousal'), { size: 11.5, weight: 700 })}${T(212, 202, tr('覚醒 低', 'low arousal'), { size: 11.5, weight: 700 })}
        ${pts.map(([n, x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.bronze}"/>${T(x + 7, y + 4, n, { size: 11.5 })}`).join('')}`, tr('快不快と覚醒度の2軸に感情を置いた模式図', 'Emotions placed on valence and arousal axes'));
    },
    ladder() {
      const st = LANG === 'en' ? [['Obs.', 'Pitch rises at the end', 'anyone can verify it'], ['Perc.', 'Sounds like a question', 'how it sounds to the listener'], ['Interp.', 'Seems to seek agreement', 'reading with context'], ['Infer.', 'Actually disagrees', 'cannot be verified from audio']] : [['観察', '文末で高さが上がっている', '誰が聴いても確かめられる'], ['知覚', '問いかけのように聞こえる', '聴き手の聞こえ方'], ['解釈', '同意を求めているようだ', '文脈を使った読み取り'], ['推測', '本当は反対している', '音声だけでは確かめられない']];
      return svg('0 0 400 214', st.map(([a, b, c], i) => { const x = 10 + i * 28, y = 160 - i * 46, w = 380 - i * 28; return `<rect x="${x}" y="${y}" width="${w - x + 10}" height="40" rx="4" fill="${['#E4ECE8', '#D3E1DC', C.sage, C.teal][i]}"/>${T(x + 10, y + 25, a, { size: 13, weight: 700, fill: i === 3 ? C.ivory : C.teal })}${T(x + 52, y + 17, b, { size: 11.5, fill: i === 3 ? C.ivory : C.graph })}${T(x + 52, y + 33, c, { size: 10, fill: i === 3 ? '#cfe0da' : C.mute })}`; }).join('') + `<path d="M396 196 L396 18" stroke="${C.bronze}" stroke-width="1.6"/><path d="M391 26 l5 -8 l5 8" fill="none" stroke="${C.bronze}" stroke-width="1.6"/>`, tr('観察から推測までの4段の階段', 'Four steps from observation to inference'));
    },
    chain() {
      const items = LANG === 'en' ? ['File', 'Player/OS', 'DAC/amp', 'Phones', 'Room', 'Ear', 'Judgment'] : ['音声ファイル', '再生ソフト・OS', 'DAC・アンプ', 'ヘッドホン', '部屋', '耳', '判断'];
      return svg('0 0 400 120', items.map((t, i) => { const x = 4 + i * 57; return `<rect x="${x}" y="30" width="50" height="46" rx="5" fill="${i === 6 ? C.teal : '#E4ECE8'}" stroke="${C.teal}" stroke-width=".8"/>${T(x + 25, 58, t, { anchor: 'middle', size: t.length > 5 ? 8.5 : 10, weight: 600, fill: i === 6 ? C.ivory : C.teal })}${i < 6 ? `<path d="M${x + 51} 53 l5 0" stroke="${C.bronze}" stroke-width="1.6"/>` : ''}`; }).join('') + T(200, 104, tr('どこか1か所が変われば、聞こえ方が変わる', 'Change any link and what you hear changes'), { anchor: 'middle', size: 11.5, fill: C.mute }), tr('音声ファイルから判断までの再生経路', 'Playback chain from file to judgment'));
    }
  };

  /* =========================================================
     紙面を組む
     ========================================================= */
  const chOf = (n) => S.D.chapters.find((c) => c.n === n);
  const partOf = (id) => S.D.parts.find((p) => p.id === id);
  const stim = (id) => (window.VE && VE.STIM[id] ? VE.STIM[id].label : id);
  const LABN = (id) => (window.VE ? VE.LABS.find((l) => l.id === id) : null);
  const labBtn = (id) => { const l = LABN(id); return l ? `<button type="button" class="lab-open" data-lab="${id}"><span class="no">LAB ${l.no}</span>${esc(l.name)}<span class="go" aria-hidden="true">→</span></button>` : ''; };
  const playBtn = (id) => `<button type="button" class="play" data-play="${esc(id)}"><span class="ic" aria-hidden="true"></span>${esc(stim(id))}</button>`;
  const runHead = (p) => {
    const ch = p.ch ? chOf(p.ch) : null;
    return `<header class="rh"><span class="rh-l">${ch ? chLabel(ch.n) : esc(p.rh || '')}</span><span class="rh-c">${ch ? esc(ch.ja) : ''}</span><span class="rh-r">${ch ? esc(ch.en) : ''}</span></header>`;
  };
  const foot = (p) => `<footer class="pg-foot"><button type="button" class="pg-fav" data-fav="${esc(p.id)}" aria-pressed="${S.favs.has(p.id)}" aria-label="${tr('このページにしおりを挟む','Bookmark this page')}">${tr('しおり','Bookmark')}</button><span class="folio">{{folio}}</span></footer>`;
  const table = (t) => `<table class="tbl"><thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  function lessonHtml(p) {
    return `${runHead(p)}<article class="pg-in lesson">
      <h2 class="ls-t">${esc(p.title)}</h2><p class="ls-en">${esc(p.en)}</p>
      <p class="ls-lead">${p.lead}</p>
      <div class="ls-body">${p.body.map((b) => `<p>${b}</p>`).join('')}</div>
      ${p.key.length ? `<aside class="ls-key"><b>${tr('要点','Key points')}</b><ul>${p.key.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></aside>` : ''}
      ${p.terms.length ? `<p class="ls-terms"><b>${tr('用語','Terms')}</b>${p.terms.map(([j, e]) => `<span>${esc(j)}<i>${esc(e)}</i></span>`).join('')}</p>` : ''}
      ${foot(p)}</article>`;
  }
  function practiceHtml(p) {
    const out = [];
    if (p.figNote) out.push(`<p class="fig-tag">${esc(p.figNote)}</p>`);
    if (p.fig && FIG[p.fig]) out.push(`<figure class="fig">${FIG[p.fig]()}</figure>`);
    if (p.canvas) out.push(`<figure class="fig fig-cv"><canvas data-fig="${esc(p.canvas)}" aria-label="${esc(p.caption || tr('図', 'Figure'))}"></canvas>${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`);
    if (p.table) out.push(table(p.table));
    if (p.kappa) out.push(kappaHtml(p.kappa));
    if (p.example) out.push(`<dl class="ex">${p.example.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`);
    if (p.metrics) out.push(`<table class="tbl tbl-m" data-metrics="${esc(p.metrics.join(','))}"><thead><tr><th>${tr('音','Sound')}</th><th>${tr('ピーク','Peak')}</th><th>RMS</th><th>${tr('波高率','Crest')}</th><th>${tr('平坦区間','Flat runs')}</th></tr></thead><tbody><tr><td colspan="5" class="wait">${tr('計算中…','Computing…')}</td></tr></tbody></table>`);
    if (p.body) out.push(`<div class="pr-body">${p.body.map((b) => `<p>${b}</p>`).join('')}</div>`);
    if (p.plays) out.push(`<div class="plays">${p.plays.map(playBtn).join('')}</div>`);
    if (p.checklist) out.push(`<ul class="check">${p.checklist.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`);
    if (p.lab) out.push(labBtn(p.lab));
    if (p.lab2) out.push(`<div class="lab-row">${p.lab2.map(labBtn).join('')}</div>`);
    if (p.task) out.push(`<div class="task"><b>${tr('やってみよう','Try it')}</b><p>${esc(p.task)}</p></div>`);
    if (p.note) out.push(`<p class="pr-note">${esc(p.note)}</p>`);
    return `${runHead(p)}<article class="pg-in practice"><h2 class="pr-t">${esc(p.title)}</h2><p class="ls-en">${esc(p.en)}</p>${out.join('')}${foot(p)}</article>`;
  }
  function kappaHtml(k) {
    const n = k.a + k.b + k.c + k.d, po = (k.a + k.d) / n;
    const pe = ((k.a + k.b) / n) * ((k.a + k.c) / n) + ((k.c + k.d) / n) * ((k.b + k.d) / n);
    const kap = (po - pe) / (1 - pe);
    return `<table class="tbl kap"><thead><tr><th></th><th>${tr('B：あり','B: yes')}</th><th>${tr('B：なし','B: no')}</th></tr></thead><tbody><tr><th>${tr('A：あり','A: yes')}</th><td>${k.a}</td><td>${k.b}</td></tr><tr><th>${tr('A：なし','A: no')}</th><td>${k.c}</td><td>${k.d}</td></tr></tbody></table>
      <ol class="calc"><li>${tr('一致率','Observed agreement')} p<sub>o</sub> ＝（${k.a}＋${k.d}）÷ ${n} ＝ <b>${po.toFixed(2)}</b></li>
      <li>${tr('偶然の一致','Chance agreement')} p<sub>e</sub> ＝ ${((k.a + k.b) / n).toFixed(2)}×${((k.a + k.c) / n).toFixed(2)} ＋ ${((k.c + k.d) / n).toFixed(2)}×${((k.b + k.d) / n).toFixed(2)} ＝ <b>${pe.toFixed(3)}</b></li>
      <li>κ ＝（p<sub>o</sub> − p<sub>e</sub>）÷（1 − p<sub>e</sub>）＝ <b>${kap.toFixed(2)}</b></li></ol>`;
  }
  function partHtml(p) {
    const chs = p.chapters.map((n) => chOf(n));
    return `<div class="pg-in part"><p class="pt-num">${esc(p.num)}</p><h2 class="pt-t">${esc(p.title)}</h2><p class="pt-en">${esc(p.en)}</p>
      <ol class="pt-ch">${chs.map((c) => `<li${c.included ? '' : ' class="later"'}><span class="n">${chLabel(c.n)}</span><span class="t">${esc(c.ja)}</span>${c.included ? '' : `<span class="tag">${tr('次の版', 'Next edition')}</span>`}</li>`).join('')}</ol>
      <div class="pt-goal"><b>${tr('この部で、できるようになること','By the end of this part you can')}</b><ul>${p.goals.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div>
      <div class="folio">{{folio}}</div></div>`;
  }
  const proseHtml = (pr, extra = '') => `<div class="pg-in prose"${pr.lang ? ` lang="${pr.lang}"` : ''}><h2>${esc(pr.title)}</h2><p class="pr-en">${esc(pr.en)}</p><div class="txt">${pr.html}</div>${extra}<div class="folio">{{folio}}</div></div>`;

  // 測定用の紙面で、内容がページに収まるかを確かめながら流し込む（参考文献・用語集）
  let measurer = null;
  function fits(html, kind) {
    if (!measurer) { measurer = document.createElement('div'); measurer.className = 'measure'; document.body.appendChild(measurer); }
    measurer.innerHTML = `<div class="pg pg--${kind}" style="width:${PAGE_W}px;height:${PAGE_H}px;position:relative">${html}</div>`;
    const inn = measurer.querySelector('.pg-in'); const H = inn.clientHeight; inn.style.height = 'auto'; return inn.offsetHeight <= H - 10;
  }
  function flow(items, wrap, kind) {
    const pages = []; let cur = [];
    items.forEach((it) => { const trial = [...cur, it]; if (cur.length && !fits(wrap(trial, pages.length), kind)) { pages.push(cur); cur = [it]; } else cur = trial; });
    if (cur.length) pages.push(cur);
    return pages;
  }

  function buildPages() {
    const D = S.D, m = D.meta, pages = [];
    const add = (p) => { p.index = pages.length; pages.push(p); if (p.id) S.byId.set(p.id, p.index); return p; };
    const pad = (wantOdd) => { if ((pages.length % 2 === 1) !== wantOdd) add({ kind: 'blank', label: tr('メモ','Memo'), html: `<div class="pg-in memo"><p class="memo-t">MEMO</p><div class="memo-lines"></div><div class="folio">{{folio}}</div></div>`, sr: 'memo' }); };

    add({ kind: 'cover', id: 'cover', label: tr('表紙','Cover'), hard: true, html: `
      <div class="cover">
        <div class="cv-top"><span>${esc(m.publisherEn)}</span><span>${esc(m.status)}</span></div>
        <svg class="cv-wave" viewBox="0 0 300 120" aria-hidden="true">${Array.from({ length: 60 }, (_, i) => { const h = 6 + 52 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)) * (0.4 + 0.6 * Math.exp(-((i - 30) ** 2) / 300)); return `<rect x="${i * 5}" y="${60 - h}" width="2.2" height="${h * 2}" rx="1.1"/>`; }).join('')}</svg>
        <h1 class="cv-title">${esc(m.titleEn)}</h1>
        <p class="cv-ja">${esc(m.title)}</p>
        <p class="cv-sub">${esc(m.subtitleEn)}</p>
        <p class="cv-copy">${esc(m.copy)}</p>
        <p class="cv-author">${esc(m.author)}<span>${esc(m.authorEn)}</span></p>
      </div>`, sr: `${m.titleEn}. ${m.title}. ${m.copy}. ${m.author}` });
    add({ kind: 'endpaper', label: tr('見返し','Endpaper'), html: `<div class="pg-in"></div>`, sr: '' });
    add({ kind: 'title', id: 'title', label: tr('扉','Title page'), html: `
      <div class="pg-in title-page"><p class="tp-en">${esc(m.titleEn)}</p><h1>${esc(m.title)}</h1><p class="tp-sub">${esc(m.subtitleEn)}</p><div class="rule"></div>
        <p class="tp-au">${tr(esc(m.author) + '　著', 'by ' + esc(m.author))}</p><p class="pub">${esc(m.publisher)}<span>${esc(m.publisherEn)}</span></p><p class="tp-ed">${esc(m.edition)}</p></div>`, sr: m.title });
    const P = D.prose;
    add({ kind: 'prose', id: 'english', label: P.english.title, toc: true, html: proseHtml(P.english), sr: strip(P.english.html) });
    add({ kind: 'prose', id: 'about', label: P.about.title, toc: true, html: proseHtml(P.about), sr: strip(P.about.html) });

    // 目次（2ページ）：章の開始ページは後で埋める
    const tocItem = (c) => `<li class="${c.included ? '' : 'later'}"><button type="button" data-ch="${c.n}"><span class="n">${c.n}</span><span class="t">${esc(c.ja)}</span><span class="p" data-chp="${c.n}">${c.included ? '' : tr('次の版', 'Next edition')}</span></button></li>`;
    const tocPart = (pt) => `<div class="toc-part"><h3>${esc(pt.num)}　${esc(pt.ja)}</h3><ol>${D.chapters.filter((c) => c.part === pt.id).map(tocItem).join('')}</ol></div>`;
    add({ kind: 'toc', id: 'toc', label: tr('目次','Contents'), toc: true, html: `<div class="pg-in toc"><h2>${tr('目次','Contents')}<small>${tr('CONTENTS','目次')}</small></h2>${D.parts.slice(0, 2).map(tocPart).join('')}<div class="folio">{{folio}}</div></div>`, sr: tr('目次', 'Contents') });
    add({ kind: 'toc', id: 'toc2', label: tr('目次（つづき）','Contents (cont.)'), html: `<div class="pg-in toc"><h2 class="cont">${tr('目次（つづき）','Contents (continued)')}</h2>${D.parts.slice(2).map(tocPart).join('')}
      <div class="toc-part"><h3>${tr('巻末','Back matter')}</h3><ol class="toc-back"><li><button type="button" data-goto="limits"><span class="t">${tr('限界と今後の検証','Limitations')}</span><span class="p" data-idp="limits"></span></button></li><li><button type="button" data-goto="profile"><span class="t">${tr('著者について','About the author')}</span><span class="p" data-idp="profile"></span></button></li><li><button type="button" data-goto="refs-1"><span class="t">${tr('参考文献','References')}</span><span class="p" data-idp="refs-1"></span></button></li><li><button type="button" data-goto="gloss-1"><span class="t">${tr('用語集（日英）','Glossary (EN–JA)')}</span><span class="p" data-idp="gloss-1"></span></button></li><li><button type="button" data-goto="appendix"><span class="t">${tr('付録：音源収録台本','Appendix: recording script')}</span><span class="p" data-idp="appendix"></span></button></li></ol></div><div class="folio">{{folio}}</div></div>`, sr: '' });
    add({ kind: 'prose', id: 'howto', label: P.howto.title, toc: true, html: proseHtml(P.howto), sr: strip(P.howto.html) });
    add({ kind: 'labs', id: 'labs', label: tr('聴覚実験室','Listening labs'), toc: true, html: `<div class="pg-in prose"><h2>${tr('聴覚実験室','Listening labs')}</h2><p class="pr-en">${tr('LISTENING LABS','聴覚実験室')}</p>
      <ul class="lab-idx">${(window.VE ? VE.LABS : []).map((l) => `<li><button type="button" data-lab="${l.id}"><span class="no">${l.no}</span><span class="nm">${esc(l.name)}</span><span class="ja">${esc(l.ja)}</span><span class="k ${l.need ? 'need' : ''}">${esc(l.kind)}</span></button></li>`).join('')}</ul>
      <p class="small">${tr('「収録音声が必要」の実験室は、人間の音声が未収録です。音のないボタンは置かず、自分の音声ファイルを読み込んで試せる形にしています。','Labs marked “needs recordings” have no human speech yet. Rather than buttons with no sound, they let you load your own audio files.')}</p><div class="folio">{{folio}}</div></div>`, sr: tr('聴覚実験室の一覧', 'List of labs') });

    // 本文：見開き単位（左ページ＝奇数番号）
    pad(true);
    D.pages.forEach((p) => {
      let html, label, sr;
      if (p.kind === 'part') { html = partHtml(p); label = `${p.num} ${p.title}`; sr = `${p.num}。${p.title}。` + p.goals.join('。'); }
      else if (p.kind === 'lesson') { html = lessonHtml(p); label = p.title; sr = `${p.title}。${p.lead}。${strip(p.body.join(''))}`; }
      else { html = practiceHtml(p); label = p.title; sr = `${p.title}。${p.task || ''}`; }
      const pg = add({ kind: p.kind, id: p.id, ch: p.ch, part: p.part, label, html, sr, text: strip(html) });
      if (p.ch && !S.chFirst.has(p.ch)) S.chFirst.set(p.ch, pg.index);
      if (p.kind === 'part') pg.partId = p.part;
    });

    // 巻末
    pad(true);
    const B = D.back.limits;
    add({ kind: 'lesson', id: 'limits', label: B.title, toc: true, html: `<header class="rh"><span class="rh-l">${tr('巻末','Back matter')}</span><span class="rh-c"></span><span class="rh-r">LIMITATIONS</span></header><article class="pg-in lesson"><h2 class="ls-t">${esc(B.title)}</h2><p class="ls-en">${esc(B.en)}</p><p class="ls-lead">${esc(B.lead)}</p><div class="ls-body">${B.body.map((b) => `<p>${b}</p>`).join('')}</div><div class="folio">{{folio}}</div></article>`, sr: strip(B.body.join('')) });
    add({ kind: 'prose', id: 'profile', label: D.profile.title, toc: true, html: proseHtml(D.profile), sr: strip(D.profile.html) });

    const refItems = []; D.refs.forEach(([h, list]) => { refItems.push({ h }); list.forEach((r) => refItems.push({ r })); });
    const refWrap = (items, k) => `<div class="pg-in refs"><h2>${k ? tr('参考文献（つづき）', 'References (continued)') : tr('参考文献', 'References')}</h2>${k ? '' : `<p class="small">${tr('存在を確認できた文献・規格のみを掲載。規格は版と確認日を明記。', 'Only works and standards whose existence was verified. Standards list edition and date checked.')}</p>`}${items.map((it) => (it.h ? `<h3>${esc(it.h)}</h3>` : `<p class="ref">${esc(it.r)}</p>`)).join('')}<div class="folio">{{folio}}</div></div>`;
    flow(refItems, refWrap, 'refs').forEach((items, k) => add({ kind: 'refs', id: 'refs-' + (k + 1), label: k ? tr('参考文献（つづき）', 'References (cont.)') : tr('参考文献', 'References'), toc: !k, html: refWrap(items, k), sr: tr('参考文献', 'References'), text: strip(refWrap(items, k)) }));
    pad(true);
    const gWrap = (items, k) => `<div class="pg-in gloss"><h2>${k ? tr('用語集（つづき）', 'Glossary (continued)') : tr('用語集', 'Glossary')}<small>${tr('GLOSSARY　日本語・English', 'English · 日本語')}</small></h2><dl>${items.map(([j, e, d]) => `<div><dt>${esc(j)}<i>${esc(e)}</i></dt><dd>${esc(d)}</dd></div>`).join('')}</dl><div class="folio">{{folio}}</div></div>`;
    flow(D.glossary, gWrap, 'gloss').forEach((items, k) => add({ kind: 'gloss', id: 'gloss-' + (k + 1), label: k ? tr('用語集（つづき）', 'Glossary (cont.)') : tr('用語集', 'Glossary'), toc: !k, html: gWrap(items, k), sr: tr('用語集', 'Glossary'), text: strip(gWrap(items, k)) }));
    add({ kind: 'prose', id: 'appendix', label: D.appendix.title, toc: true, html: proseHtml(D.appendix), sr: strip(D.appendix.html), text: strip(D.appendix.html) });

    add({ kind: 'colophon', id: 'colophon', label: tr('奥付','Colophon'), toc: true, html: `
      <div class="pg-in colophon"><div class="colo-box">
        <div class="t">${esc(m.title)}</div><div class="te">${esc(m.titleEn)}</div>
        <div class="c">${esc(m.copy)}</div>
        <dl><dt>${tr('著者','Author')}</dt><dd>${esc(m.author)}（${esc(m.authorEn)}）</dd>
          <dt>${tr('企画・発行','Publisher')}</dt><dd>${esc(m.publisher)}<br><span class="lab">${esc(m.publisherEn)}</span></dd>
          <dt>${tr('版','Edition')}</dt><dd>${esc(m.edition)}</dd>
          <dt>${tr('制作','Production')}</dt><dd>${tr('著者の企画・監修のもと、AI（Claude）の支援を受けて制作','Planned and supervised by the author; produced with AI assistance (Claude)')}</dd>
          <dt>${tr('製本システム','Book engine')}</dt><dd>${tr('『人間語辞典』Web版の製本システムを改修','Adapted from the web edition of 人間語辞典 (The Human Dictionary)')}<br><span class="small">StPageFlip（MIT）・BudouX（Apache-2.0）</span></dd></dl>
        <div class="colo-end">${tr('本書は独立した自主制作の教育教材であり、特定の企業・団体の公式教材・認定教材ではありません。','An independent, self-published educational resource; not an official, certified or endorsed material of any company or organisation.')}<br>${esc(m.motto)}</div>
      </div><div class="folio">{{folio}}</div></div>`, sr: m.title });

    if ((pages.length + 2) % 2 !== 0) add({ kind: 'blank', label: tr('メモ','Memo'), html: `<div class="pg-in memo"><p class="memo-t">MEMO</p><div class="memo-lines"></div><div class="folio">{{folio}}</div></div>`, sr: 'memo' });
    add({ kind: 'endpaper', label: tr('見返し','Endpaper'), html: `<div class="pg-in"></div>`, sr: '' });
    add({ kind: 'back', label: tr('裏表紙','Back cover'), hard: true, html: `<div class="back-mark"><b>${esc(m.titleEn)}</b>${esc(m.publisherEn)}<span>${esc(m.motto)}</span></div>`, sr: '' });

    pages.forEach((p) => {
      p.html = p.html.replace(/\{\{folio\}\}/g, String(p.index));
      if (!p.text) p.text = strip(p.html);
    });
    S.pages = pages;
  }

  function fillPageRefs() {
    document.querySelectorAll('[data-chp]').forEach((el) => { const n = +el.dataset.chp; if (S.chFirst.has(n) && chOf(n).included) el.textContent = 'p.' + S.chFirst.get(n); });
    document.querySelectorAll('[data-idp]').forEach((el) => { const i = S.byId.get(el.dataset.idp); if (i != null) el.textContent = 'p.' + i; });
  }

  function renderBook() {
    $('#book').innerHTML = S.pages.map((p) => `<div class="pg pg--${p.kind}" data-index="${p.index}"${p.hard ? ' data-density="hard"' : ''}>${p.html}</div>`).join('');
    fillPageRefs();
  }

  /* =========================================================
     本の大きさ・ページめくり（人間語辞典の実装をそのまま継承）
     ========================================================= */
  function fitStage() {
    const wrap = $('.stage-wrap'), stage = $('#stage');
    const availW = wrap.clientWidth - EDGE * 2 - 4, availH = Math.max(240, wrap.clientHeight - 16);
    const ratio = PAGE_H / PAGE_W;
    const landW = Math.min(availW, (availH / ratio) * 2, MAX_W * 2);
    let w, portrait;
    if (landW >= MIN_W * 2) { w = landW; portrait = false; }
    else { w = Math.min(availW, availH / ratio, MIN_W * 2 - 2); portrait = true; }
    stage.style.width = Math.floor(w) + 'px';
    stage.classList.toggle('is-portrait', portrait);
  }

  function initFlip(startPage) {
    const lite = (navigator.hardwareConcurrency || 8) <= 2;
    S.pf = new St.PageFlip($('#book'), {
      width: PAGE_W, height: PAGE_H, size: 'stretch',
      minWidth: MIN_W, maxWidth: MAX_W, minHeight: Math.round(MIN_W * PAGE_H / PAGE_W), maxHeight: Math.round(MAX_W * PAGE_H / PAGE_W),
      showCover: true, usePortrait: true, autoSize: true, mobileScrollSupport: false,
      drawShadow: !lite, maxShadowOpacity: 0.42, flippingTime: SPEEDS[S.speed] || 780,
      startPage, swipeDistance: 24, showPageCorners: true, disableFlipByClick: false, clickEventForward: true
    });
    S.pf.loadFromHTML(document.querySelectorAll('#book .pg'));
    tuneRelease(S.pf);
    S.current = S.pf.getCurrentPageIndex();
    S.orientation = S.pf.getOrientation();
    S.pf.on('flip', (e) => { S.current = e.data; afterPageChange(true); });
    S.pf.on('changeState', (e) => {
      const prev = S.flipState; S.flipState = e.data;
      if (e.data === 'flipping' && prev !== 'flipping') sound.swish();
      if (e.data === 'read' && prev === 'flipping') { sound.land(); drawVisible(); }
    });
    S.pf.on('changeOrientation', (e) => { S.orientation = e.data; afterPageChange(false); });
  }

  const track = [];
  const note = (x) => { const t = performance.now(); track.push({ x, t }); while (track.length > 8 || (track.length && t - track[0].t > 180)) track.shift(); };
  window.addEventListener('mousemove', (e) => note(e.clientX), { passive: true });
  window.addEventListener('touchmove', (e) => { if (e.changedTouches[0]) note(e.changedTouches[0].clientX); }, { passive: true });
  ['mousedown', 'touchstart'].forEach((t) => window.addEventListener(t, () => { track.length = 0; }, { passive: true, capture: true }));
  const velocity = () => (track.length < 2 ? 0 : (track[track.length - 1].x - track[0].x) / Math.max(1, track[track.length - 1].t - track[0].t));

  function tuneRelease(pf) {
    const fc = pf.getFlipController && pf.getFlipController();
    if (!fc || typeof fc.stopMove !== 'function' || typeof fc.animateFlippingTo !== 'function') return;
    const origFold = fc.fold.bind(fc);
    fc.fold = function (p) { if (this.calc === null && pf.mousePosition) this.start(pf.mousePosition); return origFold(p); };
    fc.stopMove = function () {
      if (this.calc === null) return;
      const pos = this.calc.getPosition(), rect = this.render.getRect();
      const y = this.calc.getCorner() === 'bottom' ? rect.height : 0;
      const forward = this.calc.getDirection() === 0, v = velocity();
      const flick = forward ? v < -0.45 : v > 0.45, back = forward ? v > 0.3 : v < -0.3;
      const go = !back && (flick || pos.x <= rect.pageWidth * 0.5);
      if (go) this.animateFlippingTo(pos, { x: -rect.pageWidth, y }, true);
      else this.animateFlippingTo(pos, { x: rect.pageWidth, y }, false);
    };
  }

  function visibleIndices() {
    const n = S.pages.length, c = S.current;
    if (S.orientation === 'portrait' || c === 0) return [c];
    if (c === n - 1 && n % 2 === 0) return [c];
    const left = c % 2 === 1 ? c : c - 1;
    return [left, left + 1].filter((i) => i >= 0 && i < n);
  }
  function pageLabel(i) { const p = S.pages[i]; if (!p) return ''; if (p.kind === 'cover' || p.kind === 'back') return p.label; return 'p.' + i; }

  function updateEdges() {
    const n = S.pages.length - 1, c = Math.min(S.current, n), stage = $('#stage'), portrait = S.orientation === 'portrait';
    const left = portrait ? 0 : Math.round(EDGE * c / n), right = Math.round(EDGE * (n - c) / n);
    stage.style.setProperty('--edge-l', (c === 0 ? 0 : Math.max(left, c > 0 ? 2 : 0)) + 'px');
    stage.style.setProperty('--edge-r', (c >= n ? 0 : Math.max(right, 2)) + 'px');
    stage.classList.toggle('is-closed-front', !portrait && c === 0);
    stage.classList.toggle('is-closed-back', !portrait && c >= n);
  }

  // 見えているページの図（合成信号から計算）と測定値を、その時に描く
  function drawVisible() {
    const vis = visibleIndices();
    setTimeout(() => {
      vis.forEach((i) => {
        const el = document.querySelector(`#book .pg[data-index="${i}"]`); if (!el || !window.VE) return;
        VE.drawFigs(el); fillMetrics(el);
      });
    }, 60);
  }
  function fillMetrics(el) {
        if (!window.VE) return;
        el.querySelectorAll('table[data-metrics]:not([data-done])').forEach((t) => {
          try {
            const rows = t.dataset.metrics.split(',').map((id) => { const m = VE.metrics(VE.get(id)); return `<tr><td>${esc(VE.STIM[id].label)}</td><td class="num">${m.peakDb.toFixed(1)}</td><td class="num">${m.rmsDb.toFixed(1)}</td><td class="num">${m.crest.toFixed(1)}</td><td class="num">${m.flat}</td></tr>`; });
            t.querySelector('tbody').innerHTML = rows.join('') + `<tr><td colspan="5" class="unit">${tr('単位：ピーク・RMS は dBFS、波高率は dB。平坦区間＝同じ値が3サンプル以上続く「頭の切れた」区間の数', 'Peak and RMS in dBFS, crest factor in dB. Flat runs = places where the same value repeats 3+ samples (clipped tops).')}</td></tr>`;
            t.dataset.done = '1';
          } catch (e) { /* 計算できない環境 */ }
        });
  }

  function afterPageChange(announce) {
    updateEdges();
    const vis = visibleIndices();
    const range = $('#pg-range'); range.value = S.current;
    $('#pg-out').textContent = vis.length > 1 ? `${pageLabel(vis[0])}–${vis[1]}` : pageLabel(vis[0]);
    range.setAttribute('aria-valuetext', vis.map((i) => pageLabel(i) + ' ' + S.pages[i].label).join('、'));
    $('#btn-prev').disabled = S.current <= 0;
    $('#btn-next').disabled = vis[vis.length - 1] >= S.pages.length - 1;
    store.set('pos', S.current);
    if (announce) $('#sr-live').textContent = vis.map((i) => S.pages[i].sr).join('　');
    if (announce && !$('#hint').hidden) closeHint();
    const p = S.pages[vis[0]];
    const ch = vis.map((i) => S.pages[i]).find((x) => x.ch);
    $('#brand-ch').textContent = ch ? `${chLabel(ch.ch)}　${chOf(ch.ch).ja}` : '';
    if (window.top === window && /^https?:/.test(location.protocol)) {
      try { history.replaceState(null, '', p && p.id && !/^(cover)$/.test(p.id) ? '#' + p.id : location.pathname + location.search); } catch (e) { /* 無視 */ }
    }
    const ll = $('#lang-link'); if (ll) ll.href = (LANG === 'en' ? 'index.html' : 'en.html') + (p && p.id && p.id !== 'cover' ? '#' + p.id : '');
    if (S.flipState === 'read') drawVisible();
  }

  function canAct() { return S.pf && (S.flipState === 'read' || S.flipState === 'flipping'); }
  function next() { if (canAct()) S.pf.flipNext(); }
  function prev() { if (canAct()) S.pf.flipPrev(); }
  function goTo(i, opts = {}) {
    if (!S.pf || i == null) return;
    i = Math.max(0, Math.min(S.pages.length - 1, i));
    if (visibleIndices().includes(i)) return;
    if (S.calm || opts.instant) { S.pf.turnToPage(i); S.current = S.pf.getCurrentPageIndex(); afterPageChange(true); drawVisible(); }
    else {
      // 遠いページは近くまで瞬時に寄せ、最後の一枚だけめくる
      const step = S.orientation === 'portrait' ? 1 : 2;
      if (Math.abs(i - S.current) > step * 3) { S.pf.turnToPage(Math.max(0, Math.min(S.pages.length - 1, i > S.current ? i - step : i + step))); S.current = S.pf.getCurrentPageIndex(); requestAnimationFrame(() => S.pf.flip(i)); }
      else S.pf.flip(i);
    }
  }
  const goToId = (id) => { const i = S.byId.get(id); if (i != null) goTo(i); return i != null; };

  /* ---------- 音（紙の擦れを合成） ---------- */
  const sound = (() => {
    let ctx = null, buf = null;
    const unlock = () => {
      if (ctx || !S.sound) return;
      try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); buf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate); const d = buf.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = last * 0.6 + w * 0.4; d[i] = last; } } catch (e) { ctx = null; }
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach((t) => window.addEventListener(t, unlock, { passive: true }));
    function play(dur, f0, f1, gain, q) {
      if (!S.sound || !ctx) return;
      try { if (ctx.state === 'suspended') ctx.resume(); const t = ctx.currentTime, src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start(t); src.stop(t + dur + 0.02); } catch (e) { /* 鳴らなくても読める */ }
    }
    return { swish: () => play(Math.min(0.5, (SPEEDS[S.speed] || 780) / 1600), 2600, 700, 0.22, 0.9), land: () => play(0.09, 420, 180, 0.12, 1.4), unlock };
  })();

  /* ---------- しおり ---------- */
  function toggleFav(id) {
    const on = !S.favs.has(id); on ? S.favs.add(id) : S.favs.delete(id); store.set('favs', [...S.favs]);
    document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach((b) => b.setAttribute('aria-pressed', String(on)));
    const p = S.pages[S.byId.get(id)]; toast(on ? tr(`「${p.label}」にしおりを挟みました`, `Bookmarked “${p.label}”`) : tr('しおりを外しました', 'Bookmark removed'));
    if (S.panel === 'fav') renderPanel('fav');
  }

  /* ---------- パネル（目次・検索・しおり・設定） ---------- */
  const TITLES = LANG === 'en' ? { toc: 'Contents', search: 'Search', fav: 'Bookmarks', settings: 'Sound and display', read: 'Read in large text' } : { toc: '目次', search: '検索', fav: 'しおり', settings: '音と表示', read: '大きな文字で読む' };
  const item = (label, i, sub = '', extra = '') => `<li><button type="button" class="p-item" data-page="${i}"><span class="w">${label}</span><span class="r">${sub}</span><span class="n">p.${i}</span>${extra}</button></li>`;

  function renderPanel(kind, opts = {}) {
    const body = $('#panel-body'); $('#panel-title').textContent = TITLES[kind];
    if (kind === 'toc') {
      const front = S.pages.filter((p) => p.toc && p.index < (S.chFirst.get(1) || 0) - 1);
      const back = S.pages.filter((p) => p.toc && p.index > (S.byId.get('limits') || 1e9) - 1);
      body.innerHTML = `<p class="p-sec">${tr('はじまり','Front matter')}</p><ul class="p-list"><li><button type="button" class="p-item" data-page="0"><span class="w">${tr('表紙から読む','Start from the cover')}</span><span class="r"></span><span class="n"></span></button></li>${front.map((p) => item(esc(p.label), p.index)).join('')}</ul>
        ${S.D.parts.map((pt) => `<p class="p-sec">${esc(pt.num)}　${esc(pt.ja)}</p><ul class="p-list">${S.D.chapters.filter((c) => c.part === pt.id).map((c) => c.included || S.chFirst.has(c.n)
          ? item(`${c.n}　${esc(c.ja)}`, S.chFirst.get(c.n), c.included ? esc(c.en) : tr('次の版で本文を収録', 'Full text in the next edition'))
          : `<li><span class="p-item is-later"><span class="w">${c.n}　${esc(c.ja)}</span><span class="r">${tr('次の版','Next edition')}</span><span class="n"></span></span></li>`).join('')}</ul>`).join('')}
        <p class="p-sec">${tr('巻末','Back matter')}</p><ul class="p-list">${back.map((p) => item(esc(p.label), p.index)).join('')}</ul>`;
    } else if (kind === 'search') {
      body.innerHTML = `<div class="search-box"><label class="sr" for="q">${tr('本文を検索','Search the text')}</label><input id="q" type="search" placeholder="${tr('例：フォルマント、clipping、κ','e.g. formant, clipping, κ')}" autocomplete="off" enterkeyhint="search"></div><p class="p-sec" id="q-count"></p><ul class="p-list" id="q-list"></ul>`;
      const q = $('#q'); q.value = opts.q || '';
      const run = () => {
        const v = q.value.trim().toLowerCase();
        if (!v) { $('#q-count').textContent = tr('用語・英語・章の名前で探せます', 'Search by term, chapter or keyword (English or Japanese)'); $('#q-list').innerHTML = ''; return; }
        const hits = S.pages.filter((p) => p.text && p.text.toLowerCase().includes(v) && p.kind !== 'cover');
        $('#q-count').textContent = tr(`「${q.value.trim()}」　${hits.length}ページ`, `“${q.value.trim()}” · ${hits.length} pages`);
        $('#q-list').innerHTML = hits.length ? hits.map((p) => { const t = p.text.replace(/\s+/g, ' '); const k = t.toLowerCase().indexOf(v); const snip = t.slice(Math.max(0, k - 24), k + v.length + 40);
          return item(esc(p.label), p.index, p.ch ? chLabel(p.ch) : '', `<span class="d">…${esc(snip)}…</span>`); }).join('') : `<li class="p-empty">${tr('見つかりませんでした。別の言い方や英語でも探してみてください。', 'Nothing found. Try another word, or Japanese.')}</li>`;
      };
      q.addEventListener('input', run); run();
    } else if (kind === 'fav') {
      const list = S.pages.filter((p) => p.id && S.favs.has(p.id));
      body.innerHTML = list.length ? `<p class="p-sec">${tr(list.length + 'ページにしおり', list.length + ' bookmarked pages')}</p><ul class="p-list">${list.map((p) => item(esc(p.label), p.index, p.ch ? chLabel(p.ch) : '')).join('')}</ul>` : `<p class="p-empty">${tr('まだしおりはありません。<br>各ページ下の「しおり」を押すと、ここに集まります。', 'No bookmarks yet.<br>Press “Bookmark” at the foot of any page to collect it here.')}</p>`;
    } else if (kind === 'read') {
      const vis = visibleIndices().filter((i) => !['cover', 'back', 'endpaper', 'blank'].includes(S.pages[i].kind));
      body.innerHTML = vis.length ? vis.map((i) => { const p = S.pages[i]; return `<div class="pg pg--${p.kind} reader-pg">${p.html}</div>`; }).join('') + `<p class="p-empty">${tr('閉じると本の同じページに戻ります。', 'Close to return to the same page in the book.')}</p>` : `<p class="p-empty">${tr('このページには本文がありません。ページをめくってから開いてください。', 'This page has no text. Turn to a content page first.')}</p>`;
      requestAnimationFrame(() => { if (window.VE) { VE.drawFigs(body); fillMetrics(body); } });
    } else if (kind === 'settings') {
      body.innerHTML = `
        <div class="set-row"><label for="set-sound">${tr('ページをめくる音','Page-turn sound')}<small>${tr('実験室の音とは別です','Separate from lab audio')}</small></label><input type="checkbox" class="switch" id="set-sound" ${S.sound ? 'checked' : ''}></div>
        <div class="set-row"><span class="lbl" id="speed-lbl">${tr('めくる速さ','Turn speed')}</span><span class="seg" role="group" aria-labelledby="speed-lbl">${[['slow', tr('ゆっくり', 'Slow')], ['normal', tr('ふつう', 'Normal')], ['fast', tr('はやい', 'Fast')]].map(([k, l]) => `<button type="button" data-speed="${k}" aria-pressed="${S.speed === k}">${l}</button>`).join('')}</span></div>
        <div class="set-row"><label for="set-calm">${tr('動きを抑える','Reduce motion')}<small>${tr('目次や検索から、めくらずに直接開きます','Jump straight to pages from contents and search')}</small></label><input type="checkbox" class="switch" id="set-calm" ${S.calm ? 'checked' : ''}></div>
        <div class="set-row"><label for="set-large">${tr('文字を大きく','Larger text')}<small>${tr('本文の文字をひとまわり大きくします','Makes body text a little larger')}</small></label><input type="checkbox" class="switch" id="set-large" ${S.large ? 'checked' : ''}></div>
        <div class="set-row"><label for="lab-vol">${tr('実験室の音量','Lab volume')}<small>${tr('合成信号の再生音量。小さめから','Playback level for synthetic signals; start low')}</small></label><input type="range" id="lab-vol" min="0.05" max="1" step="0.05" value="${store.get('vol', 0.6)}" style="width:120px"></div>
        <p class="p-empty">${tr('操作：ページの角をドラッグ、ページの端をタップ、スワイプ、← → キー。Home／End で最初と最後へ。▶ ボタンは押すと鳴り、もう一度押すと止まります。','Drag a page corner, tap a page edge, swipe, or use ← →. Home / End go to the start and end. ▶ plays; press again to stop.')}</p>`;
    }
  }
  function openPanel(kind, opener, opts) {
    S.panel = kind; S.opener = opener || document.activeElement;
    $('#panel').classList.toggle('panel--wide', kind === 'read');
    $('#scrim').hidden = false; $('#panel').hidden = false; renderPanel(kind, opts); $('#panel-body').scrollTop = 0;
    const f = $('#panel-body input, #panel-body button, #panel-body a') || $('#panel-close');
    setTimeout(() => (kind === 'search' ? $('#q') : f).focus({ preventScroll: true }), 30);
  }
  function closePanel() { if (!S.panel) return; S.panel = null; $('#scrim').hidden = true; $('#panel').hidden = true; if (S.opener && S.opener.focus && document.contains(S.opener)) S.opener.focus({ preventScroll: true }); }

  let toastTimer = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2200); }
  function closeHint() { $('#hint').hidden = true; store.set('hint', 1); }

  /* ---------- 配線 ---------- */
  function wire() {
    $('#btn-next').addEventListener('click', next);
    $('#btn-prev').addEventListener('click', prev);
    $('#btn-labs').addEventListener('click', (e) => window.VE && VE.openLab('index', e.currentTarget));
    $('#btn-read').addEventListener('click', (e) => openPanel('read', e.currentTarget));
    document.addEventListener('ve:lab', (e) => { if (e.detail.open && !$('#hint').hidden) closeHint(); });
    $('#hint-close').addEventListener('click', closeHint);
    document.querySelectorAll('[data-panel]').forEach((b) => b.addEventListener('click', () => openPanel(b.dataset.panel, b)));
    $('#panel-close').addEventListener('click', closePanel);
    $('#scrim').addEventListener('click', closePanel);
    const range = $('#pg-range'); range.max = String(S.pages.length - 1);
    range.addEventListener('input', () => { $('#pg-out').textContent = pageLabel(+range.value); });
    range.addEventListener('change', () => goTo(+range.value, { instant: true }));

    $('#book').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      if (b.dataset.goto) goToId(b.dataset.goto);
      else if (b.dataset.ch) { const i = S.chFirst.get(+b.dataset.ch); if (i != null) goTo(i); else toast(tr('この章は次の版で収録します', 'This chapter will appear in the next edition')); }
      else if (b.dataset.fav) toggleFav(b.dataset.fav);
    });
    // 紙面の操作部品（再生・実験室・しおり）に触れたときは、めくりを始めない
    ['mousedown', 'touchstart', 'pointerdown'].forEach((t) => $('#book').addEventListener(t, (e) => { if (e.target.closest('button, a, canvas, table')) e.stopPropagation(); }, { capture: true, passive: true }));

    let tp = null;
    $('#book').addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; tp = (e.touches.length === 1 && !e.target.closest('button, a')) ? { x: t.clientX, y: t.clientY, t: Date.now() } : null; }, { passive: true });
    $('#book').addEventListener('touchend', (e) => {
      if (!tp) return; const t = e.changedTouches[0]; const moved = Math.hypot(t.clientX - tp.x, t.clientY - tp.y), dt = Date.now() - tp.t; tp = null;
      if (moved > 10 || dt > 240) return;
      const r = $('#book .stf__block').getBoundingClientRect(); const fx = (t.clientX - r.left) / r.width;
      if (fx > 0.82) next(); else if (fx < 0.18) prev(); // 本文の中央付近のタップでは、めくらずに大きな文字で開く
      else if (S.orientation === 'portrait') openPanel('read', $('#btn-read'));
    }, { passive: true });

    $('#panel-body').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.page != null) { closePanel(); goTo(+b.dataset.page); }
      else if (b.dataset.fav) toggleFav(b.dataset.fav);
      else if (b.dataset.goto) { closePanel(); goToId(b.dataset.goto); }
      else if (b.dataset.ch) { const i = S.chFirst.get(+b.dataset.ch); closePanel(); if (i != null) goTo(i); else toast(tr('この章は次の版で収録します', 'This chapter will appear in the next edition')); }
      else if (b.dataset.speed) { S.speed = b.dataset.speed; store.set('speed', S.speed); if (S.pf) S.pf.getSettings().flippingTime = SPEEDS[S.speed]; b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }
    });
    $('#panel-body').addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'set-sound') { S.sound = t.checked; store.set('sound', S.sound); if (S.sound) sound.unlock(); syncSoundIcon(); }
      if (t.id === 'set-calm') { S.calm = t.checked; store.set('calm', S.calm); }
      if (t.id === 'set-large') { S.large = t.checked; store.set('large', S.large); applyLarge(); }
    });
    document.addEventListener('keydown', (e) => {
      if (window.VE && VE.isOpen()) return;
      if (S.panel) { if (e.key === 'Escape') { e.preventDefault(); closePanel(); } else if (e.key === 'Tab') trapFocus(e); return; }
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
      else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
      else if (e.key === 'End') { e.preventDefault(); goTo(S.pages.length - 1); }
    });
    window.addEventListener('hashchange', () => { const s = decodeURIComponent(location.hash.slice(1)); if (S.byId.has(s)) goToId(s); });
    window.addEventListener('resize', () => { clearTimeout(wire.rt); wire.rt = setTimeout(() => { document.querySelectorAll('#book canvas[data-fig]').forEach((c) => { c.dataset.drawn = ''; }); drawVisible(); }, 200); });
  }
  function trapFocus(e) {
    const f = [...$('#panel').querySelectorAll('button:not([disabled]), a[href], input')].filter((el) => el.offsetParent !== null); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function syncSoundIcon() { $('[data-panel="settings"]').setAttribute('aria-pressed', String(S.sound)); }
  // 文字を大きくしたとき、収まらなくなるページだけは元の大きさに戻す（本文が切れないように）
  function applyLarge() {
    document.documentElement.style.setProperty('--fs', S.large ? '1.1' : '1');
    const els = document.querySelectorAll('#book .pg');
    els.forEach((el) => el.style.removeProperty('--fs'));
    if (!S.large || !S.pages.length) return;
    const m = document.createElement('div'); m.className = 'measure'; document.body.appendChild(m);
    S.pages.forEach((p) => {
      m.innerHTML = `<div class="pg pg--${p.kind}" style="width:${PAGE_W}px;height:${PAGE_H}px;position:relative">${p.html}</div>`;
      const inn = m.querySelector('.pg-in'); if (!inn) return; const H = inn.clientHeight; inn.style.height = 'auto';
      if (inn.offsetHeight > H - 6) { const el = document.querySelector(`#book .pg[data-index="${p.index}"]`); if (el) el.style.setProperty('--fs', '1'); }
    });
    m.remove();
  }

  /* ---------- 起動 ---------- */
  async function boot() {
    applyLarge(); syncSoundIcon();
    let data;
    try { const res = await fetch(LANG === 'en' ? 'book.en.json' : 'book.json', { cache: 'no-cache' }); if (!res.ok) throw new Error(res.status); data = await res.json(); }
    catch (e) { $('#loading').innerHTML = tr('本文データ（book.json）を読み込めませんでした。<br>ローカルで開く場合は README の手順でサーバーを起動してください。', 'Could not load the book data.<br>To open locally, start a web server as described in the README.'); $('#loading').style.textAlign = 'center'; $('#loading').style.lineHeight = '2'; return; }
    if (typeof St === 'undefined' || !St.PageFlip) { $('#loading').textContent = tr('ページめくりの部品を読み込めませんでした。', 'Could not load the page-flip library.'); return; }
    try { if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* 既定の書体で続ける */ }
    S.D = data;
    buildPages(); renderBook();
    if (measurer) measurer.remove();
    applyLarge();
    fitStage();
    window.addEventListener('resize', fitStage);
    window.addEventListener('orientationchange', () => setTimeout(() => { fitStage(); S.pf && S.pf.update(); }, 120));
    const hash = decodeURIComponent(location.hash.slice(1));
    let start = S.byId.has(hash) ? S.byId.get(hash) : store.get('pos', 0);
    if (!(start >= 0 && start < S.pages.length)) start = 0;
    initFlip(start); wire();
    $('#loading').hidden = true;
    afterPageChange(false); drawVisible();
    $('#sr-live').textContent = visibleIndices().map((i) => S.pages[i].sr).join('　');
    if (!store.get('hint', 0)) $('#hint').hidden = false;
    window.__VE_BOOK = { S, goTo, goToId, visibleIndices };
  }
  boot();
})();
