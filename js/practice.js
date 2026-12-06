/* Practice mode: 21 questions of five kinds, immediate feedback, retries, score, review advice. */
(function () {
  const { fmt, store } = HS;
  const Q = [
    { id: 'q1', ch: 0, type: 'mc', q: '$SPACE(n) ⊆ SPACE(n^{2})$ means…', o: ['Every problem solvable with $O(n)$ space is solvable with $O(n^{2})$ space', 'Some problem needs exactly $n^{2}$ space', 'The two classes are equal', 'Every problem needs $n^{2}$ space'], a: 0,
      ex: ['Right. ⊆ says nothing about whether the classes differ.', 'That would be the strict version, and it needs a proof.', '⊆ allows equality but does not claim it.', 'Most problems need far less.'] },
    { id: 'q2', ch: 1, type: 'mc', q: 'A machine runs $10^{6}$ steps but only ever writes to work cells 1 to 5. Its space on this input is…', o: ['5 cells', '$10^{6}$ cells', '$5 × 10^{6}$ cells', 'Impossible to say'], a: 0,
      ex: ['Yes: space counts distinct cells, not steps.', 'That is its time.', 'Time and space are not multiplied.', 'We know exactly which cells it touched.'] },
    { id: 'q3', ch: 2, type: 'mc', q: 'Which pair of facts proves $SPACE(f) ⊊ SPACE(f log f)$?', o: ['$SPACE(f) ⊆ SPACE(f log f)$, and some $L(D)$ is in $SPACE(f log f)$ but not in $SPACE(f)$', '$f < f log f$ and D halts', 'D runs in $f$ space', 'P ≠ NP'], a: 0,
      ex: ['Exactly: containment plus one witness in the gap.', 'Bigger bounds alone prove nothing about languages.', 'Then $L(D)$ would be in the small class.', 'Unrelated, and unproven.'] },
    { id: 'q4', ch: 2, type: 'mc', q: 'Substitute $f(n) = 2^{n}$. What is $f(n) · log_{2} f(n)$?', o: ['$n · 2^{n}$', '$2^{n} + n$', '$2^{2n}$', '$n^{2}$'], a: 0,
      ex: ['Yes: $log_{2}(2^{n}) = n$, so $2^{n} · n$.', 'The parts are multiplied.', 'That would be $f(n)^{2}$.', 'The $2^{n}$ factor is missing.'] },
    { id: 'q5', ch: 3, type: 'mc', q: 'What does $M(⟨M⟩)$ mean?', o: ['Run $M$ on its own description', 'Encode $M$ twice', 'Run $M$ forever', 'The language of $M$'], a: 0,
      ex: ['Right: $⟨M⟩$ is just a string, used as input.', 'No encoding happens here.', 'Nothing says it loops.', 'That is $L(M)$.'] },
    { id: 'q6', ch: 3, type: 'tf', q: 'Two deciders that disagree on a single input decide different languages.', a: true,
      ex: 'True. That input belongs to one language and not the other.' },
    { id: 'q7', ch: 5, type: 'diag', q: 'Build D’s row: for each machine, make D disagree on that machine’s own description. Click D’s cells to set A or R.' },
    { id: 'q8', ch: 4, type: 'mc', q: 'In Cantor’s construction, why does the new list differ from list 3?', o: ['It has the opposite bit at spot 3', 'It differs at every spot', 'List 3 is shorter', 'It might not differ'], a: 0,
      ex: ['Yes: spot 3 of list 3 was flipped.', 'Only one spot is guaranteed, and that is enough.', 'All lists have the same length.', 'The diagonal guarantees a difference.'] },
    { id: 'q9', ch: 5, type: 'mc', q: 'Does D need an algorithm that picks out which machines use $O(f(n))$ space?', o: ['No: every description gets inputs, and each small-space decider is defeated on long padded inputs', 'Yes, it filters them first', 'Yes, or D would use too much space', 'Only for looping machines'], a: 0,
      ex: ['Exactly.', 'No filtering is needed or performed.', 'D’s fence and cutoff already bound its own space.', 'Loops are handled by the step counter, not by filtering.'] },
    { id: 'q10', ch: 6, type: 'mc', q: '$M$ rejects $⟨M⟩10^{50}$ within the limits. D…', o: ['accepts', 'rejects', 'loops', 'outputs whatever $M$ outputs'], a: 0,
      ex: ['Yes: $b = 0$, so D outputs $1 − b = 1$.', 'That would agree with M.', 'D always halts.', 'D flips the answer.'] },
    { id: 'q11', ch: 6, type: 'mc', q: '$M$ is still running when D’s step counter reaches the cutoff. D…', o: ['rejects, without any flip', 'accepts, by flipping', 'keeps waiting', 'outputs M’s eventual answer'], a: 0,
      ex: ['Right. Hitting a limit means reject.', 'There is no answer to flip.', 'D must halt.', 'D never sees it.'] },
    { id: 'q12', ch: 7, type: 'num', q: 'Take $f(n) = n$. How many cells does D’s fence $n log_{2} n$ have at $n = 16$?', ans: 64, hint: 'Compute $16 × log_{2} 16$, and $log_{2} 16 = 4$.',
      ex: '$16 × log_{2} 16 = 16 × 4 = 64$.' },
    { id: 'q13', ch: 7, type: 'num', q: '$M$ needs $5n$ cells and D has $n log_{2} n$. What is the smallest power of two $n$ with $n log_{2} n ≥ 5n$?', ans: 32, hint: 'Divide both sides by $n$ first.',
      ex: 'Divide by $n$: $log_{2} n ≥ 5$, so $n ≥ 2^{5} = 32$. At 32 both are 160.' },
    { id: 'q14', ch: 7, type: 'mc', q: 'Why does D’s input end with zeros?', o: ['To make it long enough for M to fit and finish, without changing M', 'To make M accept', 'To shorten the simulation', 'Because D cannot read ones'], a: 0,
      ex: ['Yes: length grows, the machine stays the same.', 'Padding does not control M’s answer.', 'It makes the input longer, not the work shorter.', 'D reads any symbol.'] },
    { id: 'q15', ch: 8, type: 'num', q: 'How many bits does it take to write 1024 in binary?', ans: 11, hint: '$1024 = 2^{10}$. How many binary digits does $2^{10}$ have?',
      ex: '$1024 = 2^{10}$ is a 1 followed by ten 0s: 11 bits.' },
    { id: 'q16', ch: 8, type: 'mc', q: 'Counting up to $2^{f(n) log f(n)}$ steps needs how much memory?', o: ['$O(f(n) log f(n))$ bits', '$2^{f(n) log f(n)}$ cells', '$O(1)$', '$O(n^{2})$'], a: 0,
      ex: ['Yes: $log_{2}$ of the value.', 'That is the count, not its number of digits.', 'The counter grows with $n$.', 'Unrelated to the bound.'] },
    { id: 'q17', ch: 9, type: 'order', q: 'Put the seven lines of the Claim 1 proof in order. Tap them one by one.' },
    { id: 'q18', ch: 9, type: 'mc', q: 'The proof reaches $b = 1 − b$. Why is that impossible?', o: ['$b$ is 0 or 1, and both make it false', '$b$ must be 2', 'D never halts', '$M_{k}$ loops'], a: 0,
      ex: ['Right: $0 = 1$ and $1 = 0$ are false.', 'A bit is 0 or 1.', 'D always halts.', '$M_{k}$ is a decider.'] },
    { id: 'q19', ch: 10, type: 'mc', q: 'Simplify $O(f log f) + O(f log f) + O(f) + O(log n)$, given $f(n) ≥ log n$.', o: ['$O(f log f)$', '$O(f^{2})$', '$O(2 f log f + f)$, nothing simpler', '$O(log n)$'], a: 0,
      ex: ['Yes: constants and smaller terms vanish.', 'Nothing here is squared.', 'Correct but not simplified: constants drop.', 'That is the smallest term.'] },
    { id: 'q20', ch: 11, type: 'mc', q: 'Substitute $f(n) = log n$. The theorem gives…', o: ['$L ⊊ SPACE(log n · log log n)$', '$L = PSPACE$', '$P ⊊ NP$', '$NL ⊊ L$'], a: 0,
      ex: ['Yes; chaining with $⊆ SPACE(n) ⊆ PSPACE$ gives $L ⊊ PSPACE$.', 'The theorem proves the opposite.', 'Hierarchy says nothing about P vs NP.', 'NL contains L.'] },
    { id: 'q21', ch: 12, type: 'tf', q: 'The space hierarchy theorem proves P ≠ NP.', a: false,
      ex: 'False. P and NP share a resource bound and differ in determinism; this diagonal needs a gap in the amount of a resource.' }
  ];
  HS.Q = Q;

  const box = () => document.getElementById('pq');
  const S = { i: 0, list: Q.map(q => q.id), retry: false, att: {} };
  const D = () => { const p = store.data.practice; if (!p.first) p.first = {}; return p; };
  const byId = id => Q.find(q => q.id === id);
  function record(q, ok) {
    const p = D();
    if (!S.retry && p.first[q.id] == null) p.first[q.id] = ok;
    if (ok) (p.solved = p.solved || {})[q.id] = 1;
    store.save();
  }
  function shuffle(a, seed) { const r = HS.rnd(seed); const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  function render() {
    const el = box(); if (!el) return;
    if (S.i >= S.list.length) return summary();
    const q = byId(S.list[S.i]), first = D().first;
    const answered = Object.keys(first).length, right = Object.values(first).filter(Boolean).length;
    el.innerHTML = `<div class="pqhead"><p class="kick">${S.retry ? 'Retry' : 'Question'} ${S.i + 1} of ${S.list.length}</p><p class="muted">First-try score: ${right} / ${answered} answered</p></div>
      <div class="pbar"><span style="width:${(S.i / S.list.length) * 100}%"></span></div>
      <h2 class="pq-q">${fmt(q.q)}</h2><div id="pbody"></div><p class="fb" id="pfb" role="status" hidden></p>
      <div class="row pnav"><button type="button" id="pprev" ${S.i === 0 ? 'disabled' : ''}>← Previous</button><button type="button" id="pnext" class="primary">${S.i === S.list.length - 1 ? 'See my score' : 'Next →'}</button></div>`;
    const body = document.getElementById('pbody');
    ({ mc: mc, tf: tf, num: num, diag: diag, order: order })[q.type](body, q);
    document.getElementById('pprev').onclick = () => { S.i--; render(); };
    document.getElementById('pnext').onclick = () => { S.i++; render(); };
  }
  function fb(ok, html) { const f = document.getElementById('pfb'); f.hidden = false; f.className = 'fb ' + (ok ? 'ok' : 'no'); f.innerHTML = (ok ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + fmt(html) + (ok ? '' : ' Try again.'); }
  function mc(body, q) {
    const opts = document.createElement('div'); opts.className = 'opts';
    q.o.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = fmt(o); b.onclick = () => { const ok = i === q.a; b.classList.add(ok ? 'ok' : 'no'); if (ok) opts.querySelectorAll('button').forEach(x => (x.disabled = true)); record(q, ok); fb(ok, q.ex[i]); }; opts.appendChild(b); });
    body.appendChild(opts);
  }
  function tf(body, q) {
    const opts = document.createElement('div'); opts.className = 'opts two';
    [true, false].forEach(v => { const b = document.createElement('button'); b.type = 'button'; b.textContent = v ? 'True' : 'False'; b.onclick = () => { const ok = v === q.a; b.classList.add(ok ? 'ok' : 'no'); if (ok) opts.querySelectorAll('button').forEach(x => (x.disabled = true)); record(q, ok); fb(ok, q.ex); }; opts.appendChild(b); });
    body.appendChild(opts);
  }
  function num(body, q) {
    body.insertAdjacentHTML('beforeend', `<div class="row"><label class="sr" for="pn">Your answer</label><input id="pn" type="number" inputmode="numeric" placeholder="Your answer"><button type="button" id="pck" class="primary">Check</button></div>`);
    const inp = body.querySelector('#pn'), go = () => { if (inp.value === '') return; const ok = Number(inp.value) === q.ans; record(q, ok); fb(ok, ok ? q.ex : 'Hint: ' + q.hint); if (ok) inp.disabled = true; };
    body.querySelector('#pck').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  function diag(body, q) {
    const a = (S.att[q.id] = (S.att[q.id] || 0) + (body.dataset.keep ? 0 : 0));
    const r = HS.rnd(11 + a * 7), N = 4, M = Array.from({ length: N }, () => Array.from({ length: N }, () => (r() < 0.5 ? 'A' : 'R')));
    const d = Array(N).fill('?');
    const wrap = document.createElement('div'); wrap.className = 'dgrid';
    const draw = (marks) => {
      let html = '<table class="dtab"><thead><tr><th></th>' + M.map((_, j) => `<th>⟨M${j + 1}⟩</th>`).join('') + '</tr></thead><tbody>';
      M.forEach((row, i) => { html += `<tr><th>M${i + 1}</th>` + row.map((v, j) => `<td class="${v === 'A' ? 'A' : 'R'} ${i === j ? 'dg' : ''}">${v}</td>`).join('') + '</tr>'; });
      html += '<tr><th class="dd">D</th>' + d.map((v, j) => `<td><button type="button" data-j="${j}" class="dcell ${marks && marks[j] === false ? 'bad' : ''}" aria-label="D on ⟨M${j + 1}⟩: ${v === '?' ? 'not set' : v}">${v}</button></td>`).join('') + '</tr></tbody></table>';
      wrap.innerHTML = html;
      wrap.querySelectorAll('[data-j]').forEach(b => (b.onclick = () => { const j = +b.dataset.j; d[j] = d[j] === 'A' ? 'R' : 'A'; draw(); }));
    };
    draw(); body.appendChild(wrap);
    body.insertAdjacentHTML('beforeend', '<div class="row"><button type="button" id="dck" class="primary">Check D’s row</button><button type="button" id="dnew" class="ghost">New table</button></div>');
    body.querySelector('#dck').onclick = () => {
      const marks = d.map((v, j) => v !== '?' && v !== M[j][j]);
      const ok = marks.every(Boolean); draw(marks); record(q, ok);
      fb(ok, ok ? 'D disagrees with every $M_{i}$ on $⟨M_{i}⟩$, so D is none of these machines.' : 'Each cell of D’s row must be the opposite of the diagonal cell above it (row $i$, column $i$). Wrong cells are outlined.');
    };
    body.querySelector('#dnew').onclick = () => { S.att[q.id] = (S.att[q.id] || 0) + 1; render(); };
  }
  function order(body, q) {
    const lines = HS.PROOF.map(([a, r], i) => ({ i, a, r }));
    const sh = shuffle(lines, 5), picked = [];
    const wrap = document.createElement('div'); body.appendChild(wrap);
    const draw = () => {
      wrap.innerHTML = `<p class="muted">Your proof so far:</p><ol class="olist">${picked.map(p => `<li>${fmt(p.a)}</li>`).join('') || '<li class="muted">Tap a line below</li>'}</ol><div class="opts">${sh.filter(x => !picked.includes(x)).map(x => `<button type="button" data-i="${x.i}">${fmt(x.a)}</button>`).join('')}</div><div class="row"><button type="button" id="oundo" class="ghost">Undo</button><button type="button" id="oclr" class="ghost">Clear</button><button type="button" id="ock" class="primary" ${picked.length < lines.length ? 'disabled' : ''}>Check order</button></div>`;
      wrap.querySelectorAll('.opts [data-i]').forEach(b => (b.onclick = () => { picked.push(lines[+b.dataset.i]); draw(); }));
      wrap.querySelector('#oundo').onclick = () => { picked.pop(); draw(); };
      wrap.querySelector('#oclr').onclick = () => { picked.length = 0; draw(); };
      wrap.querySelector('#ock').onclick = () => {
        const ok = picked.every((p, k) => p.i === k); record(q, ok);
        fb(ok, ok ? 'That is the proof: assume, name the decider, same answers, pad, read off b, D flips, contradiction.' : 'The correct order: ' + HS.PROOF.map((p, k) => (k + 1) + '. ' + p[0]).join(' · '));
      };
    };
    draw();
  }
  function summary() {
    const el = box(), first = D().first;
    const right = Q.filter(q => first[q.id] === true).length, missed = Q.filter(q => first[q.id] === false), skipped = Q.filter(q => first[q.id] == null);
    const chs = [...new Set(missed.map(q => q.ch))].sort((a, b) => a - b);
    el.innerHTML = `<p class="kick">Your result</p><h2 class="pq-q">${right} of ${Q.length} right first time</h2>
      <div class="pbar"><span style="width:${(right / Q.length) * 100}%"></span></div>
      ${skipped.length ? `<p class="muted">${skipped.length} question${skipped.length > 1 ? 's' : ''} not answered yet.</p>` : ''}
      ${chs.length ? '<h3>Recommended scenes to review</h3><div class="row">' + chs.map(c => `<button type="button" data-ch="${c}">Chapter ${c + 1}: ${fmt(HS.ch[c].title)}</button>`).join('') + '</div>' : '<p class="fb ok">Nothing to review. You are ready for the exam notes.</p>'}
      <div class="row pnav">${missed.length ? '<button type="button" id="pretry" class="primary">Retry the ones I missed</button>' : ''}<button type="button" id="pagain" class="ghost">Start over</button><button type="button" id="pnotes" class="ghost">Open Exam notes</button></div>`;
    el.querySelectorAll('[data-ch]').forEach(b => (b.onclick = () => HS.app.setMode('learn', { ch: +b.dataset.ch, si: 0 })));
    const rt = el.querySelector('#pretry'); if (rt) rt.onclick = () => { S.retry = true; S.list = missed.map(q => q.id); S.i = 0; render(); };
    el.querySelector('#pagain').onclick = () => { reset(); render(); };
    el.querySelector('#pnotes').onclick = () => HS.app.setMode('notes');
  }
  function reset() { store.data.practice = {}; store.save(); S.i = 0; S.retry = false; S.list = Q.map(q => q.id); S.att = {}; }
  HS.practice = { render, reset, S };
})();
