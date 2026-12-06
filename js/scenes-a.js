/* Scenes for chapters 1-6. Each scene: init(g, st) returns render(t, now).
   st.learn is true in Learn mode, where interactive state (st.*) drives parts of the picture. */
(function () {
  const { el, T, P, op, cl, sm, M, lines, spans, nfmt } = HS;
  const DATA = 'RAAARRARRARARAAAAAARARRRARARRRARAAAAAARRAARRARAAAAAARAAAAAAAARRA';
  HS.DATA = DATA;
  HS.opt = { mode: 'acc', c: 5 };

  /* ---------- Chapter 1: two computers ---------- */
  HS.sc.computers = {
    t: 'Two computers', h: 'Two computers, two memory budgets', dur: 15,
    cues: [[0, 'Computer A may use n memory cells. Computer B may use n² cells.'],
      [2, 'For n = 100 that is 100 cells against 10,000 cells, drawn at the same cell size.'],
      [5.5, 'B can do everything A can. But can B solve a problem that A cannot solve within its limit?'],
      [9, 'Having a bigger budget is obvious. Proving the bigger budget buys a new problem is the real work.'],
      [12, 'That is our goal: show that SPACE(n) is strictly inside SPACE(n²).']],
    notes: ['About 1 min. Ask the question before revealing anything: does more memory always buy more power?', 'Most students say yes. Point out that intuition is not proof, and that the famous open problems are exactly cases where we cannot prove "more" means "strictly more".'],
    init(g, st) {
      if (st.n == null) st.n = 100;
      const fr = [[60, 'Computer A', 'n cells', 'var(--a)', 'var(--on-a)'], [800, 'Computer B', 'n² cells', 'var(--ink)', 'var(--bg)']].map(([x, a, b, c, tc]) => {
        const k = el('g', null, g);
        el('rect', { x, y: 120, width: 740, height: 610, rx: 26, fill: 'var(--panel)', stroke: c, 'stroke-width': 4 }, k);
        el('path', { d: `M${x} 146 a26 26 0 0 1 26 -26 h688 a26 26 0 0 1 26 26 v44 h-740 z`, fill: c }, k);
        T(k, x + 30, 168, a, 34, { class: 'b', fill: tc });
        T(k, x + 710, 168, b, 30, { 'text-anchor': 'end', class: 'b', fill: tc });
        return k;
      });
      const pat = id => { const p = el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 10, height: 10 }, g); const r = el('rect', { x: 0, y: 0, width: 10, height: 10, fill: 'none', stroke: 'var(--panel)', 'stroke-width': 0.8 }, p); return [p, r]; };
      const [pA, rA] = pat('cmpA'), [pB, rB] = pat('cmpB');
      const S = 440, cA = [430, 450], cB = [1170, 450];
      const sqA = el('rect', { fill: 'var(--a)' }, g), gA = el('rect', { fill: 'url(#cmpA)' }, g);
      const sqB = el('rect', { fill: 'var(--ink)' }, g), gB = el('rect', { fill: 'url(#cmpB)' }, g);
      const nA = T(g, cA[0], 708, '', 34, M({ class: 'b' })), nB = T(g, cB[0], 708, '', 34, M({ class: 'b' }));
      const note = T(g, 60, 768, 'Illustrative budgets: one small square = one memory cell, same size on both sides.', 24, { fill: 'var(--muted)' });
      const q = el('g', null, g);
      el('circle', { cx: cB[0], cy: cB[1], r: 64, fill: 'var(--acc)', stroke: 'var(--panel)', 'stroke-width': 6 }, q);
      T(q, cB[0], cB[1] + 26, '?', 76, M({ class: 'b', fill: 'var(--on-acc)' }));
      const l1 = spans(g, 60, 818, [['B can do everything A can:  '], ['SPACE(n) ⊆ SPACE(n'], ['2', null, 'sup'], [')   '], ['easy to see', 'var(--muted)']], 32, { class: 'b' });
      const l2 = spans(g, 60, 868, [['Can B do something A cannot?  '], ['SPACE(n) '], ['⊊', 'var(--acc)'], [' SPACE(n'], ['2', null, 'sup'], [')   '], ['needs a proof', 'var(--acc)']], 32, { class: 'b' });
      const place = (sq, gr, p, r, c, side, cs) => {
        const x = c[0] - side / 2, y = c[1] - side / 2;
        for (const e of [sq, gr]) { e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('width', side); e.setAttribute('height', side); }
        p.setAttribute('width', cs); p.setAttribute('height', cs); p.setAttribute('patternTransform', `translate(${x} ${y})`);
        r.setAttribute('width', cs); r.setAttribute('height', cs);
        op(gr, cs >= 2.2 ? 1 : 0);
      };
      return t => {
        const n = st.learn ? st.n : 100, cs = S / n, gr = P(t, 1.5, 3);
        fr.forEach((k, i) => op(k, P(t, 0.2 + i * 0.3, 1 + i * 0.3)));
        place(sqA, gA, pA, rA, cA, Math.sqrt(n) * cs * gr, cs);
        place(sqB, gB, pB, rB, cB, S * gr, cs);
        nA.textContent = n.toLocaleString('en-US') + ' cells';
        nB.textContent = (n * n).toLocaleString('en-US') + ' cells';
        op(nA, P(t, 3, 3.6)); op(nB, P(t, 3, 3.6)); op(note, P(t, 3, 3.6));
        op(q, P(t, 5.5, 6.2)); op(l1, P(t, 9, 9.6)); op(l2, P(t, 12, 12.6));
      };
    }
  };

  /* ---------- Chapter 2: space on a tape ---------- */
  HS.sc.space = {
    t: 'What space means', h: 'Space = how many work cells a machine touches', dur: 17,
    cues: [[0, 'The input tape holds the n input symbols. It is read-only and does not count as space.'],
      [2, 'The work tape is scratch memory. Watch the head move back and forth.'],
      [5, 'Revisiting a cell costs time, not space: the step count keeps growing, the distinct cells stay at 4.'],
      [10, 'Budgets grow at very different speeds: log n, n, n log n, n².'],
      [14, 'SPACE(f(n)) is every decision problem a deterministic machine can decide using O(f(n)) work cells.']],
    notes: ['Part of the 2-min theorem statement.', 'The input tape is read-only and free; that is why sublinear bounds like log n make sense.', 'Point at the counters: 22 steps of time, but only 4 cells of space (4 = log₂ 16).'],
    init(g, st) {
      if (st.n == null) st.n = 16;
      const bits = '0110100110101101', cw = 60, x0 = 330, w = '1011';
      T(g, 300, 222, 'input', 30, { 'text-anchor': 'end', class: 'b' });
      T(g, 300, 252, 'read-only', 22, { 'text-anchor': 'end', fill: 'var(--muted)' });
      for (let i = 0; i < 16; i++) { el('rect', { x: x0 + i * cw, y: 190, width: cw, height: 60, fill: 'var(--soft)', stroke: 'var(--line)', 'stroke-width': 2 }, g); T(g, x0 + i * cw + cw / 2, 231, bits[i], 28, M({ class: 'm' })); }
      T(g, x0 + 16 * cw + 24, 231, 'n = 16', 30, { class: 'b' });
      T(g, 300, 392, 'work tape', 30, { 'text-anchor': 'end', class: 'b' });
      T(g, 300, 422, 'scratch', 22, { 'text-anchor': 'end', fill: 'var(--muted)' });
      const wc = [], wt = [];
      for (let i = 0; i < 20; i++) { wc.push(el('rect', { x: x0 + i * cw, y: 360, width: cw, height: 60, fill: 'var(--panel)', stroke: 'var(--line)', 'stroke-width': 2 }, g)); wt.push(T(g, x0 + i * cw + cw / 2, 401, i < 4 ? w[i] : '', 28, M({ class: 'm b', fill: 'var(--on-a)' }))); }
      const hd = el('path', { d: 'M-18,26 L0,0 L18,26 Z', fill: 'var(--acc)' }, g);
      const tm = T(g, x0, 500, '', 32, { class: 'b' }), sp = T(g, x0 + 560, 500, '', 32, { class: 'b', fill: 'var(--a)' });
      const path = [0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 3, 2, 1, 0, 1, 2, 1, 0];
      const bt = T(g, x0, 562, '', 26, { fill: 'var(--muted)' });
      const names = ['log₂ n', 'n', 'n log₂ n', 'n²'];
      const B = names.map((l, i) => { const y = 582 + i * 70, k = el('g', null, g); T(k, 300, y + 34, l, 30, { 'text-anchor': 'end', class: 'b' }); const r = el('rect', { x: x0, y, width: 0, height: 48, rx: 6, fill: i === 3 ? 'var(--ink)' : 'var(--a)' }, k); const lab = T(k, 0, y + 34, '', 26, { class: 'b' }); return { k, r, lab }; });
      return t => {
        const f = (t - 0.8) * 2.6, s = Math.floor(f), sc = cl(s, -1, path.length - 1);
        const vis = new Set(path.slice(0, sc + 1));
        wc.forEach((r, i) => { r.style.fill = vis.has(i) ? 'var(--a)' : 'var(--panel)'; });
        wt.forEach((x, i) => op(x, vis.has(i) ? 1 : 0));
        const a = path[cl(s, 0, path.length - 1)], b = path[cl(s + 1, 0, path.length - 1)], fr = s < 0 || s >= path.length - 1 ? 0 : cl(f - s);
        hd.setAttribute('transform', `translate(${x0 + (a + (b - a) * sm(fr) + 0.5) * cw},428)`);
        tm.textContent = 'time (steps): ' + (sc + 1);
        sp.textContent = 'space (distinct cells): ' + vis.size;
        op(tm, P(t, 1.5, 2.2)); op(sp, P(t, 1.5, 2.2));
        const n = st.learn ? st.n : 16, L = Math.log2(n), vals = [L, n, n * L, n * n];
        bt.textContent = `Budgets for n = ${n} (bar lengths drawn to scale)`;
        op(bt, P(t, 10, 10.6));
        B.forEach((o, i) => {
          const p = P(t, 10.3 + i * 0.7, 11.3 + i * 0.7), W = Math.max(2, (vals[i] / (n * n)) * 1180) * p;
          o.r.setAttribute('width', W); op(o.k, p > 0 ? 1 : 0);
          o.lab.textContent = nfmt(vals[i]) + ' cells';
          const inside = W > 1000;
          o.lab.setAttribute('x', inside ? x0 + W - 16 : x0 + W + 16);
          o.lab.setAttribute('text-anchor', inside ? 'end' : 'start');
          o.lab.style.fill = inside ? (i === 3 ? 'var(--bg)' : 'var(--on-a)') : 'var(--ink)';
        });
      };
    }
  };

  /* ---------- Chapter 3: the theorem as nested sets ---------- */
  HS.sc.theorem = {
    t: 'The theorem', h: 'The space hierarchy theorem', dur: 14,
    cues: [[0, 'Each dot is a language: a decision problem. The small box holds the ones decidable in O(f(n)) space.'],
      [4, 'The ⊆ symbol alone allows the two boxes to be equal.'],
      [7.2, '⊊ says more: some language is in the big box but not in the small one. We will build it and call it L(D).'],
      [9, 'Two conditions: f(n) ≥ log n, and f is space-constructible, so a machine can measure out exactly f(n) cells.'],
      [12, 'In short: SPACE(f(n)) ⊊ SPACE(f(n) · log f(n)).']],
    notes: ['Stress: the bigger bound must grow strictly faster, because log f(n) keeps growing.', 'Constructibility = D can lay out its fence. Without it the proof breaks.', 'Sharper form (Sipser 9.3): SPACE(o(f)) ⊊ SPACE(f). The f · log f version is a special case.'],
    init(g, st) {
      const o = el('rect', { x: 80, y: 150, width: 980, height: 680, rx: 40, fill: 'var(--ink)', 'fill-opacity': 0.03, stroke: 'var(--ink)', 'stroke-width': 4 }, g);
      const ol = T(g, 120, 212, 'SPACE(f(n) · log f(n))', 38, { class: 'b' });
      const ir = el('rect', { rx: 30, fill: 'var(--panel)', stroke: 'var(--a)', 'stroke-width': 4 }, g);
      const il = T(g, 180, 322, 'SPACE(f(n))', 38, { class: 'b', fill: 'var(--a)' });
      const dots = el('g', null, g); const rnd = HS.rnd(7);
      for (let i = 0; i < 16; i++) el('circle', { cx: 190 + rnd() * 420, cy: 370 + rnd() * 370, r: 11, fill: 'var(--a)', 'fill-opacity': 0.6 }, dots);
      const st2 = el('g', null, g); const pts = [];
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 48, a = -Math.PI / 2 + i * Math.PI / 5; pts.push((870 + r * Math.cos(a)).toFixed(1) + ',' + (500 + r * Math.sin(a)).toFixed(1)); }
      el('polygon', { points: pts.join(' '), fill: 'var(--acc)' }, st2);
      T(st2, 870, 600, 'L(D)', 44, M({ class: 'b', fill: 'var(--acc)' }));
      T(st2, 870, 645, 'built by D', 28, M({ fill: 'var(--muted)' }));
      const dm1 = T(g, 570, 878, '⊆ only says "inside or equal": the boxes could be the same', 28, M({ class: 'b' }));
      const dm2 = spans(g, 570, 878, [['⊊', 'var(--acc)'], [' says: something is in the big box but not the small one']], 28, M({ class: 'b' }));
      const cnd = el('g', null, g);
      T(cnd, 1110, 222, 'The two conditions', 30, { class: 'b' });
      el('rect', { x: 1110, y: 250, width: 450, height: 90, rx: 16, fill: 'var(--soft)' }, cnd);
      T(cnd, 1140, 308, 'f(n) ≥ log n', 34, { class: 'b' });
      el('rect', { x: 1110, y: 370, width: 450, height: 200, rx: 16, fill: 'var(--soft)' }, cnd);
      T(cnd, 1140, 425, 'f is space-constructible', 30, { class: 'b' });
      const ru = []; for (let i = 0; i < 9; i++) ru.push(el('rect', { x: 1140 + i * 44, y: 455, width: 40, height: 44, rx: 4, fill: 'var(--panel)', stroke: 'var(--line)', 'stroke-width': 2 }, cnd));
      T(cnd, 1140, 545, 'D can mark off exactly f(n) cells', 24, { fill: 'var(--muted)' });
      const fm = el('g', null, g);
      T(fm, 1110, 670, 'SPACE(f)', 44, { class: 'b' });
      spans(fm, 1110, 735, [['⊊ ', 'var(--acc)'], ['SPACE(f · log f)']], 44, { class: 'b' });
      const A = [140, 260, 520, 520], B = [80, 150, 980, 680];
      return t => {
        op(o, P(t, 0.2, 1.2)); op(ol, P(t, 0.6, 1.4));
        const e = P(t, 4, 5) * (1 - P(t, 5.8, 6.6)), r = A.map((v, i) => v + (B[i] - v) * e);
        ['x', 'y', 'width', 'height'].forEach((k, i) => ir.setAttribute(k, r[i]));
        op(ir, P(t, 1.5, 2.5)); op(il, P(t, 1.5, 2.5)); op(dots, P(t, 2.6, 3.4));
        op(dm1, P(t, 4, 4.5) * (1 - P(t, 6.8, 7.2))); op(dm2, P(t, 7.2, 7.8));
        const sp = P(t, 7.2, 8); op(st2, sp);
        st2.setAttribute('transform', `translate(870 500) scale(${0.6 + 0.4 * sp}) translate(-870 -500)`);
        op(cnd, P(t, 9, 9.8)); ru.forEach((x, i) => { x.style.fill = t > 10 + i * 0.15 ? 'var(--a)' : 'var(--panel)'; });
        op(fm, P(t, 12, 12.8));
      };
    }
  };

  /* ---------- Chapter 4: machines, encodings, languages ---------- */
  HS.sc.encode = {
    t: 'Machines as strings', h: 'Machines, descriptions and languages', dur: 17,
    cues: [[0, 'A Turing machine is a fixed procedure: states, and rules for moving between them.'],
      [2, 'Any machine can be written down as a binary string. We write ⟨M⟩ for the description of M.'],
      [5, 'M(w) means: run M on input w. So M(⟨M⟩) means: run M on its own description.'],
      [8, 'A decider always halts, with accept or reject.'],
      [9, 'The language of a machine is the set of strings it accepts. L(D) is the language decided by D.'],
      [13, 'Two deciders decide the same language only if they agree on every single input.']],
    notes: ['Students often forget that ⟨M⟩ is just a string. Write one on the board.', 'Key sentence for later: one disagreement is enough to make two languages different.'],
    init(g) {
      const m = el('g', null, g);
      el('rect', { x: 120, y: 150, width: 320, height: 250, rx: 24, fill: 'var(--panel)', stroke: 'var(--a)', 'stroke-width': 4 }, m);
      T(m, 150, 200, 'M', 40, { class: 'b', fill: 'var(--a)' });
      const Q = [[200, 320], [300, 255], [370, 340]];
      [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => el('line', { x1: Q[a][0], y1: Q[a][1], x2: Q[b][0], y2: Q[b][1], stroke: 'var(--muted)', 'stroke-width': 3, 'marker-end': 'url(#ar)' }, m));
      Q.forEach(([x, y], i) => { el('circle', { cx: x, cy: y, r: 28, fill: 'var(--soft)', stroke: 'var(--ink)', 'stroke-width': 3 }, m); T(m, x, y + 8, 'q' + i, 22, M({ class: 'b' })); });
      el('line', { x1: 40, y1: 275, x2: 112, y2: 275, stroke: 'var(--muted)', 'stroke-width': 4, 'marker-end': 'url(#ar)' }, m);
      const lamp = el('g', null, g);
      el('circle', { cx: 500, cy: 275, r: 30, fill: 'var(--a)' }, lamp);
      T(lamp, 500, 330, 'accept', 24, M({ class: 'b', fill: 'var(--a)' }));
      const dec = T(g, 280, 440, 'decider: always halts', 26, M({ class: 'b' }));
      const bits = '1011011001011100', cells = [];
      const lab = T(g, 600, 182, '⟨M⟩ = a binary description of M (example)', 26, { fill: 'var(--muted)' });
      for (let i = 0; i < 16; i++) { const k = el('g', null, g); el('rect', { x: 0, y: 0, width: 50, height: 60, fill: 'var(--a)', stroke: 'var(--panel)', 'stroke-width': 2 }, k); T(k, 25, 41, bits[i], 28, M({ class: 'm b', fill: 'var(--on-a)' })); cells.push(k); }
      const tok = el('g', null, g); el('rect', { x: -60, y: -24, width: 120, height: 48, rx: 10, fill: 'var(--a)' }, tok); T(tok, 0, 9, '⟨M⟩', 26, M({ class: 'b', fill: 'var(--on-a)' }));
      const f1 = T(g, 600, 330, 'M(w): run M on input w', 30, {});
      const f2 = T(g, 600, 380, 'M(⟨M⟩): run M on its own description', 30, { class: 'b' });
      const ws = ['0', '1', '00', '01', '10', '11'], ans = [0, 1, 0, 1, 0, 1], ans2 = [0, 1, 0, 1, 1, 1];
      const tb = el('g', null, g);
      T(tb, 170, 540, 'w', 28, M({ class: 'b', fill: 'var(--muted)' })); T(tb, 320, 540, 'M(w)', 28, M({ class: 'b', fill: 'var(--muted)' }));
      el('line', { x1: 110, y1: 556, x2: 390, y2: 556, stroke: 'var(--line)', 'stroke-width': 2 }, tb);
      const rows = ws.map((w, i) => { const k = el('g', null, g), y = 596 + i * 46; T(k, 170, y, w, 28, M({ class: 'm' })); T(k, 320, y, ans[i] ? 'accept' : 'reject', 26, M({ class: 'b', fill: ans[i] ? 'var(--a)' : 'var(--muted)' })); return k; });
      const lm = lines(g, 440, 640, ['L(M) = { 1, 01, 11, … }', 'the strings M accepts'], 30, 44, { class: 'b' });
      const ld = T(g, 440, 760, 'L(D) = the language D decides', 28, { class: 'b', fill: 'var(--acc)' });
      const t2 = el('g', null, g);
      [['w', 960], ['M₁', 1090], ['M₂', 1210]].forEach(([h, x]) => T(t2, x, 540, h, 28, M({ class: 'b', fill: 'var(--muted)' })));
      el('line', { x1: 900, y1: 556, x2: 1260, y2: 556, stroke: 'var(--line)', 'stroke-width': 2 }, t2);
      const r2 = ws.map((w, i) => { const k = el('g', null, g), y = 596 + i * 46; T(k, 960, y, w, 28, M({ class: 'm' })); T(k, 1090, y, ans[i] ? 'A' : 'R', 26, M({ class: 'b m', fill: ans[i] ? 'var(--a)' : 'var(--muted)' })); T(k, 1210, y, ans2[i] ? 'A' : 'R', 26, M({ class: 'b m', fill: ans2[i] ? 'var(--a)' : 'var(--muted)' })); return k; });
      const hl = el('rect', { x: 900, y: 596 + 4 * 46 - 32, width: 360, height: 44, rx: 8, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 4 }, g);
      const dl = lines(g, 1290, 690, ['One different', 'answer, on 10:', 'different', 'languages'], 26, 36, { class: 'b' });
      const arc = [[300, 230], [420, 120], [40, 275]];
      return t => {
        op(m, P(t, 0.2, 1.2)); op(lab, P(t, 2, 2.6));
        cells.forEach((k, i) => { const p = P(t, 2 + i * 0.1, 3 + i * 0.1); const x = 280 + (600 + i * 50 - 280) * p, y = 260 + (200 - 260) * p; k.setAttribute('transform', `translate(${x} ${y})`); op(k, p > 0 ? 1 : 0); });
        op(f1, P(t, 5, 5.5)); op(f2, P(t, 6, 6.5));
        const q = P(t, 5, 7); op(tok, t >= 5 && t < 7.2 ? 1 : 0);
        const u = 1 - q, bx = u * u * 800 + 2 * u * q * arc[1][0] + q * q * arc[2][0], by = u * u * 230 + 2 * u * q * arc[1][1] + q * q * arc[2][1];
        tok.setAttribute('transform', `translate(${bx} ${by})`);
        op(lamp, P(t, 7, 7.4)); op(dec, P(t, 8, 8.6));
        op(tb, P(t, 9, 9.5)); rows.forEach((k, i) => op(k, P(t, 9.3 + i * 0.25, 9.7 + i * 0.25)));
        op(lm, P(t, 11, 11.6)); op(ld, P(t, 12, 12.6));
        op(t2, P(t, 13, 13.5)); r2.forEach((k, i) => op(k, P(t, 13.2 + i * 0.2, 13.6 + i * 0.2)));
        op(hl, P(t, 15, 15.5)); op(dl, P(t, 15.3, 15.9));
      };
    }
  };

  /* ---------- Chapter 5: Cantor's diagonal (N = 4 interactive, N = 6 animated) ---------- */
  HS.sc.cantor = {
    t: 'Cantor warm-up', h: "Warm-up: Cantor's diagonal trick", dur: 16.5,
    cues: [[0, 'Here are six lists of bits. Can we write a list that is not any of them?'],
      [3, 'Walk down the diagonal: read bit i of list i, and write the opposite.'],
      [11.5, 'The new list differs from list i at spot i, for every i. So it is not in the table.'],
      [14.5, 'That is the whole trick. Next, swap the lists for machines.']],
    notes: ['Start of the construction.', 'Ask a student to call out each diagonal bit before it flips.'],
    init(g, st) {
      const N = st.N || 6;
      const R = N === 4 ? ['0110', '1101', '0011', '1010'] : ['011010', '110011', '000101', '101100', '011001', '111011'];
      const cs = N === 4 ? 100 : 84, x0 = N === 4 ? 600 : 560, y0 = 150, ny = y0 + N * cs + 40;
      if (st.k == null) st.k = 0;
      st.N = N; st.diag = R.map((r, i) => +r[i]);
      const hl = el('rect', { x: x0 - 150, y: 0, width: N * cs + 150, height: cs, rx: 10, fill: 'color-mix(in srgb, var(--acc) 12%, transparent)' }, g);
      const cells = [], rows = [];
      R.forEach((r, i) => {
        const k = el('g', null, g); rows.push(k);
        T(k, x0 - 24, y0 + i * cs + cs / 2 + 11, 'list ' + (i + 1), 28, { 'text-anchor': 'end', fill: 'var(--muted)' });
        [...r].forEach((b, j) => { const c = el('rect', { x: x0 + j * cs, y: y0 + i * cs, width: cs, height: cs, fill: 'var(--panel)', stroke: 'var(--line)', 'stroke-width': 2 }, k); T(k, x0 + j * cs + cs / 2, y0 + i * cs + cs / 2 + 13, b, 36, M({ class: 'm' })); cells.push(c); });
        if (st.learn) { k.style.cursor = 'pointer'; k.addEventListener('click', () => { if (st.k >= N) { st.sel = i; st.emit && st.emit('sel', i); } }); }
      });
      const ring = el('rect', { width: cs - 6, height: cs - 6, rx: 10, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 6 }, g);
      const nl = T(g, x0 - 24, ny + cs / 2 + 11, 'new', 30, { 'text-anchor': 'end', class: 'b', fill: 'var(--acc)' });
      el('rect', { x: x0, y: ny, width: N * cs, height: cs, fill: 'none', stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': '8 6' }, g);
      const nc = []; for (let j = 0; j < N; j++) { const k = el('g', null, g); el('rect', { x: x0 + j * cs, y: ny, width: cs, height: cs, fill: 'var(--acc)', stroke: 'var(--panel)', 'stroke-width': 2 }, k); T(k, x0 + j * cs + cs / 2, ny + cs / 2 + 13, R[j][j] === '0' ? '1' : '0', 36, M({ class: 'm b', fill: 'var(--on-acc)' })); nc.push(k); }
      const fly = el('g', null, g); el('rect', { width: cs, height: cs, rx: 8, fill: 'var(--acc)' }, fly); const ft = T(fly, cs / 2, cs / 2 + 13, '', 36, M({ class: 'm b', fill: 'var(--on-acc)' }));
      const r2a = el('rect', { width: cs, height: cs, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 7 }, g), r2b = el('rect', { width: cs, height: cs, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 7 }, g);
      const df = R.map((r, i) => T(g, x0 + N * cs + 30, y0 + i * cs + cs / 2 + 10, '≠ at spot ' + (i + 1), 28, { fill: 'var(--acc)', class: 'b' }));
      return (t, now) => {
        rows.forEach((k, i) => op(k, P(t, 0.2 + i * 0.3, 0.6 + i * 0.3)));
        let k = 0, fj = -1, fp = 0, ringAt = -1;
        if (st.learn) {
          if (st.anim) { fp = cl((now - st.anim.t0) / 700); fj = st.anim.j; if (fp >= 1) { st.k = Math.max(st.k, fj + 1); st.anim = null; fj = -1; st.emit && st.emit('flipped', st.k); } }
          k = st.k; ringAt = fj >= 0 ? fj : k < N ? k : -1;
        } else {
          for (let j = 0; j < N; j++) { const s = 3.4 + j * 1.5; if (t >= s + 0.8) k = j + 1; else if (t >= s) { fj = j; fp = (t - s) / 0.8; } }
          const c = Math.floor((t - 3) / 1.5); ringAt = t >= 3 && c < N ? c : -1;
        }
        if (ringAt >= 0) { ring.setAttribute('x', x0 + ringAt * cs + 3); ring.setAttribute('y', y0 + ringAt * cs + 3); op(ring, 1); } else op(ring, 0);
        for (let i = 0; i < N; i++) cells[i * N + i].style.fill = i < k || i === fj ? 'var(--soft)' : 'var(--panel)';
        op(nl, st.learn ? 1 : P(t, 2.8, 3.2));
        nc.forEach((e, j) => op(e, j < k ? 1 : 0));
        if (fj >= 0) { op(fly, 1); ft.textContent = R[fj][fj] === '0' ? '1' : '0'; fly.setAttribute('transform', `translate(${x0 + fj * cs} ${y0 + fj * cs + (ny - y0 - fj * cs) * sm(fp)})`); } else op(fly, 0);
        const sel = st.learn && k >= N && st.sel != null ? st.sel : -1;
        if (sel >= 0) { hl.setAttribute('y', y0 + sel * cs); op(hl, 1); r2a.setAttribute('x', x0 + sel * cs); r2a.setAttribute('y', y0 + sel * cs); r2b.setAttribute('x', x0 + sel * cs); r2b.setAttribute('y', ny); op(r2a, 1); op(r2b, 1); } else { op(hl, 0); op(r2a, 0); op(r2b, 0); }
        df.forEach((d, i) => op(d, st.learn ? (i === sel ? 1 : 0) : P(t, 11.5 + i * 0.4, 11.9 + i * 0.4)));
      };
    }
  };

  /* ---------- Chapter 6: the machine table (N = 4 interactive, N = 8 animated) ---------- */
  HS.sc.grid = {
    t: 'The diagonal', h: 'Same trick, with machines', dur: 27,
    cues: [[0, 'Rows: machines. Columns: machine descriptions used as inputs. A = accept = 1, R = reject = 0.'],
      [4, 'D walks down the diagonal: machine i, run on its own description.'],
      [5, 'D gives the opposite answer on that same input.'],
      [23.2, 'D’s row differs from every row, so D is not any machine in the list. (Simplified picture: the real D uses padded inputs and resource limits.)']],
    notes: ['Rows: every machine description in order. Columns: inputs ⟨Mj⟩.', 'Pause when D’s magenta row is complete (on the course page it is the gold row). Ask: is D one of the rows?', 'Remind them this table is a picture. D never builds it; it simulates one machine on one input.'],
    init(g, st) {
      const N = st.N || 8, cs = N === 4 ? 96 : 70, x0 = N === 4 ? 420 : 360, y0 = N === 4 ? 210 : 170, px = N === 4 ? 920 : 1010;
      const v = (i, j) => DATA[i * 8 + j];
      if (st.k == null) { st.k = 0; st.ph = 0; }
      st.N = N; st.diag = Array.from({ length: N }, (_, i) => v(i, i));
      const tint = 'color-mix(in srgb, var(--acc) 14%, transparent)';
      const rh = el('rect', { x: x0 - 60, height: cs, width: N * cs + 60, rx: 8, fill: tint }, g);
      const ch = el('rect', { y: y0 - 44, width: cs, height: N * cs + 44, rx: 8, fill: tint }, g);
      const cell = (x, y, s, p, d) => { const k = el('g', null, p); el('rect', { x, y, width: cs, height: cs, fill: d ? 'var(--acc)' : s === 'A' ? 'var(--a)' : 'var(--soft)', stroke: 'var(--panel)', 'stroke-width': 3 }, k); T(k, x + cs / 2, y + cs / 2 + 11, s, 30, M({ class: 'm b', fill: d ? 'var(--on-acc)' : s === 'A' ? 'var(--on-a)' : 'var(--ink)' })); return k; };
      const hd = el('g', null, g); for (let j = 0; j < N; j++) T(hd, x0 + j * cs + cs / 2, y0 - 16, `⟨M${j + 1}⟩`, N === 4 ? 26 : 24, M({ fill: 'var(--muted)', class: 'm' }));
      if (N === 4) { T(hd, x0, y0 - 60, 'columns: inputs ⟨Mj⟩', 24, { fill: 'var(--muted)' }); T(hd, 0, 0, 'rows: machines', 24, { fill: 'var(--muted)', transform: `translate(${x0 - 76} ${y0 + 2 * cs}) rotate(-90)`, 'text-anchor': 'middle' }); }
      const rows = [];
      for (let i = 0; i < N; i++) {
        const k = el('g', null, g); T(k, x0 - 18, y0 + i * cs + cs / 2 + 10, 'M' + (i + 1), 28, { 'text-anchor': 'end', class: 'b' });
        for (let j = 0; j < N; j++) cell(x0 + j * cs, y0 + i * cs, v(i, j), k); rows.push(k);
        if (st.learn) { k.style.cursor = 'pointer'; k.addEventListener('click', () => { if (st.k >= N) { st.sel = i; st.emit && st.emit('sel', i); } }); }
      }
      const dy = y0 + N * cs + 26;
      const dl = T(g, x0 - 18, dy + cs / 2 + 11, 'D', 34, { 'text-anchor': 'end', class: 'b', fill: 'var(--acc)' });
      el('rect', { x: x0, y: dy, width: N * cs, height: cs, fill: 'none', stroke: 'var(--line)', 'stroke-width': 2, 'stroke-dasharray': '8 6' }, g);
      const dc = []; for (let j = 0; j < N; j++) dc.push(cell(x0 + j * cs, dy, v(j, j) === 'A' ? 'R' : 'A', g, 1));
      const ln = el('line', { stroke: 'var(--acc)', 'stroke-width': 4, 'stroke-dasharray': '8 8' }, g);
      const ring = el('rect', { width: cs, height: cs, rx: 8, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 7 }, g);
      const ring2 = el('rect', { width: cs, height: cs, rx: 8, fill: 'none', stroke: 'var(--acc)', 'stroke-width': 7 }, g);
      const fly = cell(0, 0, 'A', g, 1); const flyT = fly.lastChild;
      const leg = el('g', null, g); cell(px, 220, 'A', leg); T(leg, px + cs + 20, 220 + cs / 2 + 10, 'accept = 1', 30); cell(px, 240 + cs, 'R', leg); T(leg, px + cs + 20, 240 + cs + cs / 2 + 10, 'reject = 0', 30);
      const pn = el('g', null, g);
      const p1 = T(pn, px, 260, '', 38, { class: 'b' }), p2 = T(pn, px, 316, '', 32), p3 = T(pn, px, 420, '', 38, { class: 'b', fill: 'var(--acc)' }), p4 = T(pn, px, 476, '', 32, { fill: 'var(--acc)' });
      const fin = el('g', null, g);
      lines(fin, px, 260, ['D’s row differs', 'from every row.'], 40, 52, { class: 'b', fill: 'var(--acc)' });
      lines(fin, px, 420, ['So D is not any', 'machine in the list.'], 32, 44);
      lines(fin, px, 560, ['Real D: padded inputs', 'and resource limits.'], 28, 40, { fill: 'var(--muted)' });
      const sx = el('g', null, g); const s1 = T(sx, px, 260 + 2 * cs, '', 32, { class: 'b' }), s2 = T(sx, px, 306 + 2 * cs, '', 28, { fill: 'var(--acc)' });
      return (t, now) => {
        op(hd, P(t, 0.2, 0.8)); rows.forEach((k, i) => op(k, P(t, 0.3 + i * 0.3, 0.8 + i * 0.3))); op(dl, st.learn ? 1 : P(t, 3, 3.6));
        let k = 0, fj = -1, fp = 0;
        if (st.learn) {
          if (st.anim) { fp = cl((now - st.anim.t0) / 700); fj = st.anim.j; if (fp >= 1) { st.k = Math.max(st.k, fj + 1); st.ph = 0; st.anim = null; fj = -1; st.emit && st.emit('flipped', st.k); } }
          k = st.k;
          const c = fj >= 0 ? fj : st.wiz && k < N ? k : -1, sel = k >= N && st.sel != null ? st.sel : -1;
          const rr = c >= 0 ? c : sel, cc = c >= 0 && (st.ph >= 1 || fj >= 0) ? c : sel;
          if (rr >= 0) { rh.setAttribute('y', y0 + rr * cs); op(rh, 1); } else op(rh, 0);
          if (cc >= 0) { ch.setAttribute('x', x0 + cc * cs); op(ch, 1); } else op(ch, 0);
          const ra = cc >= 0 ? cc : -1;
          if (ra >= 0) { ring.setAttribute('x', x0 + ra * cs); ring.setAttribute('y', y0 + ra * cs); op(ring, 1); } else op(ring, 0);
          if (sel >= 0) { ring2.setAttribute('x', x0 + sel * cs); ring2.setAttribute('y', dy); op(ring2, 1); } else op(ring2, 0);
          op(ln, 0); op(fin, 0); op(leg, k < N && c >= 0 ? 0 : 1); op(pn, c >= 0 ? 1 : 0); op(sx, sel >= 0 ? 1 : 0);
          if (c >= 0) { const s = v(c, c); p1.textContent = `M${c + 1} on ⟨M${c + 1}⟩`; p2.textContent = st.ph >= 1 || fj >= 0 ? (s === 'A' ? 'accepts (1)' : 'rejects (0)') : 'row highlighted'; p3.textContent = `D on ⟨M${c + 1}⟩`; p4.textContent = fj >= 0 ? (s === 'A' ? 'rejects (0)' : 'accepts (1)') : '?'; op(p3, st.ph >= 1 || fj >= 0 ? 1 : 0); op(p4, st.ph >= 1 || fj >= 0 ? 1 : 0); }
          if (sel >= 0) { const s = v(sel, sel); s1.textContent = `M${sel + 1}: ${s}   D: ${s === 'A' ? 'R' : 'A'}`; s2.textContent = `different on ⟨M${sel + 1}⟩`; }
        } else {
          op(rh, 0); op(ch, 0); op(ring2, 0); op(sx, 0);
          const f = (t - 4) / 2.4, c = Math.floor(f), ph = f - c, act = f >= 0 && c < N;
          k = f < 0 ? 0 : c + (ph >= 0.42 ? 1 : 0);
          op(ring, act ? 1 : 0); op(ln, act && ph > 0.3 ? 1 : 0);
          if (act) { ring.setAttribute('x', x0 + c * cs); ring.setAttribute('y', y0 + c * cs); const lx = x0 + c * cs + cs / 2; ln.setAttribute('x1', lx); ln.setAttribute('x2', lx); ln.setAttribute('y1', y0 + (c + 1) * cs); ln.setAttribute('y2', dy); if (ph > 0.25 && ph < 0.42) { fj = c; fp = (ph - 0.25) / 0.17; } }
          op(leg, f < 0 ? P(t, 1, 1.6) : 0); op(pn, act ? 1 : 0);
          if (act) { const s = v(c, c); p1.textContent = `M${c + 1} on ⟨M${c + 1}⟩`; p2.textContent = s === 'A' ? 'accepts' : 'rejects'; p3.textContent = `D on ⟨M${c + 1}⟩`; p4.textContent = s === 'A' ? 'rejects' : 'accepts'; op(p3, ph >= 0.42 ? 1 : 0); op(p4, ph >= 0.42 ? 1 : 0); }
          op(fin, P(t, 4 + N * 2.4, 4.6 + N * 2.4));
        }
        dc.forEach((e, j) => op(e, j < Math.min(k, N) ? 1 : 0));
        if (fj >= 0) { op(fly, 1); const s = v(fj, fj) === 'A' ? 'R' : 'A'; flyT.textContent = s; fly.setAttribute('transform', `translate(${x0 + fj * cs} ${y0 + fj * cs + (dy - y0 - fj * cs) * sm(fp)})`); } else op(fly, 0);
      };
    }
  };
})();
