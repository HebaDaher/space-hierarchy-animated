/* Scenes for chapters 7-13. */
(function () {
  const { el, T, P, op, cl, sm, M, lines, spans, nfmt } = HS;

  /* ---------- Chapter 7: inside D ---------- */
  const MODES = [['acc', 'M accepts'], ['rej', 'M rejects'], ['loop', 'M never halts'], ['hog', 'M needs too much space'], ['bad', 'Invalid input']];
  HS.MODES = MODES;
  const BANNER = {
    acc: ['M accepted within the limits, so D rejects', 'D flips M’s answer only when the simulation finishes in time'],
    rej: ['M rejected within the limits, so D accepts', 'D flips M’s answer only when the simulation finishes in time'],
    loop: ['Cutoff reached before M halted: D rejects', 'No flip. D cannot wait forever, so it stops'],
    hog: ['M needs more cells than the fence: D rejects', 'No flip. A fixed small-space M fits on a longer padded input'],
    bad: ['w is not a description followed by 1 and zeros', 'Nothing to simulate, so D rejects']
  };
  const LAST = {
    acc: 'M accepted inside the limits, so b = 1, and D outputs 1 − b = 0: reject.',
    rej: 'M rejected inside the limits, so b = 0, and D outputs 1 − b = 1: accept.',
    loop: 'M is still running when the step counter reaches the cutoff. D stops and rejects. No flip happens.',
    hog: 'M tried to use more cells than the fence. D stops and rejects. No flip happens.'
  };
  HS.sc.inside = {
    t: 'Inside D', h: 'Inside D: check, budget, simulate, flip', dur: 19,
    cues: st => {
      const m = st.mode || HS.opt.mode;
      if (m === 'bad') return [[0, 'D first reads w and checks its shape: a machine description, then 1, then zeros.'], [1.5, 'This w does not have that shape. There is no machine to simulate.'], [4.5, 'So D rejects straight away.']];
      return [[0, 'D first checks that w is a machine description followed by 1 and some zeros, and extracts M.'],
        [1.5, 'Then it measures out its fence: f(n) · log f(n) cells. This needs space-constructibility.'],
        [5, 'Inside the fence, D simulates M on the whole input w and counts the steps.'], [13, LAST[m]]];
    },
    notes: ['Use the five scenario buttons. Say clearly: D flips only when the simulation finishes within the limits.', 'Board version: 1 check and extract, 2 budget, 3 simulate and count, 4 flip, otherwise reject.'],
    tools: () => '<p class="hint">Pick what happens when D runs, then watch the path.</p><div class="row">' + MODES.map(([k, l]) => `<button data-m="${k}" aria-pressed="${k === HS.opt.mode}">${l}</button>`).join('') + '</div>',
    bind: (b, go) => b.querySelectorAll('[data-m]').forEach(x => (x.onclick = () => { HS.opt.mode = x.dataset.m; go(); })),
    init(g, st) {
      const mode = st.mode || HS.opt.mode, good = mode === 'acc' || mode === 'rej', bad = mode === 'bad';
      const SX = [60, 440, 820, 1200], sw = 340, sy = 160, sh = 170;
      const ttl = ['Check w', 'Budget', 'Simulate M', 'Flip'], sb = ['is w = ⟨M⟩10…0 ?', 'mark f · log f cells', 'count the steps', 'only if M halted'];
      el('path', { d: 'M230 330 V620 H812', fill: 'none', stroke: 'var(--line)', 'stroke-width': 4, 'stroke-dasharray': '10 8' }, g);
      el('line', { x1: 990, y1: 330, x2: 990, y2: 560, stroke: 'var(--line)', 'stroke-width': 4, 'stroke-dasharray': '10 8' }, g);
      el('line', { x1: 1370, y1: 330, x2: 1370, y2: 560, stroke: 'var(--line)', 'stroke-width': 4, 'stroke-dasharray': '10 8' }, g);
      const box = [], sub = [], grp = [];
      SX.forEach((x, i) => {
        const k = el('g', null, g); grp.push(k);
        box.push(el('rect', { x, y: sy, width: sw, height: sh, rx: 22, fill: 'var(--panel)', stroke: 'var(--line)', 'stroke-width': 4 }, k));
        T(k, x + 30, sy + 62, i + 1 + '  ' + ttl[i], 36, { class: 'b' });
        sub.push(T(k, x + 30, sy + 118, sb[i], 26, { fill: 'var(--muted)' }));
        if (i < 3) el('line', { x1: x + sw + 4, y1: sy + sh / 2, x2: SX[i + 1] - 8, y2: sy + sh / 2, stroke: 'var(--muted)', 'stroke-width': 4, 'marker-end': 'url(#ar)' }, g);
      });
      const tp = el('g', null, g);
      T(tp, 420, 450, 'D’s tape', 26, { 'text-anchor': 'end', fill: 'var(--muted)' });
      const tc = []; for (let i = 0; i < 22; i++) tc.push(el('rect', { x: 440 + i * 50, y: 410, width: 50, height: 60, fill: 'var(--panel)', stroke: 'var(--line)', 'stroke-width': 2 }, tp));
      const fen = el('g', null, g); const posts = [440, 1240].map(x => el('rect', { x: x - 4, y: 388, width: 8, height: 104, rx: 3, fill: 'var(--acc)' }, fen));
      T(fen, 840, 380, 'fence: f(n) · log f(n) cells', 26, M({ class: 'b h', fill: 'var(--acc)' }));
      const rj = el('rect', { x: 820, y: 560, width: 340, height: 120, rx: 20, fill: 'var(--panel)', stroke: 'var(--line)', 'stroke-width': 4 }, g);
      T(g, 990, 612, 'Reject', 36, M({ class: 'b' })); T(g, 990, 652, 'no flip', 24, M({ fill: 'var(--muted)' }));
      const ob = el('rect', { x: 1200, y: 560, width: 340, height: 120, rx: 20, fill: 'var(--panel)', stroke: 'var(--line)', 'stroke-width': 4 }, g);
      T(g, 1370, 605, 'D outputs 1 − b', 26, M({ fill: 'var(--muted)' }));
      const ov = T(g, 1370, 655, mode === 'acc' ? 'reject (0)' : 'accept (1)', 38, M({ class: 'b', fill: 'var(--acc)' }));
      const tok = el('circle', { r: 20, fill: 'var(--acc)', stroke: 'var(--panel)', 'stroke-width': 5 }, g);
      const bn = el('g', null, g); T(bn, 800, 780, BANNER[mode][0], 38, M({ class: 'b' })); T(bn, 800, 830, BANNER[mode][1], 28, M({ fill: 'var(--muted)' }));
      const pos = { A: [230, 330], A2: [230, 620], R2: [820, 620], B: [610, 330], C: [990, 330], F: [1370, 330], R: [850, 560], O: [1230, 560] };
      const route = bad ? [[0, 'A'], [1.5, 'A'], [3, 'A2'], [4.5, 'R2']]
        : [[0, 'A'], [1.5, 'A'], [3, 'B'], [5, 'B'], [6.5, 'C'], [13, 'C'], [14.5, good ? 'F' : 'R'], [15, good ? 'F' : 'R'], [16.2, good ? 'O' : 'R']];
      const where = t => { for (let i = 0; i < route.length - 1; i++) { const [a, pa] = route[i], [b, pb] = route[i + 1]; if (t <= b) { const f = sm(cl((t - a) / (b - a || 1))); return [pos[pa][0] + (pos[pb][0] - pos[pa][0]) * f, pos[pa][1] + (pos[pb][1] - pos[pa][1]) * f]; } } return pos[route[route.length - 1][1]]; };
      return t => {
        const [x, y] = where(t); tok.setAttribute('cx', x); tok.setAttribute('cy', y);
        const on = t < 1.5 ? 0 : bad ? -1 : t >= 3 && t < 5 ? 1 : t >= 6.5 && t < 13 ? 2 : good && t >= 14.5 && t < 16.2 ? 3 : -1;
        box.forEach((r, i) => { r.style.stroke = i === on ? 'var(--acc)' : 'var(--line)'; });
        grp.forEach((k, i) => op(k, bad && i > 0 && t > 1.5 ? 0.35 : 1));
        rj.style.stroke = (!good && t >= (bad ? 4.5 : 14.5)) ? 'var(--acc)' : 'var(--line)';
        ob.style.stroke = good && t >= 16.2 ? 'var(--acc)' : 'var(--line)'; op(ov, good && t >= 16.2 ? 1 : 0);
        op(fen, bad ? 0 : P(t, 3, 4.2)); op(tp, bad && t > 1.5 ? 0.35 : 1);
        const p = cl((t - 6.5) / 6), n = bad ? 0 : mode === 'hog' ? Math.round(p * 20) : mode === 'loop' ? Math.min(7, Math.round(p * 14)) : Math.round(p * 9);
        tc.forEach((r, i) => { r.style.fill = i < n ? (i < 16 ? 'var(--a)' : 'var(--acc)') : 'var(--panel)'; });
        posts.forEach(q => op(q, mode === 'hog' && n > 16 ? (Math.sin(t * 14) > 0 ? 1 : 0.25) : 1));
        let s = 'count the steps';
        if (bad) s = 'count the steps';
        else if (t >= 6.5) {
          if (good) s = p < 1 ? 'steps: ' + Math.round(p * 1234).toLocaleString('en-US') : 'halted: b = ' + (mode === 'acc' ? 1 : 0);
          else if (mode === 'loop') s = p < 1 ? 'steps: ' + Math.round(2 ** (p * 20)).toLocaleString('en-US') : 'cutoff reached';
          else s = n <= 16 ? 'steps: ' + Math.round(p * 700) : 'left the fence!';
        }
        sub[2].textContent = s; sub[2].style.fill = t >= 12.5 && !good && !bad ? 'var(--acc)' : 'var(--muted)';
        sub[0].textContent = bad && t >= 1 ? 'not of that form!' : 'is w = ⟨M⟩10…0 ?';
        sub[0].style.fill = bad && t >= 1 ? 'var(--acc)' : 'var(--muted)';
        op(bn, good ? P(t, 16.4, 17) : bad ? P(t, 4.6, 5.2) : P(t, 15, 15.6));
      };
    }
  };

  /* ---------- Chapter 8: padding ---------- */
  const DESC = '101';
  HS.sc.pad = {
    t: 'Why padding', h: 'Why pad the input with zeros?', dur: 16,
    cues: [[0, 'The real input is w = ⟨M⟩ 1 0^m: the description of M, a separator 1, then m padding zeros.'],
      [2, 'Each extra zero makes the input longer, but the input still describes the same machine M.'],
      [5, 'Example: f(n) = n. M needs 5n cells, D has n log₂ n cells.'],
      [8, 'Short inputs: M does not fit. At n = 32 the two meet, and from then on D always has room.'],
      [12, 'For any fixed constant c, log f(n) eventually grows past c. Padding lets us reach that point.']],
    notes: ['Use the zero buttons and the c slider. The crossing moves right as c grows, but it never disappears.', 'Padding is why the input is ⟨M⟩10…0 and not just ⟨M⟩: every machine gets arbitrarily long inputs.'],
    tools: () => `<label for="cc">c = <span id="ccv">${HS.opt.c}</span> (M needs c · f(n) cells)</label><input id="cc" type="range" min="2" max="10" step="1" value="${HS.opt.c}"><p class="hint">A bigger c pushes the crossing right. There is always a crossing.</p>`,
    bind: (b, go, re) => { const r = b.querySelector('#cc'), v = b.querySelector('#ccv'); r.oninput = () => { HS.opt.c = +r.value; v.textContent = r.value; re(); }; },
    init(g, st) {
      if (st.m == null) st.m = 0;
      const c0 = () => (st.learn && st.c != null ? st.c : HS.opt.c);
      T(g, 60, 192, 'w =', 34, { class: 'b' });
      const cw = 30, xs = 130, cells = [];
      for (let i = 0; i < 46; i++) { const k = el('g', null, g); const r = el('rect', { x: xs + i * cw, y: 150, width: cw, height: 60, stroke: 'var(--panel)', 'stroke-width': 2 }, k); const tx = T(k, xs + i * cw + cw / 2, 190, '', 24, M({ class: 'm b' })); cells.push({ k, r, tx }); }
      const more = T(g, 0, 192, '', 24, { class: 'b', fill: 'var(--muted)' });
      const lg = el('g', null, g);
      [['var(--a)', '⟨M⟩ = 101, the machine (example)', 130], ['var(--sep)', 'separator 1', 640], ['var(--soft)', 'padding zeros 0^m', 900]].forEach(([c, l, x]) => { el('rect', { x, y: 232, width: 26, height: 26, rx: 4, fill: c, stroke: 'var(--line)', 'stroke-width': 1 }, lg); T(lg, x + 38, 254, l, 24, {}); });
      const stat = T(g, 60, 322, '', 32, { class: 'b' });
      const gX0 = 120, gX1 = 800, gY0 = 820, gY1 = 400;
      const gr = el('g', null, g);
      const grDyn = el('g', null, g);
      const cur = el('line', { y1: gY1, y2: gY0, stroke: 'var(--ink)', 'stroke-width': 3 }, g);
      const curDot = el('circle', { r: 9, fill: 'var(--ink)' }, g);
      const bx = 900, rp = el('g', null, g);
      const bh = T(rp, bx, 410, '', 30, { class: 'b' });
      const b1l = T(rp, bx, 462, '', 26, {}), b1 = el('rect', { x: bx, y: 476, height: 40, rx: 6, fill: 'var(--a)' }, rp);
      const b2l = T(rp, bx, 562, '', 26, {}), b2 = el('rect', { x: bx, y: 576, height: 40, rx: 6, fill: 'var(--acc)' }, rp);
      const fitT = T(rp, bx, 676, '', 34, { class: 'b' });
      const exp = lines(rp, bx, 744, ['For any fixed c, log₂ n eventually', 'beats c: from then on, M fits.'], 26, 38, { fill: 'var(--muted)' });
      let lastKey = '';
      const drawGraph = (c, Nm) => {
        grDyn.textContent = '';
        const ym = Math.max(Nm * Math.log2(Nm), c * Nm) * 1.05, sx = n => gX0 + (n / Nm) * (gX1 - gX0), sy = v => gY0 - (v / ym) * (gY0 - gY1), nc = 2 ** c, xc = sx(nc);
        el('rect', { x: gX0, y: gY1, width: Math.min(xc, gX1) - gX0, height: gY0 - gY1, fill: 'var(--soft)' }, grDyn);
        if (xc < gX1) el('rect', { x: xc, y: gY1, width: gX1 - xc, height: gY0 - gY1, fill: 'var(--a)', 'fill-opacity': 0.08 }, grDyn);
        T(grDyn, gX0 + 14, gY1 + 34, 'M does not fit', 24, { class: 'b', fill: 'var(--muted)' });
        if (xc < gX1 - 150) T(grDyn, xc + 14, gY1 + 34, 'M fits', 24, { class: 'b', fill: 'var(--a)' });
        el('line', { x1: gX0, y1: gY0, x2: gX1, y2: gY0, stroke: 'var(--ink)', 'stroke-width': 3 }, grDyn);
        el('line', { x1: gX0, y1: gY0, x2: gX0, y2: gY1, stroke: 'var(--ink)', 'stroke-width': 3 }, grDyn);
        T(grDyn, gX0, gY1 - 14, 'cells', 24, { fill: 'var(--muted)' });
        T(grDyn, gX1, gY0 + 40, 'input length n', 24, { 'text-anchor': 'end', fill: 'var(--muted)' });
        const pts = f => { let s = ''; for (let i = 0; i <= 120; i++) { const n = 2 + ((Nm - 2) * i) / 120; s += sx(n).toFixed(1) + ',' + sy(f(n)).toFixed(1) + ' '; } return s; };
        el('polyline', { points: pts(n => c * n), fill: 'none', stroke: 'var(--a)', 'stroke-width': 6, 'stroke-dasharray': '14 10' }, grDyn);
        el('polyline', { points: pts(n => n * Math.log2(n)), fill: 'none', stroke: 'var(--acc)', 'stroke-width': 6 }, grDyn);
        if (xc <= gX1) { el('line', { x1: xc, y1: sy(c * nc), x2: xc, y2: gY0, stroke: 'var(--acc)', 'stroke-width': 3, 'stroke-dasharray': '6 6' }, grDyn); el('circle', { cx: xc, cy: sy(c * nc), r: 10, fill: 'var(--acc)' }, grDyn); spans(grDyn, Math.max(gX0 + 70, Math.min(xc, gX1 - 200)), gY0 + 40, [['crossing at n = 2'], [String(c), null, 'sup'], [' = ' + nc]], 24, M({ class: 'b h', fill: 'var(--acc)' })); }
        el('line', { x1: gX0 + 10, y1: gY1 + 70, x2: gX0 + 60, y2: gY1 + 70, stroke: 'var(--acc)', 'stroke-width': 6 }, grDyn); T(grDyn, gX0 + 70, gY1 + 78, 'D has n log₂ n', 22, { class: 'b h' });
        el('line', { x1: gX0 + 10, y1: gY1 + 104, x2: gX0 + 60, y2: gY1 + 104, stroke: 'var(--a)', 'stroke-width': 6, 'stroke-dasharray': '12 8' }, grDyn); T(grDyn, gX0 + 70, gY1 + 112, 'M needs c · n', 22, { class: 'b h' });
        return { sx, sy };
      };
      let G = null;
      return t => {
        const c = c0(), m = st.learn ? st.m : Math.round(60 * P(t, 2, 12)), n = DESC.length + 1 + m;
        const Nm = Math.max(2 ** (c + 1.5), n * 1.12, 16), key = c + '|' + Math.round(Nm);
        if (key !== lastKey) { G = drawGraph(c, Nm); lastKey = key; }
        const show = Math.min(m, 41);
        cells.forEach((o, i) => {
          let ch = '', f = 'var(--soft)', tf = 'var(--ink)';
          if (i < 3) { ch = DESC[i]; f = 'var(--a)'; tf = 'var(--on-a)'; } else if (i === 3) { ch = '1'; f = 'var(--sep)'; tf = 'var(--on-a)'; } else if (i < 4 + show) { ch = '0'; }
          o.r.style.fill = f; o.tx.textContent = ch; o.tx.style.fill = tf; op(o.k, i < 4 + show ? 1 : 0);
        });
        more.setAttribute('x', xs + (4 + show) * cw + 10); more.textContent = m > 41 ? '+' + (m - 41) + ' more' : ''; op(more, m > 41 ? 1 : 0);
        stat.textContent = `m = ${m} zeros    n = |w| = 3 + 1 + ${m} = ${n}    same machine M`;
        const need = c * n, have = n * Math.log2(n), mx = Math.max(need, have);
        bh.textContent = `At n = ${n}  (example f(n) = n, c = ${c})`;
        b1l.textContent = `M needs c · n = ${nfmt(need)} cells`; b1.setAttribute('width', (need / mx) * 620);
        b2l.textContent = `D has n log₂ n = ${nfmt(have)} cells`; b2.setAttribute('width', (have / mx) * 620);
        const fits = have >= need - 1e-9; fitT.textContent = fits ? 'M fits inside D’s fence ✓' : 'M does not fit yet'; fitT.style.fill = fits ? 'var(--acc)' : 'var(--muted)';
        const x = G.sx(n); cur.setAttribute('x1', x); cur.setAttribute('x2', x); curDot.setAttribute('cx', x); curDot.setAttribute('cy', G.sy(have));
        op(rp, P(t, 4.5, 5.2)); op(gr, 1); op(exp, P(t, 12, 12.6));
      };
    }
  };

  /* ---------- Chapter 9: configurations and the step counter ---------- */
  HS.sc.counter = {
    t: 'The step counter', h: 'Why D needs a step counter', dur: 20,
    cues: [[0, 'A configuration is a snapshot: the current state, the work tape contents and the head positions.'],
      [2, 'This machine reaches a configuration it has seen before. From then on it repeats forever.'],
      [9.5, 'Without a cutoff, D would wait forever too. So D counts steps and stops at 2^(f(n) · log f(n)).'],
      [12, 'Counting to a huge number needs only a few bits: 1024 needs just 11 bits.'],
      [17, 'Since log₂(2^x) = x, a counter up to 2^(f · log f) needs about f · log f bits. Exponential steps, but not exponential memory.']],
    notes: ['Careful wording: hitting the cutoff does not prove that M loops. It only means D stops waiting.', 'Fixed O(f)-space deciders have at most 2^O(f) configurations, so on long enough inputs they halt before the cutoff.'],
    init(g, st) {
      if (st.v == null) st.v = 8;
      const N = [[150, 330], [320, 330], [490, 330], [670, 450], [490, 570]], lab = ['C1', 'C2', 'C3', 'C4', 'C5'];
      const dg = el('g', null, g);
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 2]].forEach(([a, b]) => { const [x1, y1] = N[a], [x2, y2] = N[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; el('line', { x1: x1 + ux * 46, y1: y1 + uy * 46, x2: x2 - ux * 50, y2: y2 - uy * 50, stroke: b === 2 && a === 4 ? 'var(--acc)' : 'var(--muted)', 'stroke-width': 4, 'marker-end': 'url(#ar)' }, dg); });
      N.forEach(([x, y], i) => { el('circle', { cx: x, cy: y, r: 44, fill: 'var(--panel)', stroke: 'var(--ink)', 'stroke-width': 3 }, dg); T(dg, x, y + 10, lab[i], 28, M({ class: 'b' })); });
      const loopT = lines(g, 60, 450, ['C3 again: from here', 'it repeats forever'], 26, 36, { class: 'b', fill: 'var(--acc)' });
      const tok = el('circle', { r: 54, fill: 'none', stroke: 'var(--a)', 'stroke-width': 7 }, g);
      const card = el('g', null, g);
      el('rect', { x: 60, y: 660, width: 740, height: 200, rx: 18, fill: 'var(--soft)' }, card);
      T(card, 90, 710, 'A configuration = a full snapshot', 28, { class: 'b' });
      T(card, 90, 760, 'state q3 · work tape 1 0 1 _ _', 26, { class: 'm' });
      T(card, 90, 806, 'input head at 5 · work head at 2', 26, { class: 'm' });
      T(card, 90, 846, 'illustrative example', 20, { fill: 'var(--muted)' });
      const rx = 880;
      T(g, rx, 180, 'steps simulated', 26, { fill: 'var(--muted)' });
      const sn = T(g, rx, 244, '', 56, { class: 'b' });
      const cut = el('g', null, g);
      el('rect', { x: rx, y: 272, width: 660, height: 22, rx: 11, fill: 'var(--soft)' }, cut);
      const cutF = el('rect', { x: rx, y: 272, height: 22, rx: 11, fill: 'var(--a)' }, cut);
      spans(cut, rx, 336, [['cutoff = 2'], ['f(n) · log f(n)', null, 'sup'], ['  steps']], 28, { class: 'b' });
      const stop = T(g, rx, 380, 'cutoff reached: D stops and rejects (no flip)', 26, { class: 'b', fill: 'var(--acc)' });
      const ct = el('g', null, g);
      T(ct, rx, 450, 'binary counter', 26, { fill: 'var(--muted)' });
      const bc = []; for (let i = 0; i < 12; i++) { const r = el('rect', { x: rx + i * 55, y: 466, width: 51, height: 60, rx: 6, stroke: 'var(--line)', 'stroke-width': 2 }, ct); const tx = T(ct, rx + i * 55 + 25, 507, '0', 28, M({ class: 'm b' })); bc.push({ r, tx }); }
      const val = T(ct, rx, 580, '', 32, { class: 'b' }), nb = T(ct, rx, 626, '', 30, { class: 'b', fill: 'var(--a)' });
      const fm = el('g', null, g);
      spans(fm, rx, 712, [['log'], ['2', null, 'sub'], ['(2'], ['x', null, 'sup'], [') = x']], 40, { class: 'b' });
      lines(fm, rx, 768, ['A counter up to 2^(f · log f) needs about', 'f · log f bits: exponential count, small memory.'], 26, 38, {});
      const seq = [0, 1, 2, 3, 4, 2, 3, 4, 2, 3, 4, 2, 3, 4, 2, 3, 4];
      return (t, now) => {
        op(dg, P(t, 0.2, 1.4));
        let a, b, fr, steps;
        if (st.learn && t >= 2) {
          if (st.t0 == null) st.t0 = now;
          const q = ((now - st.t0) / 1000) * 2.2, i = Math.floor(q), cyc = [2, 3, 4];
          fr = q - i; steps = i + 3;
          if (i < 2) { a = i; b = i + 1; } else { a = cyc[(i - 2) % 3]; b = cyc[(i - 1) % 3]; }
        } else {
          const q = cl((t - 2) * 2.2, 0, seq.length - 1.001), i = Math.floor(q);
          fr = q - i; steps = i + 1; a = seq[i]; b = seq[Math.min(i + 1, seq.length - 1)];
        }
        const [x1, y1] = N[a], [x2, y2] = N[b]; tok.setAttribute('cx', x1 + (x2 - x1) * sm(fr)); tok.setAttribute('cy', y1 + (y2 - y1) * sm(fr)); op(tok, t >= 1.4 ? 1 : 0);
        op(loopT, t >= 4.3 ? 1 : 0); op(card, P(t, 0.4, 1.2));
        sn.textContent = (t < 2 ? 0 : steps).toLocaleString('en-US') + (t >= 9.5 && !st.learn ? '' : '');
        const cp = st.learn ? (t >= 9.5 ? ((now / 1000) % 6) / 6 : 0) : P(t, 9.5, 11.5);
        cutF.setAttribute('width', Math.max(0, 660 * cp)); op(cut, P(t, 9.5, 10.1));
        op(stop, st.learn ? (t >= 11 && cp > 0.95 ? 1 : 0) : P(t, 11.5, 12));
        let v;
        if (st.learn) v = st.v; else v = t < 12.5 ? 8 : t < 14 ? 16 : t < 15.5 ? 32 : 1024;
        const bs = v.toString(2), need = bs.length, padded = bs.padStart(12, '0').slice(-12);
        bc.forEach((o, i) => { const on = i >= 12 - need; o.tx.textContent = padded[i]; o.r.style.fill = on ? 'var(--a)' : 'var(--panel)'; o.tx.style.fill = on ? 'var(--on-a)' : 'var(--muted)'; });
        const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = x => String(x).split('').map(d => SUP[+d]).join('');
        val.textContent = `value ${v.toLocaleString('en-US')}` + (Number.isInteger(Math.log2(v)) && v > 1 ? ` = 2${sup(Math.log2(v))}` : '');
        nb.textContent = `bits needed: ${need}`;
        op(ct, P(t, 12, 12.6)); op(fm, P(t, 17, 17.6));
      };
    }
  };

  /* ---------- Chapter 10: Claim 1 ---------- */
  const PROOF = [
    ['Assume L(D) ∈ SPACE(f(n))', 'the opposite of Claim 1'],
    ['Some Mₖ decides L(D) in O(f(n)) space', 'meaning of SPACE(f(n))'],
    ['Mₖ(w) = D(w) for every input w', 'same language'],
    ['Choose w = ⟨Mₖ⟩ 1 0ᵐ, m large', 'padding'],
    ['Let b = Mₖ(w)', 'Mₖ halts with a bit'],
    ['D(w) = 1 − b', 'D’s simulation finishes, D flips'],
    ['So b = 1 − b', 'lines 3, 5, 6']
  ];
  HS.PROOF = PROOF;
  HS.sc.claim1 = {
    t: 'Claim 1', h: 'Claim 1: L(D) is not in SPACE(f(n))', dur: 18,
    cues: [[0, 'Proof by contradiction: assume the opposite of what we want, and show it leads to nonsense.'],
      [1, 'Assume L(D) is in SPACE(f(n)). Then some machine Mk decides it in O(f(n)) space.'],
      [4.2, 'Mk and D decide the same language, so they agree on every input.'],
      [5.8, 'Pick the padded input w = ⟨Mk⟩ 1 0^m, long enough that D can finish simulating Mk.'],
      [7.4, 'Mk halts with some answer b. D simulates Mk to the end and outputs 1 − b.'],
      [10.6, 'Since their answers must match, b = 1 − b.'],
      [13, 'Try both values: b = 0 gives 0 = 1, b = 1 gives 1 = 0. Both are false.'],
      [15.5, 'The assumption was wrong. L(D) is not in SPACE(f(n)). Claim 1 is done.']],
    notes: ['Walk through b = 1 − b slowly; write the two-row table on the board.', 'Common slip: the contradiction is not M(⟨M⟩) = M(⟨M⟩) + 1. It is b = 1 − b, so 2b = 1.'],
    init(g, st) {
      const sup = el('g', null, g);
      el('rect', { x: 340, y: 118, width: 920, height: 64, rx: 16, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 3, 'stroke-dasharray': '10 8' }, sup);
      T(sup, 800, 162, 'Assume, for contradiction: L(D) ∈ SPACE(f(n))', 30, M({ class: 'b' }));
      const inp = el('g', null, g); el('rect', { x: 420, y: 200, width: 760, height: 60, rx: 12, fill: 'var(--soft)' }, inp);
      T(inp, 800, 241, 'w = ⟨Mₖ⟩ 1 0 0 0 0 0 0 0 … 0', 30, M({ class: 'm' }));
      const L = el('g', null, g); el('rect', { x: 220, y: 290, width: 440, height: 150, rx: 20, fill: 'var(--panel)', stroke: 'var(--a)', 'stroke-width': 4 }, L);
      T(L, 440, 340, 'Mₖ on w', 32, M({ class: 'b' })); const lb = T(L, 440, 415, 'b', 58, M({ class: 'b', fill: 'var(--a)' }));
      const R = el('g', null, g); el('rect', { x: 940, y: 290, width: 440, height: 150, rx: 20, fill: 'var(--panel)', stroke: 'var(--acc)', 'stroke-width': 4 }, R);
      T(R, 1160, 340, 'D on w', 32, M({ class: 'b' })); const rb = T(R, 1160, 415, '1 − b', 58, M({ class: 'b', fill: 'var(--acc)' }));
      const eq = el('g', null, g); T(eq, 800, 395, '=', 72, M({ class: 'b' })); T(eq, 800, 440, 'must match', 22, M({ fill: 'var(--muted)' }));
      const ln = PROOF.map(([a, r], i) => { const k = el('g', null, g), y = 512 + i * 50; el('circle', { cx: 96, cy: y - 9, r: 19, fill: i === 6 ? 'var(--acc)' : 'var(--a)' }, k); T(k, 96, y, String(i + 1), 22, M({ class: 'b', fill: 'var(--on-a)' })); const tx = T(k, 132, y, a, 26, { class: 'b' }); el('tspan', { dx: 14, 'font-size': 21, 'font-weight': 400, fill: 'var(--muted)', text: r }, tx); return k; });
      const fb = T(g, 1210, 548, 'b = 1 − b', 60, M({ class: 'b' }));
      const tA = el('g', null, g), tB = el('g', null, g);
      [[tA, 0], [tB, 1]].forEach(([k, b], i) => { const y = 630 + i * 70; el('rect', { x: 920, y: y - 44, width: 580, height: 60, rx: 12, fill: 'var(--soft)' }, k); T(k, 950, y, `b = ${b}:  ${b} = ${1 - b}`, 32, { class: 'b m' }); T(k, 1470, y, 'false', 30, { 'text-anchor': 'end', class: 'b', fill: 'var(--acc)' }); });
      const fin = spans(g, 1210, 830, [['So '], ['L(D) ∉ SPACE(f(n))', 'var(--acc)'], ['  ✓']], 36, M({ class: 'b' }));
      const flyA = T(g, 0, 0, 'b', 44, M({ class: 'b', fill: 'var(--a)' })), flyB = T(g, 0, 0, '1 − b', 44, M({ class: 'b', fill: 'var(--acc)' }));
      return t => {
        op(sup, P(t, 0.2, 0.8));
        const lt = [1, 2.6, 4.2, 5.8, 7.4, 9, 10.6];
        ln.forEach((k, i) => op(k, P(t, lt[i], lt[i] + 0.5)));
        op(inp, P(t, 5.8, 6.3)); op(L, P(t, 7.4, 7.9)); op(lb, P(t, 7.8, 8.3)); op(R, P(t, 9, 9.5)); op(rb, P(t, 9.4, 9.9)); op(eq, P(t, 10.6, 11.1));
        const f = P(t, 11, 12.3);
        const fly = (e, x0, y0) => { e.setAttribute('x', x0 + (1210 - x0) * f); e.setAttribute('y', y0 + (548 - y0) * f); op(e, t >= 11 && t < 12.4 ? 1 : 0); };
        fly(flyA, 440, 415); fly(flyB, 1160, 415);
        op(fb, P(t, 12.2, 12.6));
        const b = st.learn ? st.bt : null;
        if (st.learn) { op(tA, b === 0 || b === 2 ? 1 : 0); op(tB, b === 1 || b === 2 ? 1 : 0); }
        else { op(tA, P(t, 13, 13.5)); op(tB, P(t, 14, 14.5)); }
        op(fin, P(t, 15.5, 16.1));
      };
    }
  };

  /* ---------- Chapter 11: Claim 2 ---------- */
  HS.sc.claim2 = {
    t: 'Claim 2', h: 'Claim 2: L(D) is in SPACE(f(n) · log f(n))', dur: 20,
    cues: [[0, 'Now count D’s own memory. The fence holds M’s simulated tape: f · log f cells.'],
      [2.5, 'The step counter counts up to 2^(f · log f), so it needs about f · log f bits.'],
      [5, 'Computing the budget f(n) takes O(f) cells, by space-constructibility.'],
      [6.5, 'Other bookkeeping, like where the input head is, takes O(log n) cells, which is at most O(f) because f(n) ≥ log n.'],
      [8.5, 'Add them up: constant factors and smaller terms disappear inside O(·).'],
      [13, 'So L(D) is in SPACE(f · log f). Claim 2 is done.'],
      [16, 'Ordinary containment, plus one language in the gap, gives strict containment.']],
    notes: ['Claim 2 closes the proof: L(D) ∈ SPACE(f · log f).', 'Four parts of D’s tape: simulation workspace, step counter, budget, bookkeeping.'],
    init(g) {
      const top = el('g', null, g);
      const s1 = el('g', null, top);
      el('rect', { x: 120, y: 200, width: 580, height: 90, rx: 10, fill: 'color-mix(in srgb, var(--a) 22%, var(--panel))', stroke: 'var(--a)', 'stroke-width': 3 }, s1);
      const sym = 'a1b#0ba1_0b#'; for (let i = 0; i < 11; i++) T(s1, 150 + i * 50, 258, sym[i], 28, M({ class: 'm' }));
      [120, 700].forEach(x => el('rect', { x: x - 4, y: 182, width: 8, height: 126, rx: 3, fill: 'var(--acc)' }, s1));
      T(s1, 410, 340, 'simulation workspace', 26, M({ class: 'b' })); T(s1, 410, 376, 'f · log f cells', 24, M({ fill: 'var(--muted)' }));
      const s2 = el('g', null, top); el('rect', { x: 704, y: 200, width: 476, height: 90, rx: 10, fill: 'color-mix(in srgb, var(--acc) 16%, var(--panel))', stroke: 'var(--acc)', 'stroke-width': 3 }, s2);
      const dg = []; for (let i = 0; i < 16; i++) dg.push(T(s2, 716 + i * 29 + 12, 258, '0', 26, M({ class: 'm b' })));
      T(s2, 942, 340, 'step counter', 26, M({ class: 'b' })); T(s2, 942, 376, 'f · log f bits', 24, M({ fill: 'var(--muted)' }));
      const s3 = el('g', null, top); el('rect', { x: 1184, y: 200, width: 170, height: 90, rx: 10, fill: 'var(--soft)', stroke: 'var(--line)', 'stroke-width': 3 }, s3);
      T(s3, 1269, 256, 'f(n)', 28, M({ class: 'm b' })); T(s3, 1269, 340, 'budget', 26, M({ class: 'b' })); T(s3, 1269, 376, 'O(f)', 24, M({ fill: 'var(--muted)' }));
      const s4 = el('g', null, top); el('rect', { x: 1358, y: 200, width: 130, height: 90, rx: 10, fill: 'var(--soft)', stroke: 'var(--line)', 'stroke-width': 3 }, s4);
      T(s4, 1423, 256, 'pos', 26, M({ class: 'm b' })); T(s4, 1423, 340, 'other', 26, M({ class: 'b' })); T(s4, 1423, 376, 'O(log n)', 24, M({ fill: 'var(--muted)' }));
      const sum = spans(top, 800, 480, [['O(f log f)', 'var(--a)'], [' + '], ['O(f log f)', 'var(--acc)'], [' + O(f) + O(log n)']], 40, M({ class: 'b' }));
      const res = spans(top, 800, 560, [['= O(f log f)'], ['  ✓', 'var(--acc)']], 52, M({ class: 'b' }));
      const cst = lines(top, 800, 640, ['For large n:  2 · f log f + f + log n  ≤  4 · f log f', 'Constant factors and smaller terms vanish inside O(·).'], 28, 44, M({}));
      const bot = el('g', null, g);
      el('rect', { x: 80, y: 150, width: 900, height: 680, rx: 40, fill: 'var(--ink)', 'fill-opacity': 0.03, stroke: 'var(--ink)', 'stroke-width': 4 }, bot);
      T(bot, 120, 212, 'SPACE(f(n) · log f(n))', 36, { class: 'b' });
      el('rect', { x: 140, y: 260, width: 460, height: 520, rx: 30, fill: 'var(--panel)', stroke: 'var(--a)', 'stroke-width': 4 }, bot);
      T(bot, 180, 322, 'SPACE(f(n))', 36, { class: 'b', fill: 'var(--a)' });
      const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 48, a = -Math.PI / 2 + i * Math.PI / 5; pts.push((790 + r * Math.cos(a)).toFixed(1) + ',' + (500 + r * Math.sin(a)).toFixed(1)); }
      const star = el('g', null, bot); el('polygon', { points: pts.join(' '), fill: 'var(--acc)' }, star); T(star, 790, 600, 'L(D)', 44, M({ class: 'b', fill: 'var(--acc)' }));
      const ck = el('g', null, g);
      [['✓ Claim 1: not in SPACE(f)', 0], ['✓ Claim 2: in SPACE(f log f)', 1]].forEach(([s, i]) => T(ck, 1020, 300 + i * 60, s, 28, { class: 'b', fill: 'var(--acc)' }));
      const thm = el('g', null, g);
      T(thm, 1020, 470, 'SPACE(f) ⊆ SPACE(f log f)', 30, { class: 'b' });
      T(thm, 1020, 506, 'more space never hurts', 22, { fill: 'var(--muted)' });
      T(thm, 1020, 560, '+ one language in the gap', 30, { class: 'b', fill: 'var(--acc)' });
      spans(thm, 1020, 640, [['SPACE(f) '], ['⊊', 'var(--acc)'], [' SPACE(f log f)']], 38, { class: 'b' });
      return t => {
        op(s1, P(t, 0.4, 1.2)); op(s2, P(t, 2.5, 3.2)); op(s3, P(t, 5, 5.6)); op(s4, P(t, 6.5, 7.1));
        op(sum, P(t, 8.5, 9.2)); op(res, P(t, 10, 10.6)); op(cst, P(t, 11, 11.6));
        op(top, 1 - P(t, 12.6, 13.2)); op(bot, P(t, 13, 13.6));
        const sp = P(t, 13.6, 14.6); star.setAttribute('transform', `translate(790 500) scale(${0.5 + 0.5 * sp}) translate(-790 -500)`); op(star, sp);
        op(ck, P(t, 14.6, 15.2)); op(thm, P(t, 16, 16.8));
        const v = Math.max(0, Math.floor(2 ** (16 * cl((t - 3) / 8))) - 1), bs = v.toString(2).padStart(16, '0'); dg.forEach((d, i) => { d.textContent = bs[i]; });
      };
    }
  };

  /* ---------- Chapter 12: the zoo, the ladder, the family ---------- */
  HS.sc.chain = {
    t: 'The big question', h: 'Which complexity classes can we prove are different?', dur: 13,
    cues: [[0, 'Complexity classes line up like this: each one contains the one before it.'], [2.5, 'For every neighbouring pair, nobody knows if they are really different.'], [6, 'But some gaps are proven. L is strictly inside PSPACE.'], [8.5, 'And PSPACE is strictly inside EXPSPACE. The tool behind both is the space hierarchy theorem.']],
    notes: ['Every famous open problem (P vs NP, P vs PSPACE, L vs NL) asks whether two classes are equal.', 'Hierarchy theorems are unconditional: no assumptions needed.'],
    init(g) {
      const N = ['L', 'NL', 'P', 'NP', 'PSPACE', 'EXPTIME', 'EXPSPACE'], X = i => 130 + i * 223, Y = 400;
      const nd = N.map((n, i) => { const k = el('g', null, g); el('rect', { x: X(i) - 88, y: Y - 38, width: 176, height: 76, rx: 14, fill: 'var(--panel)', stroke: 'var(--ink)', 'stroke-width': 3 }, k); T(k, X(i), Y + 11, n, 32, M({ class: 'b' })); return k; });
      const sub = [], q = [];
      for (let i = 0; i < 6; i++) { const m = (X(i) + X(i + 1)) / 2; sub.push(T(g, m, Y + 11, '⊆', 32, M({ fill: 'var(--muted)' }))); const k = el('g', null, g); el('circle', { cx: m, cy: Y - 92, r: 24, fill: 'var(--soft)', stroke: 'var(--line)', 'stroke-width': 2 }, k); T(k, m, Y - 81, '?', 30, M({ class: 'b', fill: 'var(--muted)' })); q.push(k); }
      const arc = (a, b, cy) => el('path', { d: `M${X(a)},${Y + 40} Q${(X(a) + X(b)) / 2},${cy} ${X(b)},${Y + 40}`, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 6, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, g);
      const a1 = arc(0, 4, Y + 300), a2 = arc(4, 6, Y + 240);
      const l1 = T(g, (X(0) + X(4)) / 2, Y + 215, 'L ⊊ PSPACE', 34, M({ class: 'b h', fill: 'var(--acc)' }));
      const l2 = T(g, (X(4) + X(6)) / 2, Y + 185, 'PSPACE ⊊ EXPSPACE', 34, M({ class: 'b h', fill: 'var(--acc)' }));
      const lg = el('g', null, g); el('line', { x1: 440, y1: 790, x2: 510, y2: 790, stroke: 'var(--acc)', 'stroke-width': 6, 'stroke-linecap': 'round' }, lg); T(lg, 526, 800, 'proven different', 28); el('circle', { cx: 880, cy: 790, r: 20, fill: 'var(--soft)', stroke: 'var(--line)', 'stroke-width': 2 }, lg); T(lg, 880, 800, '?', 26, M({ class: 'b', fill: 'var(--muted)' })); T(lg, 914, 800, 'nobody knows yet', 28);
      return t => { nd.forEach((k, i) => op(k, P(t, 0.3 + i * 0.25, 0.8 + i * 0.25))); sub.forEach((k, i) => op(k, P(t, 0.55 + i * 0.25, 1.05 + i * 0.25))); q.forEach((k, i) => op(k, P(t, 2.6 + i * 0.3, 3 + i * 0.3))); a1.style.strokeDashoffset = 1 - P(t, 6, 7.5); op(l1, P(t, 7.2, 7.8)); a2.style.strokeDashoffset = 1 - P(t, 8.5, 10); op(l2, P(t, 9.7, 10.3)); op(lg, P(t, 10.5, 11.2)); };
    }
  };

  HS.sc.ladder = {
    t: 'The ladder', h: 'Climbing the ladder: L ⊊ PSPACE', dur: 15,
    cues: [[0, 'Use the theorem as a ladder: apply it again and again with a bigger f each time.'], [6.5, 'Start at f(n) = log n: L is strictly inside SPACE(log n · log log n), which sits inside SPACE(n).'], [10, 'One strict step is enough: L ⊊ SPACE(n) ⊆ PSPACE. So L ≠ PSPACE, proven.'], [13, 'At the top, PSPACE ⊊ EXPSPACE as well.']],
    notes: ['SPACE(log² n) ⊊ SPACE(n): use the sharper o(f) version, or take f = n / log n in the f · log f version.', 'NL ⊆ SPACE(log² n) by Savitch, so NL ⊊ PSPACE too.'],
    tools: () => '<div class="scroll"><table><thead><tr><th>Class</th><th>Space</th><th>Strictly inside</th></tr></thead><tbody><tr><td>L</td><td>O(log n)</td><td>SPACE(log n · log log n)</td></tr><tr><td>NL</td><td>⊆ SPACE(log² n) (Savitch)</td><td>SPACE(n)</td></tr><tr><td>SPACE(n)</td><td>O(n)</td><td>SPACE(n log n) ⊆ SPACE(n²)</td></tr><tr><td>PSPACE</td><td>poly(n)</td><td>EXPSPACE</td></tr></tbody></table></div>',
    init(g) {
      const L = [['log n', 'L'], ['log² n', ''], ['n', 'SPACE(n)'], ['n²', ''], ['n³', ''], ['poly(n)', 'PSPACE'], ['2^poly(n)', 'EXPSPACE']], sym = ['⊊', '⊊', '⊊', '⊊', '⊆', '⊊'];
      const st = L.map(([b, c], i) => { const k = el('g', null, g), x = 80 + i * 205, y = 740 - i * 80; el('rect', { x, y, width: 205, height: 800 - y, fill: `color-mix(in srgb, var(--a) ${30 + i * 10}%, var(--panel))`, stroke: 'var(--panel)', 'stroke-width': 3 }, k); T(k, x + 102, y - 18, b, 30, M({ class: 'b' })); if (c) T(k, x + 102, 845, c, 28, M({ class: 'b' })); if (i < 6) T(k, x + 205 - 22, y - 18, sym[i], 36, M({ class: 'b', fill: sym[i] === '⊊' ? 'var(--acc)' : 'var(--muted)' })); return k; });
      const hl = [0, 2, 5].map(i => el('rect', { x: 80 + i * 205, y: 740 - i * 80, width: 205, height: 60 + i * 80, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 7 }, g));
      const n1 = T(g, 80, 160, 'f(n) = log n:  L ⊊ SPACE(log n · log log n) ⊆ SPACE(n)', 28, { fill: 'var(--muted)' });
      const n2 = spans(g, 80, 300, [['L '], ['⊊', 'var(--acc)'], [' SPACE(n) ⊆ PSPACE']], 46, { class: 'b' });
      return t => { st.forEach((k, i) => op(k, P(t, 0.4 + i * 0.7, 0.9 + i * 0.7))); op(n1, P(t, 6.5, 7.2)); op(n2, P(t, 10, 10.7)); hl.forEach(h => op(h, P(t, 10, 10.7))); };
    }
  };

  HS.sc.family = {
    t: 'The family', h: 'Proven separations and open questions', dur: 15,
    cues: [[0, 'The zoo again, now with one more class.'], [2, 'Every neighbouring pair is still an open question.'], [4, 'Hierarchy theorems prove the long-distance gaps: three from the space hierarchy, one from time, one from nondeterministic time.'], [10.5, 'But P versus PSPACE stays open. Hierarchy theorems give P ⊊ EXPSPACE, and cannot squeeze in between P and PSPACE.']],
    notes: ['P ⊊ EXPTIME comes from the time hierarchy; NP ⊊ NEXPTIME from the nondeterministic time hierarchy.', 'Open: P vs NP, P vs PSPACE, L vs NL.'],
    tools: () => '<div class="scroll"><table><thead><tr><th>Theorem</th><th>What it says</th><th>Gives</th></tr></thead><tbody><tr><td>Space hierarchy</td><td>SPACE(f) ⊊ SPACE(f log f), f ≥ log n space-constructible</td><td>L ⊊ PSPACE, PSPACE ⊊ EXPSPACE</td></tr><tr><td>Time hierarchy</td><td>TIME(o(t / log t)) ⊊ TIME(t), t ≥ n log n time-constructible</td><td>P ⊊ EXPTIME</td></tr><tr><td>Nondeterministic time hierarchy</td><td>NTIME(t) ⊊ NTIME(t · log t) (Cook 1972; Seiferas, Fischer, Meyer 1978)</td><td>NP ⊊ NEXPTIME</td></tr><tr><td>Gap theorem (Borodin)</td><td>Some computable f has TIME(f) = TIME(2^f)</td><td>Why constructibility matters</td></tr><tr><td>Speedup theorem (Blum)</td><td>Some problems have no fastest algorithm</td><td>Optimal bounds are not always reachable</td></tr></tbody></table></div>',
    init(g) {
      const N = ['L', 'NL', 'P', 'NP', 'PSPACE', 'EXPTIME', 'NEXPTIME', 'EXPSPACE'], X = i => 110 + i * 197, Y = 370;
      const nd = N.map((n, i) => { const k = el('g', null, g); el('rect', { x: X(i) - 86, y: Y - 32, width: 172, height: 64, rx: 12, fill: 'var(--panel)', stroke: 'var(--ink)', 'stroke-width': 3 }, k); T(k, X(i), Y + 10, n, 28, M({ class: 'b' })); return k; });
      const q = el('g', null, g); for (let i = 0; i < 7; i++) { el('line', { x1: X(i) + 86, y1: Y, x2: X(i + 1) - 86, y2: Y, stroke: 'var(--muted)', 'stroke-width': 3 }, q); T(q, (X(i) + X(i + 1)) / 2, 318, '?', 26, M({ class: 'b', fill: 'var(--muted)' })); }
      const PR = [[0, 4, 840, 'L ⊊ PSPACE', 'space hierarchy', 660], [1, 4, 600, 'NL ⊊ PSPACE', 'space + Savitch', 538], [2, 5, 720, 'P ⊊ EXPTIME', 'time hierarchy', 598], [3, 6, 840, 'NP ⊊ NEXPTIME', 'nondet. time', 660], [4, 7, 600, 'PSPACE ⊊ EXPSPACE', 'space hierarchy', 538]];
      const ar = PR.map(([a, b, cy, l, l2, ly]) => { const p = el('path', { d: `M${X(a)},${Y + 34} Q${(X(a) + X(b)) / 2},${cy} ${X(b)},${Y + 34}`, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 5, pathLength: 1, 'stroke-dasharray': '1 1' }, g); const lb = el('g', null, g), x = (X(a) + X(b)) / 2; T(lb, x, ly, l, 24, M({ class: 'b h', fill: 'var(--acc)' })); T(lb, x, ly + 24, l2, 19, M({ class: 'h', fill: 'var(--muted)' })); return [p, lb]; });
      const opn = el('g', null, g); el('path', { d: `M${X(2)},${Y - 34} Q${X(3)},190 ${X(4)},${Y - 34}`, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 4, 'stroke-dasharray': '10 8' }, opn); T(opn, X(3), 232, 'P vs PSPACE: open', 26, M({ class: 'b h', fill: 'var(--muted)' }));
      const lg = el('g', null, g); el('line', { x1: 200, y1: 790, x2: 260, y2: 790, stroke: 'var(--acc)', 'stroke-width': 5 }, lg); T(lg, 276, 800, 'proven by a hierarchy theorem', 26); T(lg, 780, 800, '?', 26, M({ class: 'b', fill: 'var(--muted)' })); T(lg, 806, 800, 'open neighbouring pair', 26); el('line', { x1: 1150, y1: 790, x2: 1210, y2: 790, stroke: 'var(--muted)', 'stroke-width': 4, 'stroke-dasharray': '10 8' }, lg); T(lg, 1226, 800, 'famous open gap', 26);
      return t => { nd.forEach((k, i) => op(k, P(t, 0.2 + i * 0.15, 0.6 + i * 0.15))); op(q, P(t, 2, 2.8)); ar.forEach(([p, l], i) => { p.style.strokeDashoffset = 1 - P(t, 4 + i * 1.2, 5 + i * 1.2); op(l, P(t, 4.8 + i * 1.2, 5.3 + i * 1.2)); }); op(opn, P(t, 10.5, 11.5)); op(lg, P(t, 12, 12.6)); };
    }
  };

  /* ---------- Chapter 13: traps and recap ---------- */
  const PF = [[['“Hierarchy proves', 'P ≠ NP”'], ['P and NP use the same resource bound;', 'they differ in determinism, not amount']], [['“Constructibility is', 'just a technicality”'], ['Without it D cannot measure its fence,', 'so it would not know when to stop']], [['“The log f gap pays for', 'the simulation”'], ['Simulation costs only a constant factor;', 'any f vs o(f) gap works (Sipser 9.3)']], [['“The contradiction is', 'M(⟨M⟩) = M(⟨M⟩) + 1”'], ['It is b = 1 − b, so 2b = 1:', 'no bit can do that']], [['“This needs Cantor’s', 'bijection with the reals”'], ['Only a list of all TMs,', 'which is countable']]];
  HS.sc.traps = {
    t: 'Five traps', h: 'Five traps students fall into', dur: 18.5,
    cues: [[0, 'Five traps students fall into.'], [1.8, 'P and NP share the same polynomial bound. Hierarchy needs a gap in the amount of a resource.'], [5.2, 'Constructibility is essential: without it D cannot measure its fence or know when to stop.'], [8.6, 'The log f factor is not simulation overhead. Simulation costs a constant; the sharper theorem works for any f versus o(f) gap.'], [12, 'The contradiction is b = 1 − b, so 2b = 1, which no bit satisfies.'], [15.4, 'And no bijection with the reals is needed, only a list of machines.']],
    notes: ['Close with the limit: hierarchy cannot give P ≠ NP. Same resource bound, different determinism.'],
    init(g, st) {
      if (st.r == null) st.r = 0;
      const rows = PF.map(([my, fa], i) => { const y = 140 + i * 148, m = el('g', null, g), f = el('g', null, g); el('rect', { x: 60, y, width: 700, height: 128, rx: 18, fill: 'var(--soft)' }, m); T(m, 98, y + 80, '✗', 40, M({ class: 'b', fill: 'var(--acc)' })); lines(m, 140, y + 54, my, 30, 38, { fill: 'var(--muted)', class: 'b' }); el('rect', { x: 820, y, width: 720, height: 128, rx: 18, fill: 'var(--panel)', stroke: 'var(--a)', 'stroke-width': 3 }, f); T(f, 858, y + 80, '✓', 40, M({ class: 'b', fill: 'var(--a)' })); lines(f, 900, y + 54, fa, 28, 38); el('line', { x1: 768, y1: y + 64, x2: 812, y2: y + 64, stroke: 'var(--muted)', 'stroke-width': 4, 'marker-end': 'url(#ar)' }, f); return [m, f]; });
      return t => rows.forEach(([m, f], i) => { if (st.learn) { op(m, 1); op(f, i < st.r ? 1 : 0); } else { op(m, P(t, 0.4 + i * 3.4, 0.9 + i * 3.4)); op(f, P(t, 1.8 + i * 3.4, 2.3 + i * 3.4)); } });
    }
  };

  HS.sc.recap = {
    t: 'Recap', h: 'The whole proof in four moves', dur: 12,
    cues: [[0, 'Enumerate: list every machine description.'], [2.5, 'Simulate: run each machine on its own padded description, inside a measured fence, with a step counter.'], [5, 'Flip: if the simulation finishes in time, answer the opposite.'], [7.5, 'Contradict: a small-space machine for L(D) would need b = 1 − b.'], [9.5, 'D escapes every f-space decider, yet fits in f · log f space. That is the space hierarchy theorem.']],
    notes: ['Leave this scene up during questions.', 'Defence Q&A and the class plan are in Exam notes.'],
    init(g) {
      const W = 340, xs = [60, 440, 820, 1200];
      const pn = [['1  Enumerate'], ['2  Simulate'], ['3  Flip'], ['4  Contradict']].map(([l], i) => { const k = el('g', null, g); el('rect', { x: xs[i], y: 140, width: W, height: 440, rx: 26, fill: 'var(--soft)' }, k); T(k, xs[i] + 28, 540, l, 34, { class: 'b' }); return k; });
      for (let j = 0; j < 5; j++) { el('rect', { x: 110, y: 180 + j * 62, width: 240, height: 46, rx: 10, fill: 'var(--panel)', stroke: 'var(--line)', 'stroke-width': 2 }, pn[0]); T(pn[0], 130, 213 + j * 62, '⟨M' + (j + 1) + '⟩', 26, { class: 'm b' }); }
      T(pn[1], 610, 262, 'f · log f', 28, M({ class: 'b', fill: 'var(--acc)' })); for (let j = 0; j < 6; j++) el('rect', { x: 478 + j * 44, y: 290, width: 44, height: 60, fill: j < 4 ? 'var(--a)' : 'var(--panel)', stroke: 'var(--line)', 'stroke-width': 2 }, pn[1]); [478, 478 + 6 * 44].forEach(x => el('rect', { x: x - 4, y: 272, width: 8, height: 96, rx: 3, fill: 'var(--acc)' }, pn[1])); T(pn[1], 610, 420, 'steps ≤ cutoff', 24, M({ fill: 'var(--muted)' }));
      T(pn[2], 900, 360, 'b', 64, M({ class: 'b', fill: 'var(--a)' })); T(pn[2], 970, 355, '→', 48, M({ fill: 'var(--muted)' })); T(pn[2], 1070, 360, '1 − b', 64, M({ class: 'b', fill: 'var(--acc)' }));
      T(pn[3], 1370, 330, 'b = 1 − b', 46, M({ class: 'b' })); T(pn[3], 1370, 400, 'impossible', 30, M({ class: 'b', fill: 'var(--acc)' }));
      const fm = spans(g, 800, 690, [['SPACE(f) '], ['⊊', 'var(--acc)'], [' SPACE(f · log f)']], 58, M({ class: 'b' }));
      const sb = T(g, 800, 760, 'whenever f(n) ≥ log n is space-constructible', 30, M({ fill: 'var(--muted)' }));
      const mn = T(g, 800, 830, 'Enumerate → Simulate → Flip → Contradict', 34, M({ class: 'b', fill: 'var(--a)' }));
      return t => { pn.forEach((k, i) => op(k, P(t, 0.3 + i * 2.4, 0.9 + i * 2.4))); op(fm, P(t, 9.5, 10.2)); op(sb, P(t, 10.2, 10.8)); op(mn, P(t, 10.8, 11.4)); };
    }
  };
})();
