/* Learn-mode content: 13 chapters, each a list of steps.
   Step fields: sc (scene id), p (scene params), t (time to stop at), from (start time),
   title, text, eq, simple, why, num, sym, formal, extra [[label, html]],
   act(box, st, api) renders an interactive area from state, check {q, o, a, ex[]},
   enter(st, api) runs on entering, focus [x, y, w, h] for small screens. */
(function () {
  const fmt = HS.fmt;
  const h = (tag, attrs, html) => { const e = document.createElement(tag); if (attrs) for (const k in attrs) { if (k.startsWith('on')) e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = fmt(String(html)); return e; };
  const row = (box, items) => { const r = h('div', { class: 'row' }); items.forEach(i => r.appendChild(i)); box.appendChild(r); return r; };
  const btn = (label, fn, extra) => h('button', Object.assign({ type: 'button', onclick: fn }, extra || {}), label);
  const say = (box, html, cls) => { const p = h('p', { class: 'fb ' + (cls || ''), role: 'status' }, html); box.appendChild(p); return p; };
  HS.ui = { h, row, btn, say };

  /* Symbol dictionary for chapter 3. */
  const SYM = {
    'n': ['$n$', 'The length of the input: how many symbols it has.', 'For the input 0110, $n = 4$.'],
    'f(n)': ['$f(n)$', 'A budget that depends on $n$. It is a function you choose.', 'If $f(n) = n^{2}$ and $n = 10$, the budget is 100 cells.'],
    'SPACE': ['$SPACE(…)$', 'A set of languages (decision problems): all those some deterministic Turing machine can decide within the given space.', '$SPACE(n)$ contains every problem decidable with a linear number of work cells.'],
    'O': ['$O(f(n))$', 'At most a constant times $f(n)$, once $n$ is large. Constant factors are ignored.', '$3n + 7$ is $O(n)$, because $3n + 7 ≤ 4n$ when $n ≥ 7$.'],
    'log': ['$log$', 'The logarithm, base 2 here: $log_{2} x$ is how many times you halve $x$ to reach 1.', '$log_{2} 1024 = 10$, so $f(n) = 1024$ gives $f(n) · log f(n) = 10,240$.'],
    '⊆': ['$⊆$', 'Subset: everything on the left is also on the right. The sets may be equal.', '{1, 2} ⊆ {1, 2} and {1} ⊆ {1, 2} are both true.'],
    '⊊': ['$⊊$', 'Strict subset: ⊆, and the right set has at least one extra member.', '{1} ⊊ {1, 2} is true; {1, 2} ⊊ {1, 2} is false.'],
    'L(D)': ['$L(D)$', 'The language decided by our machine $D$: the set of strings $D$ accepts. It is the extra member we build.', 'If $D$ accepts 0 and 11 and rejects everything else, $L(D)$ = {0, 11}.'],
    'constructible': ['space-constructible', 'Some machine, given $n$ (as $1^{n}$), can write down $f(n)$ using $O(f(n))$ space. So a machine can measure out exactly $f(n)$ cells.', '$n$, $n^{2}$, $2^{n}$, $log n$ and $n log n$ are all space-constructible.']
  };

  const ALG = [
    ['Read the input $w$ (length $n$)', 'D only sees $w$. Everything it needs must come from $w$.'],
    ['Check the format: is $w = ⟨M⟩ 1 0^{m}$?', 'Every input must get an answer, so badly shaped inputs are simply rejected.'],
    ['Extract the machine $M$ from $⟨M⟩$', 'The input itself names the machine D must disagree with.'],
    ['Compute the budget $f(n) · log f(n)$ and mark it off', 'Constructibility lets D measure. The fence keeps D within its own space bound.'],
    ['Simulate $M$ on the whole input $w$', 'Running $M$ on an input that starts with $⟨M⟩$ is the diagonal cell.'],
    ['Count the simulated steps', 'A machine that never halts would otherwise trap D forever.'],
    ['If $M$ halts inside the limits with answer $b$, output $1 − b$', 'The flip makes D disagree with $M$ on $w$.'],
    ['If $M$ leaves the fence or reaches the cutoff, reject', 'D must always halt and stay within its space. No flip happens here.']
  ];
  HS.ALG = ALG;

  const TF = [
    ['The space hierarchy theorem proves P ≠ NP.', false, 'P and NP use the same amount of time (polynomial). They differ in determinism, not in the amount of a resource, so a resource-gap diagonal does not apply.'],
    ['Space-constructibility is just a technicality; the proof works without it.', false, 'Without it, D cannot lay out its fence of the right size, and it would not know when to stop. The gap theorem shows strange functions really can break hierarchies.'],
    ['The log f factor is there to pay for the cost of simulating M.', false, 'Simulating a fixed machine costs only a constant factor. The sharper theorem separates any f from o(f); f · log f is just one convenient gap.'],
    ['The contradiction in the proof is M(⟨M⟩) = M(⟨M⟩) + 1.', false, 'The contradiction is b = 1 − b, which means 2b = 1. No bit satisfies that.'],
    ['The proof needs Cantor’s bijection with the real numbers.', false, 'It only needs a list of all Turing machine descriptions, and that list is countable.'],
    ['Padding lets each small-space machine be simulated on inputs long enough to fit and finish.', true, 'Exactly. For a fixed machine, constants are fixed, while log f(n) keeps growing with n.'],
    ['One input where D and M disagree is enough to show they decide different languages.', true, 'Two deciders decide the same language only if they agree on every input.'],
    ['It is fine if D runs forever on some inputs.', false, 'D must be a decider: SPACE classes are defined by machines that always halt. That is why D has a step counter.'],
    ['Counting up to 2^(f log f) steps needs 2^(f log f) cells of memory.', false, 'A binary counter needs only about log₂ of the value: about f · log f bits.'],
    ['For a fixed machine M, simulating it costs only a constant factor more space.', true, 'The constant depends on M’s tape alphabet and states, but not on n.'],
    ['The f · log f gap is the only gap for which a space hierarchy holds.', false, 'The sharper version separates SPACE(o(f)) from SPACE(f). The log factor is a convenient sufficient gap, not a necessary one.'],
    ['D’s enumeration must first remove every machine that breaks the space bound.', false, 'No filtering is needed. Every description gets inputs; each O(f)-space decider is defeated on long enough padded inputs, and other machines are not candidates anyway.']
  ];
  HS.TF = TF;

  const sliderAct = (label, min, max, key, fmtv) => (box, st, api) => {
    const id = 'sl-' + key;
    box.appendChild(h('label', { for: id }, label + ' <b>' + st[key] + '</b>'));
    const r = h('input', { id, type: 'range', min, max, step: 1, value: st[key] });
    r.oninput = () => { st[key] = +r.value; box.querySelector('label b').textContent = r.value; if (fmtv) out.innerHTML = fmt(fmtv(st)); };
    box.appendChild(r);
    const out = h('p', { class: 'out' }, fmtv ? fmtv(st) : '');
    box.appendChild(out);
  };

  HS.ch = [
  /* ===== 1 ===== */
  { title: 'What is the actual problem?', steps: [
    { sc: 'computers', t: 4, title: 'Two computers, two budgets',
      text: 'Computer A may use $n$ memory cells. Computer B may use $n^{2}$. For $n = 100$ that is 100 cells against 10,000. Drag the slider to change $n$.',
      act: sliderAct('Input size n =', 4, 100, 'n', st => `A: ${st.n.toLocaleString()} cells · B: ${(st.n * st.n).toLocaleString()} cells · B has ${st.n}× more`),
      why: 'Memory budgets are functions of the input size $n$: bigger inputs are allowed more memory. Before any proof we need a concrete picture of "more memory".',
      num: '$n = 10$: 10 against 100. $n = 50$: 50 against 2,500. $n = 100$: 100 against 10,000. The gap itself keeps growing.',
      sym: '$n$ is the length of the input. $n^{2}$ means $n × n$.' },
    { sc: 'computers', t: 6.3, title: 'The question',
      text: 'Computer B has enough memory to do everything Computer A can do. But can B solve a problem that A cannot solve within its memory limit? Make a guess.',
      act: (box, st) => {
        const R = {
          yes: 'Most people say yes, and it turns out to be true. But "B has more room" is not yet a proof: maybe every problem B solves could be solved more cleverly with less memory.',
          no: 'A reasonable worry: maybe every problem B solves can be solved more cleverly with less memory. The theorem will show that this is not the case.',
          ns: 'That is the honest answer before seeing a proof. Intuition says yes, but intuition is not a proof.'
        };
        row(box, [['yes', 'Yes'], ['no', 'No'], ['ns', 'I’m not sure']].map(([k, l]) => btn(l, () => { st.guess = k; HS.app.redraw(); }, { 'aria-pressed': st.guess === k })));
        if (st.guess) say(box, R[st.guess] + ' The answer is yes, and the rest of this journey proves it.');
      } },
    { sc: 'computers', t: 9.6, title: 'A bigger budget is not a proof',
      text: '"B can do everything A can" is easy: B can simply ignore its extra memory. That is containment, $SPACE(n) ⊆ SPACE(n^{2})$. The hard part is to show that B can do something A cannot.',
      simple: 'Owning a bigger toolbox does not automatically mean you can build something new. You have to show the new thing.',
      why: 'Many famous questions, like P vs NP, are stuck exactly here: one class is known to sit inside another, but nobody can prove the inclusion is strict.' },
    { sc: 'computers', t: 13.2, title: 'Our goal: strict containment',
      eq: '$SPACE(n) ⊊ SPACE(n^{2})$',
      text: 'The symbol ⊊ means "inside, and not equal". To prove it we must exhibit one problem that B solves and A cannot. The whole journey builds that one problem.',
      sym: '⊆: everything on the left is also on the right; the sets may be equal.<br>⊊: ⊆, and the right side has at least one extra member.',
      check: { q: 'What must we show to prove $SPACE(n) ⊊ SPACE(n^{2})$?', o: ['That $n^{2}$ is bigger than $n$', 'That some problem is solvable with $O(n^{2})$ memory but not with $O(n)$ memory', 'That every problem needs $n^{2}$ memory', 'That Computer B is faster'], a: 1,
        ex: ['True, but bigger budgets alone prove nothing about problems.', 'Yes. One problem in the gap is all we need.', 'No: most problems need much less.', 'Speed is time, not space, and is not the question.'] } }
  ] },

  /* ===== 2 ===== */
  { title: 'What does space mean?', steps: [
    { sc: 'space', t: 1.4, title: 'Two tapes',
      text: 'Our machine has a read-only input tape holding the input $w$, of length $n$, and a separate work tape for scratch notes.',
      sym: '$n = |w|$, the number of input symbols. A work cell is one square of the work tape.',
      why: 'Keeping the input separate lets us talk about memory smaller than the input, like $log n$. If the input counted, every machine would use at least $n$.' , focus: [40, 150, 1520, 300] },
    { sc: 'space', t: 9.4, title: 'Time versus space',
      text: 'Watch the two counters. Time counts steps. Space counts distinct work cells ever used. Revisiting a cell adds time but not space.',
      num: 'Here: 22 steps of time but only 4 cells of space, and $4 = log_{2} 16$.',
      check: { q: 'A machine runs 1,000,000 steps but only ever uses work cells 1 to 5. Its space on this input is…', o: ['5 cells', '1,000,000 cells', '5,000,000 cells', 'It depends on the time'], a: 0,
        ex: ['Right: space counts distinct cells, however often they are reused.', 'That is the time, not the space.', 'Steps and cells are not multiplied.', 'Space and time are measured separately.'] }, focus: [40, 150, 1520, 380] },
    { sc: 'space', t: 13.4, title: 'Budgets grow at different speeds',
      text: 'Compare four budgets as functions of $n$. Drag $n$ and watch how much faster $n^{2}$ grows than $log_{2} n$.',
      act: sliderAct('n =', 2, 64, 'n', st => { const n = st.n, L = Math.log2(n); return `log₂ n = ${HS.nfmt(L)} · n = ${n} · n log₂ n = ${HS.nfmt(n * L)} · n² = ${(n * n).toLocaleString()}`; }),
      num: '$n = 16$: 4, 16, 64, 256. $n = 64$: 6, 64, 384, 4,096.', focus: [40, 540, 1520, 340] },
    { sc: 'space', t: 17, title: 'The class SPACE(f(n))',
      eq: '$SPACE(f(n))$ = { languages decidable with $O(f(n))$ work cells }',
      text: 'A decision problem is a yes/no question, written as a language: the set of inputs whose answer is yes. $SPACE(f(n))$ collects every language that some deterministic Turing machine decides using $O(f(n))$ work cells on inputs of length $n$.',
      sym: '$f(n)$: a budget function such as $n$, $n^{2}$ or $log n$.<br>$O(f(n))$: at most a constant times $f(n)$ for large $n$.<br>Deterministic: exactly one possible move at every step.',
      formal: '$SPACE(f(n))$ = { $L$ : some deterministic TM decides $L$ and uses $O(f(n))$ work-tape cells on every input of length $n$ }.',
      check: { q: 'A decider uses at most $3n + 7$ work cells on inputs of length $n$. Its language is in…', o: ['$SPACE(n)$', '$SPACE(1)$', 'only $SPACE(n^{2})$', '$SPACE(log n)$'], a: 0,
        ex: ['Yes: $3n + 7 = O(n)$. Constants do not matter.', '$O(1)$ would be a fixed number of cells, not growing with $n$.', 'It is in $SPACE(n^{2})$ too, but also in the smaller $SPACE(n)$.', '$3n + 7$ grows faster than $log n$.'] } }
  ] },

  /* ===== 3 ===== */
  { title: 'Understanding the theorem', steps: [
    { sc: 'theorem', t: 3.4, title: 'Two sets of languages',
      text: 'Think of every decision problem as a dot. The small box holds those decidable in $O(f(n))$ space; the big box those decidable in $O(f(n) · log f(n))$ space.',
      why: 'Turning "more power" into "a bigger set" makes the goal precise: find a dot outside the small box.' },
    { sc: 'theorem', t: 6.8, title: '⊆ versus ⊊',
      text: 'Watch the small box grow until it fills the big one. ⊆ allows that: "inside or equal". ⊊ forbids it: something must be left over.',
      act: (box, st, api) => row(box, [btn('Replay the ⊆ demo', () => api.play(3.6, 6.8))]),
      check: { q: 'If $A ⊊ B$, which must be true?', o: ['$B$ has at least one element that $A$ lacks', '$A$ has an element that $B$ lacks', '$A$ and $B$ are equal', '$A$ is empty'], a: 0,
        ex: ['Right: that extra element is what "strict" means.', 'No: ⊆ forbids that.', 'No: ⊊ rules out equality.', 'Not necessarily.'] } },
    { sc: 'theorem', t: 8.4, title: 'One extra language',
      text: 'Our entire goal is to construct this one extra language. We will build a machine $D$; its language $L(D)$ will sit inside the big box but outside the small one.',
      why: 'To prove a set is bigger, a single witness is enough.' },
    { sc: 'theorem', t: 11, title: 'The fine print',
      text: 'The theorem needs two conditions: $f(n) ≥ log n$, and $f$ is space-constructible, meaning some machine, given $n$, can mark off exactly $f(n)$ cells using $O(f(n))$ space.',
      num: '$n$, $n^{2}$, $2^{n}$, $log n$ and $n log n$ are all space-constructible. Almost every natural function is.',
      why: 'D must lay out a fence of exactly the right size before it starts; constructibility lets it measure. $f(n) ≥ log n$ lets D track positions in its input within its budget.' },
    { sc: 'theorem', t: 14, title: 'The theorem, symbol by symbol',
      eq: 'If $f(n) ≥ log n$ is space-constructible, then $SPACE(f(n)) ⊊ SPACE(f(n) · log f(n))$',
      text: 'Click any symbol below to see what it means, with an example.',
      act: (box, st) => {
        const parts = [['SPACE', 'SPACE'], ['(', null], ['f(n)', 'f(n)'], [') ', null], ['⊊', '⊊'], [' SPACE', 'SPACE'], ['(', null], ['f(n)', 'f(n)'], [' · ', null], ['log', 'log'], [' f(n)', 'f(n)'], [')', null]];
        const f = h('p', { class: 'symeq' });
        parts.forEach(([s, k]) => { if (!k) f.appendChild(document.createTextNode(s)); else { const b = btn('', () => { st.sym = k; HS.app.redraw(); }, { class: 'sym' + (st.sym === k ? ' on' : ''), 'aria-pressed': st.sym === k }); b.innerHTML = fmt('$' + s.trim() + '$'); f.appendChild(b); } });
        box.appendChild(f);
        row(box, [['n', 'n'], ['O', 'O(f(n))'], ['⊆', '⊆'], ['L(D)', 'L(D)'], ['constructible', 'space-constructible']].map(([k, l]) => { const b = btn('', () => { st.sym = k; HS.app.redraw(); }, { class: 'sym' + (st.sym === k ? ' on' : ''), 'aria-pressed': st.sym === k }); b.innerHTML = fmt(k === 'constructible' ? l : '$' + l + '$'); return b; }));
        if (st.sym && SYM[st.sym]) { const [s, d, e] = SYM[st.sym]; say(box, `<b>${s}</b>: ${d}<br><span class="ex">Example: ${e}</span>`); }
      } },
    { sc: 'theorem', t: 14, title: 'Try it with f(n) = n',
      eq: '$SPACE(n) ⊊ SPACE(n log n)$',
      text: 'Substitute $f(n) = n$. Then $f(n) · log f(n) = n log n$, and the theorem says some problem needs more than $O(n)$ space but fits in $O(n log n)$.',
      num: '$n = 1,024$: $f(n) = 1,024$ and $f(n) · log_{2} f(n) = 1,024 × 10 = 10,240$.',
      check: { q: 'Substitute $f(n) = n^{2}$. What is $f(n) · log f(n)$?', o: ['$n^{2} log n$', '$2n^{2} log n$', '$n^{2} + log n$', '$n log n^{2}$'], a: 1,
        ex: ['Close, but $log(n^{2}) = 2 log n$, giving $2n^{2} log n$ (which is $O(n^{2} log n)$).', 'Yes: $n^{2} · log(n^{2}) = n^{2} · 2 log n$.', 'The two parts are multiplied, not added.', 'The first factor is $f(n) = n^{2}$, not $n$.'] } },
    { sc: 'theorem', t: 14, title: 'Two claims to prove',
      text: 'Proving ⊊ splits into two jobs, tracked by the checklist at the top. Claim 1: $L(D) ∉ SPACE(f(n))$. Claim 2: $L(D) ∈ SPACE(f(n) · log f(n))$. With the easy containment $SPACE(f) ⊆ SPACE(f log f)$, they give the theorem.',
      formal: '<b>Theorem.</b> If $f(n) ≥ log n$ is space-constructible, then $SPACE(f(n)) ⊊ SPACE(f(n) · log f(n))$.',
      check: { q: 'Which claim says $L(D)$ is NOT in the small class?', o: ['Claim 1', 'Claim 2'], a: 0, ex: ['Yes: $L(D) ∉ SPACE(f(n))$.', 'Claim 2 puts $L(D)$ inside the big class.'] } }
  ] },

  /* ===== 4 ===== */
  { title: 'What is a machine and its encoding?', steps: [
    { sc: 'encode', t: 1.4, title: 'A machine is a procedure',
      text: 'A Turing machine is a fixed procedure: a finite set of states and rules such as "in state $q_{1}$ reading 0, write 1, move right, go to $q_{2}$".',
      sym: '$q_{0}, q_{1}, q_{2}$ are states. Arrows are transitions between them.', focus: [20, 120, 620, 465] },
    { sc: 'encode', t: 4.7, title: 'Machines can be written as strings',
      text: 'Every machine can be written down as a binary string, its description. We write $⟨M⟩$ for the description of $M$.',
      num: 'The string 1011011001011100 here is an illustrative example. A real encoding lists every transition rule in a fixed format.',
      why: 'Once machines are strings, a machine can read another machine, or itself, as input. Diagonalization needs exactly that.' },
    { sc: 'encode', t: 7.3, title: 'Running a machine on a description',
      eq: '$M(w)$: run $M$ on input $w$ &nbsp;·&nbsp; $M(⟨M⟩)$: run $M$ on its own description',
      text: 'Nothing strange happens here: $⟨M⟩$ is just a string, so $M$ can be run on it like on any other input.' },
    { sc: 'encode', t: 8.7, title: 'Deciders always halt',
      text: 'A decider halts on every input, with accept (1) or reject (0). Space classes are defined using deciders.',
      why: 'We need answers we can flip. A machine that never answers gives nothing to flip, which is also why $D$ itself must always halt.' },
    { sc: 'encode', t: 12.7, title: 'The language of a machine',
      eq: '$L(M)$ = { $w$ : $M$ accepts $w$ }',
      text: 'The language of $M$ is the set of strings it accepts. $L(D)$ is the language decided by our machine $D$.',
      sym: '$L(M)$ is a set of strings, not a machine. Machines decide languages.', focus: [60, 480, 820, 410] },
    { sc: 'encode', t: 17, title: 'Same language means same answers everywhere',
      text: 'Two deciders decide the same language only if they agree on every input. One disagreement, like on input 10 here, already makes the languages different.',
      check: { q: 'Deciders $M_{1}$ and $M_{2}$ agree on a million inputs but disagree on one. Do they decide the same language?', o: ['No', 'Yes', 'Only for short inputs'], a: 0,
        ex: ['Right: the language contains that input for one machine and not the other.', 'One disagreement puts a string in one language and not the other.', 'Languages are sets; one different member makes them different.'] }, focus: [860, 480, 700, 410] }
  ] },

  /* ===== 5 ===== */
  { title: 'Cantor’s diagonal warm-up', steps: [
    { sc: 'cantor', p: { N: 4 }, t: 2.8, title: 'Can we escape a list?',
      text: 'Here are four lists of bits. Can we write a new list of four bits that is different from every one of them?',
      why: 'This is the trick behind the whole proof, in its simplest form.', focus: [380, 130, 820, 615] },
    { sc: 'cantor', p: { N: 4 }, t: 2.8, title: 'Build the new list',
      text: 'Walk down the diagonal. At spot $i$ of list $i$, write the opposite bit.',
      act: (box, st) => {
        const N = st.N, k = st.k;
        if (st.anim) { say(box, 'Moving the flipped bit into the new list…'); return; }
        if (k >= N) { say(box, 'Done. The new list is <b>' + st.diag.map(b => 1 - b).join('') + '</b>.', 'ok'); return; }
        box.appendChild(h('p', { class: 'q' }, `Spot ${k + 1} of list ${k + 1} is <b>${st.diag[k]}</b>. What do you write in the new list?`));
        const go = () => { st.fb = null; st.anim = { j: k, t0: performance.now() }; HS.app.redraw(); };
        row(box, [btn('0', () => { if (st.diag[k] === 1) go(); else { st.fb = 'Not quite: write the opposite of ' + st.diag[k] + '.'; HS.app.redraw(); } }), btn('1', () => { if (st.diag[k] === 0) go(); else { st.fb = 'Not quite: write the opposite of ' + st.diag[k] + '.'; HS.app.redraw(); } }), btn('Show me', go, { class: 'ghost' })]);
        if (st.fb) say(box, st.fb, 'no');
      }, focus: [380, 130, 820, 615] },
    { sc: 'cantor', p: { N: 4 }, t: 2.8, title: 'Pick any list',
      text: 'Choose any original list, on the stage or with the buttons. The diagonal guarantees a disagreement with it.',
      enter: st => { if (st.k < st.N) st.k = st.N; },
      act: (box, st) => {
        row(box, st.diag.map((b, i) => btn('List ' + (i + 1), () => { st.sel = i; HS.app.redraw(); }, { 'aria-pressed': st.sel === i })));
        if (st.sel != null) { const b = st.diag[st.sel]; say(box, `List ${st.sel + 1} has <b>${b}</b> at spot ${st.sel + 1}. The new list has <b>${1 - b}</b> there. Different!`, 'ok'); }
      }, focus: [380, 130, 1200, 615] },
    { sc: 'cantor', p: { N: 4 }, t: 2.8, title: 'Why one difference is enough',
      text: 'Two lists are equal only if they match at every spot. One mismatch makes them different. Our new list mismatches list $i$ at spot $i$, for every $i$.',
      enter: st => { if (st.k < st.N) st.k = st.N; },
      check: { q: 'The new list is guaranteed to differ from list 3 at which spot?', o: ['Spot 3', 'Spot 1', 'Every spot', 'No spot'], a: 0,
        ex: ['Yes: the diagonal flips spot 3 of list 3.', 'Spot 1 was flipped from list 1, not list 3.', 'Only one spot is guaranteed, and one is enough.', 'Then the trick would fail; but spot 3 always differs.'] } },
    { sc: 'cantor', p: { N: 4 }, t: 2.8, title: 'What about infinite lists?',
      text: 'The argument never used the number 4. For an infinite list of infinite lists, flip spot $i$ of list $i$ for every $i$: the result differs from every list in the table, so it is not in the table.',
      enter: st => { if (st.k < st.N) st.k = st.N; },
      simple: 'Whatever list you point at, the new list disagrees with it somewhere. So it cannot be any list in the table, however long the table is.' },
    { sc: 'cantor', p: { N: 6 }, auto: 1, from: 0, t: 16.5, title: 'Same idea, bigger table',
      text: 'The same construction with six lists, played automatically.' }
  ] },

  /* ===== 6 ===== */
  { title: 'Diagonalization with machines', steps: [
    { sc: 'grid', p: { N: 4 }, t: 2, title: 'A table of machines', enter: st => { st.wiz = false; },
      text: 'Rows are machines $M_{1}, M_{2}, …$. Columns are inputs: their descriptions $⟨M_{1}⟩, ⟨M_{2}⟩, …$. Each cell is what that machine does on that input: A = accept = 1, R = reject = 0.',
      sym: 'Row $M_{i}$: one machine. Column $⟨M_{j}⟩$: one input string. Cell $(i, j)$: the answer $M_{i}(⟨M_{j}⟩)$.', focus: [300, 120, 1260, 600] },
    { sc: 'grid', p: { N: 4 }, t: 2, title: 'Build D, one diagonal cell at a time', enter: st => { st.wiz = true; },
      text: 'For each machine, look at where its row meets its own column, and make $D$ answer the opposite.',
      act: (box, st) => {
        const N = st.N, k = st.k;
        if (st.anim) { say(box, 'Moving D’s answer into D’s row…'); return; }
        if (k >= N) { say(box, 'D’s row is complete. D differs from every machine in the table.', 'ok'); return; }
        const s = st.diag[k], m = 'M' + (k + 1);
        if (st.last) say(box, st.last, 'ok');
        if (st.ph === 0) {
          box.appendChild(h('p', { class: 'q' }, `Row ${m} is highlighted: all of ${m}’s answers.`));
          row(box, [btn('Highlight its column', () => { st.ph = 1; st.last = null; HS.app.redraw(); })]);
        } else {
          box.appendChild(h('p', { class: 'q' }, `Column ⟨${m}⟩ is ${m}’s own description. Where they meet: ${m} run on ⟨${m}⟩ ${s === 'A' ? '<b>accepts (1)</b>' : '<b>rejects (0)</b>'}. What should D output on ⟨${m}⟩?`));
          const go = () => { st.fb = null; st.last = `D now differs from ${m} on input ⟨${m}⟩.`; st.anim = { j: k, t0: performance.now() }; HS.app.redraw(); };
          const wrong = () => { st.fb = `Not quite. D must disagree with ${m} on this input, so it gives the opposite answer.`; HS.app.redraw(); };
          row(box, [btn('A (accept)', s === 'R' ? go : wrong), btn('R (reject)', s === 'A' ? go : wrong), btn('Show me', go, { class: 'ghost' })]);
          if (st.fb) say(box, st.fb, 'no');
        }
      }, focus: [300, 120, 1260, 620] },
    { sc: 'grid', p: { N: 4 }, t: 2, title: 'Click any machine',
      text: 'Pick a machine, on the stage or with the buttons, to see where D disagrees with it.',
      enter: st => { if (st.k < st.N) { st.k = st.N; st.ph = 0; } },
      act: (box, st) => {
        row(box, st.diag.map((s, i) => btn('M' + (i + 1), () => { st.sel = i; HS.app.redraw(); }, { 'aria-pressed': st.sel === i })));
        if (st.sel != null) { const s = st.diag[st.sel]; say(box, `On input ⟨M${st.sel + 1}⟩: M${st.sel + 1} ${s === 'A' ? 'accepts' : 'rejects'}, D ${s === 'A' ? 'rejects' : 'accepts'}. So M${st.sel + 1} does not decide L(D).`, 'ok'); }
      },
      extra: [['Why is one difference enough?', 'If $M_{i}$ decided the same language as $D$, the two would agree on every input. They disagree on $⟨M_{i}⟩$, so $M_{i}$ does not decide $L(D)$. One disagreement per machine rules out every machine.']], focus: [300, 120, 1260, 640] },
    { sc: 'grid', p: { N: 4 }, t: 2, title: 'The picture versus the real construction',
      enter: st => { if (st.k < st.N) { st.k = st.N; st.ph = 0; } },
      text: 'The table builds intuition. The real $D$ differs in a few honest ways:',
      act: box => {
        box.insertAdjacentHTML('beforeend', fmt(`<div class="scroll"><table><thead><tr><th>Picture</th><th>Real proof</th></tr></thead><tbody>
<tr><td>Input $⟨M_{i}⟩$</td><td>Input $⟨M⟩ 1 0^{m}$, padded and long</td></tr>
<tr><td>Every cell has an answer</td><td>$M$ may loop or need too much space; D uses a fence and a step cutoff</td></tr>
<tr><td>D flips every diagonal cell</td><td>D flips only when the simulation finishes within its limits</td></tr>
<tr><td>A table on the board</td><td>D never builds a table; it simulates one machine on one input</td></tr></tbody></table></div>`));
      },
      why: 'We enumerate all Turing machine descriptions; there is no need for an algorithm that picks out the small-space deciders. Each $O(f(n))$-space decider is defeated on a long enough padded input. Other machines are not candidates for deciding $L(D)$ in small space, so it does not matter what happens with them.',
      check: { q: 'Does D need to know in advance which machines use $O(f(n))$ space?', o: ['No: every description gets a turn, and each small-space decider is defeated on long padded inputs', 'Yes, otherwise the proof fails', 'Yes, D filters them out first'], a: 0,
        ex: ['Exactly. No filtering is needed.', 'The proof never needs that information.', 'Deciding which machines use small space is not something D does at all.'] } },
    { sc: 'grid', p: { N: 8 }, auto: 1, from: 0, t: 27, title: 'The full picture',
      text: 'The same idea with eight machines, played automatically.' }
  ] },

  /* ===== 7 ===== */
  { title: 'How machine D works', steps: [
    { sc: 'inside', p: { mode: 'acc' }, t: 1.5, title: 'D as an algorithm',
      text: 'On input $w$, D runs four stations. Here is the full algorithm. Open any line to see why it is there.',
      act: box => { const ol = h('ol', { class: 'alg' }); HS.ALG.forEach(([a, w]) => { const li = h('li'); const d = h('details'); d.appendChild(h('summary', null, a)); d.appendChild(h('p', null, w)); li.appendChild(d); ol.appendChild(li); }); box.appendChild(ol); } },
    { sc: 'inside', p: { mode: 'acc' }, t: 5.2, title: 'Steps 1–4: check and budget',
      text: 'D checks that $w$ has the shape $⟨M⟩ 1 0^{m}$, reads off $M$, then marks a fence of $f(n) · log f(n)$ cells.',
      why: 'The shape check gives every input an answer. The fence keeps D inside its own budget, and it needs constructibility to measure the fence.' },
    { sc: 'inside', p: { mode: 'acc' }, t: 12.6, title: 'Steps 5–6: simulate and count',
      text: 'Inside the fence, D runs $M$ step by step on the whole input $w$, counting steps as it goes.' },
    { sc: 'inside', p: { mode: 'acc' }, t: 19, title: 'Steps 7–8: flip, or reject',
      text: 'Here $M$ accepted within the limits, so $b = 1$ and D outputs $1 − b = 0$: reject. D flips only when the simulation finishes within its limits.' },
    { sc: 'inside', p: { mode: 'acc' }, t: 19, title: 'Try all five scenarios',
      text: 'Choose a scenario and watch the token’s path through D.',
      act: (box, st, api) => {
        row(box, HS.MODES.map(([k, l]) => btn(l, () => { api.remount({ mode: k }); }, { 'aria-pressed': (st.mode || 'acc') === k })));
        const R = { acc: 'M accepts in time → D rejects (flip).', rej: 'M rejects in time → D accepts (flip).', loop: 'M still running at the cutoff → D rejects (no flip).', hog: 'M leaves the fence → D rejects (no flip).', bad: 'w is not ⟨M⟩10…0 → D rejects (nothing to simulate).' };
        say(box, R[st.mode || 'acc']);
      },
      check: { q: 'M is still running when D’s step counter reaches the cutoff. What does D output?', o: ['Reject, without flipping anything', 'Accept, because it flips', 'It keeps waiting', 'Whatever M eventually outputs'], a: 0,
        ex: ['Yes. Hitting a limit always means reject.', 'There is no answer b to flip.', 'D must halt, so it cannot wait forever.', 'D never learns that answer.'] } }
  ] },

  /* ===== 8 ===== */
  { title: 'Why do we need padding?', steps: [
    { sc: 'pad', t: 1, title: 'The padded input',
      eq: '$w = ⟨M⟩ 1 0^{m}$',
      text: 'The real input to D has three parts: the description $⟨M⟩$ (navy), a separator 1 (amber), and $m$ padding zeros (grey).',
      sym: '$0^{m}$ means $m$ zeros in a row, not 0 to the power $m$. $|w| = n$ is the total length.',
      why: 'The separator 1 tells D where the description ends, so it can extract $M$ however many zeros follow.', focus: [40, 110, 1520, 240] },
    { sc: 'pad', t: 5.2, title: 'Padding grows n, keeps M',
      text: 'Each zero adds one to the input length $n$ but never changes which machine is described.',
      act: (box, st) => {
        row(box, [btn('+ Add zero', () => { st.m++; HS.app.redraw(); }), btn('+ Add 10 zeros', () => { st.m += 10; HS.app.redraw(); }), btn('− Remove zero', () => { st.m = Math.max(0, st.m - 1); HS.app.redraw(); }), btn('Reset', () => { st.m = 0; HS.app.redraw(); }, { class: 'ghost' })]);
        say(box, `m = ${st.m} zeros, n = ${st.m + 4}. The machine is still ⟨M⟩ = 101.`);
      }, focus: [40, 110, 1520, 240] },
    { sc: 'pad', t: 5.2, title: 'A concrete example',
      enter: st => { st.c = 5; },
      text: 'Take $f(n) = n$. Suppose simulating $M$ needs $5n$ cells (constants included), while D’s fence has $n log_{2} n$ cells. Click a row to jump there.',
      act: (box, st) => {
        const c = st.c || 5, ns = [4, 8, 16, 32, 64];
        let t = '<div class="scroll"><table class="click"><thead><tr><th>n</th><th>M needs ' + c + 'n</th><th>D has n log₂ n</th><th>Fits?</th></tr></thead><tbody>';
        ns.forEach(n => { const need = c * n, have = n * Math.log2(n), on = st.m + 4 === n; t += `<tr data-n="${n}" tabindex="0" class="${on ? 'on' : ''}"><td>${n}</td><td>${need}</td><td>${HS.nfmt(have)}</td><td>${have >= need ? 'yes' : 'no'}</td></tr>`; });
        box.insertAdjacentHTML('beforeend', t + '</tbody></table></div>');
        box.querySelectorAll('tr[data-n]').forEach(r => { const go = () => { st.m = +r.dataset.n - 4; HS.app.redraw(); }; r.onclick = go; r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
        row(box, [btn('+ Add zero', () => { st.m++; HS.app.redraw(); }), btn('+ Add 10 zeros', () => { st.m += 10; HS.app.redraw(); }), btn('− Remove zero', () => { st.m = Math.max(0, st.m - 1); HS.app.redraw(); })]);
      },
      num: '$n = 32$: $5 × 32 = 160$ and $32 × log_{2} 32 = 32 × 5 = 160$. They meet exactly. At $n = 64$: 320 against 384, so M fits.' },
    { sc: 'pad', t: 13, title: 'Find the crossing for any c',
      eq: 'For any fixed constant $c$: $log f(n) ≥ c$ once $n$ is large enough',
      text: 'Change the constant $c$. With $f(n) = n$ the crossing is at $n = 2^{c}$, because $c · n ≤ n log_{2} n$ exactly when $log_{2} n ≥ c$.',
      act: (box, st) => {
        box.appendChild(h('label', { for: 'sl-c' }, 'c = <b>' + (st.c || 5) + '</b>'));
        const r = h('input', { id: 'sl-c', type: 'range', min: 2, max: 10, step: 1, value: st.c || 5 }); r.oninput = () => { st.c = +r.value; box.querySelector('label b').textContent = r.value; }; box.appendChild(r);
        row(box, [btn('+ Add 10 zeros', () => { st.m += 10; HS.app.redraw(); }), btn('Jump to the crossing', () => { st.m = Math.max(0, 2 ** (st.c || 5) - 4); HS.app.redraw(); }), btn('Reset', () => { st.m = 0; HS.app.redraw(); }, { class: 'ghost' })]);
      },
      simple: 'Whatever constant $c$ you pick, $log n$ eventually grows bigger than it. Padding is how we reach that "eventually".' },
    { sc: 'pad', t: 16, title: 'Padding helps the step bound too',
      text: 'A fixed $O(f(n))$-space decider halts within $2^{O(f(n))}$ steps, which is below D’s cutoff $2^{f(n) · log f(n)}$ once $n$ is large. Long padding takes us there as well.',
      check: { q: 'Why does D’s input end in zeros?', o: ['To make the input long enough for M to fit in the fence and halt before the cutoff, without changing M', 'To make M accept', 'Because D can only read zeros', 'To make the input shorter'], a: 0,
        ex: ['Exactly.', 'Padding does not control M’s answer.', 'D reads any symbols; the zeros only add length.', 'Padding makes it longer.'] } }
  ] },

  /* ===== 9 ===== */
  { title: 'Why do we need a step counter?', steps: [
    { sc: 'counter', t: 8.6, title: 'A machine that repeats itself',
      text: 'This machine moves through configurations C1, C2, C3, C4, C5, then reaches C3 again. From then on it cycles forever.',
      why: 'If D waited for every machine to finish, D itself might never halt, and then D would not be a decider.', focus: [40, 260, 800, 610] },
    { sc: 'counter', t: 8.6, title: 'What is a configuration?',
      text: 'A configuration is a full snapshot: the current state, the work tape contents and the head positions. A deterministic machine in the same configuration always does the same thing next.',
      formal: 'With $s$ work cells, the number of configurations is at most $|Q| · (n + 2) · s · |Γ|^{s}$. When $s ≥ log n$ this is $2^{O(s)}$.',
      sym: '$Q$: the set of states. $Γ$: the tape alphabet. $n + 2$: input head positions, including the two end markers.',
      num: '2 states, $n = 16$, $s = 4$ cells, alphabet {0, 1, _}: $2 · 18 · 4 · 3^{4} = 11,664$ configurations. Large, but finite.', focus: [40, 260, 800, 610] },
    { sc: 'counter', t: 12, title: 'The cutoff',
      eq: 'cutoff $= 2^{f(n) · log f(n)}$ steps',
      text: 'D stops after $2^{f(n) · log f(n)}$ simulated steps and rejects. A fixed decider using $O(f(n))$ space has at most $2^{O(f(n))}$ configurations; a halting run never repeats one, so it halts within that many steps, which is below the cutoff for long enough inputs.',
      why: 'Careful: reaching the cutoff does not prove that the simulated machine loops. D simply stops waiting. All the proof needs is that small-space deciders never reach the cutoff on long padded inputs.' },
    { sc: 'counter', t: 12.8, title: 'Counting needs few bits',
      text: 'Try some values. The number of bits grows like $log_{2}$ of the value, much more slowly than the value itself.',
      act: (box, st) => {
        row(box, [8, 16, 32, 1024].map(v => btn(String(v), () => { st.v = v; HS.app.redraw(); }, { 'aria-pressed': st.v === v })));
        row(box, [btn('+1', () => { st.v = Math.min(4095, st.v + 1); HS.app.redraw(); }), btn('×2', () => { st.v = Math.min(4095, st.v * 2); HS.app.redraw(); }), btn('Reset', () => { st.v = 1; HS.app.redraw(); }, { class: 'ghost' })]);
        say(box, `${st.v.toLocaleString()} in binary is ${st.v.toString(2)}: <b>${HS.bits(st.v)} bits</b>.`);
      },
      num: '8 = 1000 needs 4 bits. 16 = 10000 needs 5. 32 needs 6. 1024 needs 11.', focus: [840, 400, 740, 280] },
    { sc: 'counter', t: 20, title: 'log₂(2ˣ) = x',
      eq: '$log_{2}(2^{x}) = x$',
      text: 'So a counter that reaches $2^{f(n) · log f(n)}$ needs about $f(n) · log f(n)$ bits: $O(f(n) log f(n))$ space. Counting to an exponential number is not the same as using exponential memory.',
      check: { q: 'A counter must count up to $2^{x}$. About how many bits does it need?', o: ['About $x$', 'About $2^{x}$', 'About $x^{2}$', 'About $log x$'], a: 0,
        ex: ['Yes: $x + 1$ bits, which is $O(x)$.', 'That is the value, not the number of digits.', 'Too many: the bit count grows linearly in $x$.', 'Too few: $2^{x}$ has $x + 1$ binary digits.'] } }
  ] },

  /* ===== 10 ===== */
  { title: 'Claim 1: proof by contradiction', steps: [
    { sc: 'claim1', t: 0.8, title: 'Proof by contradiction',
      text: 'To prove a statement, temporarily assume the opposite and show that it leads to something impossible. Then the opposite must be false.',
      num: 'Claim: there is no largest whole number. Suppose $N$ were the largest. But $N + 1$ is bigger. Contradiction, so no largest number exists.' },
    { sc: 'claim1', t: 3.1, title: 'Lines 1–2: assume the opposite',
      text: 'Assume $L(D) ∈ SPACE(f(n))$. By the definition of SPACE, some decider $M_{k}$ decides $L(D)$ using $O(f(n))$ space.',
      why: '$M_{k}$ is a Turing machine, so its description appears in D’s enumeration. That is what lets D attack it.' , focus: [40, 300, 880, 560] },
    { sc: 'claim1', t: 4.7, title: 'Line 3: same language, same answers',
      text: '$M_{k}$ and $D$ decide the same language, so $M_{k}(w) = D(w)$ for every input $w$.' , focus: [40, 300, 880, 560] },
    { sc: 'claim1', t: 6.3, title: 'Line 4: choose a padded input',
      text: 'Pick $w = ⟨M_{k}⟩ 1 0^{m}$ with $m$ so large that $M_{k}$’s simulation fits in D’s fence and halts before D’s cutoff.',
      why: 'That is exactly what padding (chapter 8) and the step bound (chapter 9) guarantee for a fixed $O(f(n))$-space decider.' , focus: [40, 300, 880, 560] },
    { sc: 'claim1', t: 9.9, title: 'Lines 5–6: the two answers',
      text: '$M_{k}$ is a decider, so it halts with a bit $b$. D simulates it to the end, inside its limits, and outputs $1 − b$.' , focus: [40, 300, 880, 560] },
    { sc: 'claim1', t: 12.7, title: 'Line 7: substitute',
      eq: '$M_{k}(w) = D(w)$ &nbsp;⇒&nbsp; $b = 1 − b$',
      text: 'Line 3 says the answers are equal. Substituting lines 5 and 6 gives $b = 1 − b$.' },
    { sc: 'claim1', t: 12.7, title: 'Test both values of b',
      text: 'A bit is 0 or 1. Try each value.',
      enter: st => { st.bt = null; st.tried = {}; },
      act: (box, st) => {
        row(box, [0, 1].map(b => btn('b = ' + b, () => { st.tried[b] = 1; st.bt = st.tried[0] && st.tried[1] ? 2 : b; HS.app.redraw(); })));
        if (st.tried[0]) say(box, '$b = 0$: then $0 = 1 − 0 = 1$. False.', 'no');
        if (st.tried[1]) say(box, '$b = 1$: then $1 = 1 − 1 = 0$. False.', 'no');
        if (st.tried[0] && st.tried[1]) say(box, 'Both values fail, so no bit satisfies $b = 1 − b$.', 'ok');
      } },
    { sc: 'claim1', t: 18, title: 'Conclusion: Claim 1 holds',
      enter: (st, api) => { st.bt = 2; api.claim(1); },
      text: 'Every possibility fails, so the assumption was false: $L(D) ∉ SPACE(f(n))$. Claim 1 is proven, and ticked in the checklist.',
      check: { q: 'Why can’t $b = 1 − b$ hold?', o: ['$b$ is 0 or 1, and both make the equation false', 'Because $b$ must be 2', 'Because D never halts', 'Because $M_{k}$ loops'], a: 0,
        ex: ['Yes: $0 = 1$ and $1 = 0$ are both false.', 'A bit cannot be 2.', 'D always halts.', '$M_{k}$ is a decider, so it halts.'] } }
  ] },

  /* ===== 11 ===== */
  { title: 'Claim 2: the space analysis', steps: [
    { sc: 'claim2', t: 2, title: 'The simulation workspace',
      text: 'D’s fence holds the simulated work tape of $M$: $f(n) · log f(n)$ cells. If $M$ tries to go outside, D rejects.' },
    { sc: 'claim2', t: 4.6, title: 'The step counter',
      text: 'Counting up to $2^{f(n) · log f(n)}$ needs about $f(n) · log f(n)$ bits.' },
    { sc: 'claim2', t: 7.6, title: 'Budget and bookkeeping',
      text: 'Computing $f(n)$ takes $O(f(n))$ cells, by space-constructibility. Remembering positions, such as where the input head is, takes $O(log n)$ cells, which is $O(f(n))$ because $f(n) ≥ log n$.' },
    { sc: 'claim2', t: 10.6, title: 'Add them up',
      eq: '$O(f log f) + O(f log f) + O(f) + O(log n) = O(f log f)$',
      text: 'Big-O keeps only the fastest-growing part and ignores constant factors.' },
    { sc: 'claim2', t: 12.2, title: 'Why constants disappear',
      text: 'Big-O asks whether the total is at most some constant times $f(n) · log f(n)$ for large $n$. Here the constant 4 works.',
      num: 'Say $f log f = 1,000$, $f = 100$, $log n = 10$: $2 · 1,000 + 100 + 10 = 2,110 ≤ 4 · 1,000$.' },
    { sc: 'claim2', t: 15.3, title: 'Claim 2 holds',
      enter: (st, api) => api.claim(2),
      text: '$L(D) ∈ SPACE(f(n) · log f(n))$. D also always halts, thanks to the step counter. $L(D)$ now sits in its proven place: inside the big box, outside the small one.' },
    { sc: 'claim2', t: 20, title: 'From two claims to the theorem',
      eq: '$SPACE(f(n)) ⊊ SPACE(f(n) · log f(n))$',
      text: 'Three facts finish the proof. (1) $SPACE(f) ⊆ SPACE(f log f)$, since more space never hurts. (2) Claim 2: $L(D)$ is in the bigger class. (3) Claim 1: $L(D)$ is not in the smaller class. So the containment is strict.',
      formal: '(1) holds because $f(n) ≤ f(n) · log f(n)$ whenever $f(n) ≥ 2$. Then $L(D)$ witnesses that the two classes differ.',
      check: { q: 'Which fact shows the two classes are not equal?', o: ['$L(D)$ is in the bigger class but not the smaller one', '$f ≤ f log f$', 'D always halts', 'Constants vanish in big-O'], a: 0,
        ex: ['Yes: one witness in the gap.', 'That only gives ⊆.', 'Needed for Claim 2, but not by itself.', 'A tool used in Claim 2.'] } }
  ] },

  /* ===== 12 ===== */
  { title: 'Applications and connections', steps: [
    { sc: 'chain', t: 13, title: 'Where this theorem lives',
      text: 'Complexity classes form a chain. For neighbouring pairs we mostly do not know whether they are equal. Hierarchy theorems give us some proven gaps.' },
    { sc: 'ladder', t: 5.3, title: 'Using the theorem as a ladder',
      text: 'Apply the theorem again and again, each time with a bigger $f$.' },
    { sc: 'ladder', t: 7.2, title: 'Substitute f(n) = log n',
      text: 'Step by step:',
      act: box => box.insertAdjacentHTML('beforeend', fmt(`<ol class="deriv">
<li>$L = SPACE(log n)$ <span class="r">definition of L</span></li>
<li>$f(n) = log n$ is space-constructible and $≥ log n$, and $f · log f = log n · log log n$, so $L ⊊ SPACE(log n · log log n)$ <span class="r">the theorem</span></li>
<li>$log n · log log n ≤ n$, so $SPACE(log n · log log n) ⊆ SPACE(n)$ <span class="r">more space never hurts</span></li>
<li>$SPACE(n) ⊆ PSPACE$ <span class="r">PSPACE allows every polynomial</span></li>
<li>Therefore $L ⊊ PSPACE$ <span class="r">chain the steps</span></li></ol>`)) },
    { sc: 'ladder', t: 15, title: 'One strict step is enough',
      eq: '$A ⊊ B ⊆ C$ &nbsp;⇒&nbsp; $A ⊊ C$',
      text: 'The language in the gap between $A$ and $B$ is also in $C$ but not in $A$. So $L ⊊ PSPACE$.',
      check: { q: 'Which step gives the strictness in $L ⊊ PSPACE$?', o: ['The hierarchy theorem with $f(n) = log n$', '$SPACE(n) ⊆ PSPACE$', 'The definition of L', 'Savitch’s theorem'], a: 0,
        ex: ['Yes: that is the only ⊊ in the chain.', 'That step is only ⊆.', 'A definition separates nothing.', 'Savitch is used for NL, not here.'] } },
    { sc: 'ladder', t: 15, title: 'NL too, via Savitch',
      eq: '$NL ⊆ SPACE(log^{2} n) ⊊ SPACE(n) ⊆ PSPACE$',
      text: 'Savitch’s theorem puts NL inside $SPACE(log^{2} n)$. The hierarchy theorem separates $SPACE(log^{2} n)$ from $SPACE(n)$. Chaining gives $NL ⊊ PSPACE$.',
      why: 'The hierarchy theorem compares deterministic space. Savitch’s theorem converts nondeterministic space into deterministic space, at a squared cost.',
      formal: '$SPACE(log^{2} n) ⊊ SPACE(n)$: take $f(n) = n / log n$ (space-constructible). Then $log^{2} n ≤ f(n)$ for large $n$ and $f · log f = (n / log n)(log n − log log n) ≤ n$, so $SPACE(log^{2} n) ⊆ SPACE(f) ⊊ SPACE(f log f) ⊆ SPACE(n)$.' },
    { sc: 'family', t: 15, title: 'Proven versus open',
      text: 'Solid arcs are proven; the label says which hierarchy theorem proves each. A "?" or dashed arc is open.',
      act: box => box.insertAdjacentHTML('beforeend', HS.sc.family.tools()) },
    { sc: 'family', t: 15, title: 'Five relatives, one by one',
      text: 'Open each theorem for a one-line explanation.',
      act: box => box.insertAdjacentHTML('beforeend', fmt(`<div class="dl">
<details><summary>Space hierarchy</summary><p>More space decides strictly more: $SPACE(f) ⊊ SPACE(f log f)$, and in the sharp form any $o(f)$ versus $f$. Proof: diagonalization with a fence and a step counter.</p></details>
<details><summary>Time hierarchy</summary><p>$TIME(o(t / log t)) ⊊ TIME(t)$ for time-constructible $t ≥ n log n$. Same diagonal, with a clock. Gives $P ⊊ EXPTIME$.</p></details>
<details><summary>Nondeterministic time hierarchy</summary><p>$NTIME(t) ⊊ NTIME(t · log t)$-type gaps (Cook 1972; Seiferas, Fischer, Meyer 1978). Flipping a nondeterministic answer is hard, so the proof uses a cleverer, delayed diagonalization. Gives $NP ⊊ NEXPTIME$.</p></details>
<details><summary>Gap theorem (Borodin)</summary><p>Some computable $f$ has $TIME(f) = TIME(2^{f})$: without constructibility, more resource can buy nothing.</p></details>
<details><summary>Speedup theorem (Blum)</summary><p>Some languages have no best algorithm: every algorithm for them can be sped up.</p></details></div>`)) },
    { sc: 'family', t: 15, title: 'What this does not settle',
      text: 'Hierarchy theorems compare different amounts of the same resource. P vs NP compares the same amount of time with and without nondeterminism, so this diagonal does not apply. For P vs PSPACE, hierarchy only gives $P ⊊ EXPTIME$ and $PSPACE ⊊ EXPSPACE$.',
      num: 'Since $P ⊊ EXPTIME$ and $P ⊆ NP ⊆ PSPACE ⊆ EXPTIME$, at least one of those three ⊆ steps must be strict. Nobody knows which.',
      check: { q: 'Why can’t this proof separate P from NP?', o: ['They use the same resource bound and differ only in determinism', 'Because NP is not a set of languages', 'Because P is too small', 'It can, nobody has tried'], a: 0,
        ex: ['Right: there is no resource gap to diagonalize across.', 'NP is a set of languages.', 'Size is not the issue.', 'It cannot, for the reason in the first option.'] } }
  ] },

  /* ===== 13 ===== */
  { title: 'Common mistakes and revision', steps: [
    { sc: 'traps', t: 0.5, title: 'True or false?',
      text: 'Twelve statements. Decide whether each is true or false; the first five are classic traps, and the stage reveals the fix as you go.',
      enter: st => { if (st.q == null) { st.q = 0; st.score = 0; st.ans = null; st.r = 0; } },
      act: (box, st) => {
        if (st.q >= TF.length) { say(box, `You got <b>${st.score} of ${TF.length}</b> right first time.`, 'ok'); row(box, [btn('Start again', () => { st.q = 0; st.score = 0; st.ans = null; st.r = 0; HS.app.redraw(); })]); return; }
        const [s, truth, why] = TF[st.q];
        box.appendChild(h('p', { class: 'muted' }, `Statement ${st.q + 1} of ${TF.length}`));
        box.appendChild(h('p', { class: 'q' }, s));
        const pick = v => { if (st.ans != null) return; st.ans = v; if (v === truth) st.score++; if (st.q < 5) st.r = Math.max(st.r, st.q + 1); HS.app.redraw(); };
        row(box, [btn('True', () => pick(true), { 'aria-pressed': st.ans === true }), btn('False', () => pick(false), { 'aria-pressed': st.ans === false })]);
        if (st.ans != null) {
          say(box, (st.ans === truth ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + 'This is ' + (truth ? 'true' : 'false') + '. ' + why, st.ans === truth ? 'ok' : 'no');
          row(box, [btn('Next statement →', () => { st.q++; st.ans = null; HS.app.redraw(); })]);
        }
      } },
    { sc: 'recap', t: 12, title: 'The whole proof in four moves',
      eq: 'Enumerate → Simulate → Flip → Contradict',
      text: 'Open each move for a reminder, then test yourself in Practice or review the Exam notes.',
      act: box => {
        box.insertAdjacentHTML('beforeend', fmt(`<div class="dl">
<details><summary>Enumerate</summary><p>List every Turing machine description. Every possible machine $M$ gets inputs $⟨M⟩ 1 0^{m}$.</p></details>
<details><summary>Simulate</summary><p>On $w = ⟨M⟩ 1 0^{m}$, run $M$ on $w$ inside a fence of $f(n) log f(n)$ cells, with a cutoff of $2^{f(n) log f(n)}$ steps.</p></details>
<details><summary>Flip</summary><p>If $M$ halts within the limits with answer $b$, output $1 − b$; otherwise reject. D uses $O(f log f)$ space and always halts.</p></details>
<details><summary>Contradict</summary><p>If some $M_{k}$ decided $L(D)$ in $O(f)$ space, a long padded input forces $b = 1 − b$.</p></details></div>`));
        row(box, [btn('Go to Practice', () => HS.app.setMode('practice')), btn('Open Exam notes', () => HS.app.setMode('notes'), { class: 'ghost' })]);
      } }
  ] }
  ];

  HS.watch = [['computers'], ['space'], ['theorem'], ['encode'], ['cantor', { N: 6 }], ['grid', { N: 8 }], ['inside'], ['pad'], ['counter'], ['claim1'], ['claim2'], ['chain'], ['ladder'], ['family'], ['traps'], ['recap']];
  /* Old single-page hashes #s1..#s13 → watch scene index. */
  HS.legacy = { 1: 11, 2: 1, 3: 2, 4: 4, 5: 5, 6: 6, 7: 7, 8: 9, 9: 10, 10: 12, 11: 13, 12: 14, 13: 15 };
})();
