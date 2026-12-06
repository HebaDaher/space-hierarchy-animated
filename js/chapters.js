/* Learn mode, proof-first: 10 scenes, each a sequence of proof steps.
   Step fields:
     sc, p, t, from, auto, focus   which animation to show and where to stop
     title
     exam   the formal sentence for the written proof (appended to "Building Our Proof"); null for revision steps
     mean   what it means, in plain English
     why    why the step is needed, and what breaks without it
     say    optional script to read while presenting
     act(box, st, api)   interactive demonstration
     more   [[label, html]] optional "Explain more" reveals
     check  {q, o, a, ex[]} quick understanding check
     enter(st, api)      runs when the step opens */
(function () {
  const fmt = HS.fmt;
  const h = (tag, attrs, html) => { const e = document.createElement(tag); if (attrs) for (const k in attrs) { if (k.startsWith('on')) e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = fmt(String(html)); return e; };
  const row = (box, items) => { const r = h('div', { class: 'row' }); items.forEach(i => r.appendChild(i)); box.appendChild(r); return r; };
  const btn = (label, fn, extra) => h('button', Object.assign({ type: 'button', onclick: fn }, extra || {}), label);
  const say = (box, html, cls) => { const p = h('p', { class: 'fb ' + (cls || ''), role: 'status' }, html); box.appendChild(p); return p; };
  HS.ui = { h, row, btn, say };
  const R = () => HS.app.redraw();

  /* ---------- shared content ---------- */
  const SYM = {
    'n': ['$n$', 'The length of the input: how many symbols it has.', 'For the input 0110, $n = 4$.'],
    'f(n)': ['$f(n)$', 'A memory budget that depends on $n$.', 'If $f(n) = n^{2}$ and $n = 10$, the budget is 100 cells.'],
    'SPACE': ['$SPACE(…)$', 'A set of languages: all those some deterministic Turing machine decides within the given space.', '$SPACE(n)$ holds every problem decidable with a linear number of work cells.'],
    'O': ['$O(f(n))$', 'At most a constant times $f(n)$, once $n$ is large. Constant factors are ignored.', '$3n + 7$ is $O(n)$, because $3n + 7 ≤ 4n$ when $n ≥ 7$.'],
    'log': ['$log$', 'Logarithm, base 2: $log_{2} x$ is how many times you halve $x$ to reach 1.', '$log_{2} 1024 = 10$.'],
    '⊆': ['$⊆$', 'Subset: everything on the left is also on the right. The sets may be equal.', '{1} ⊆ {1, 2} and {1, 2} ⊆ {1, 2} are both true.'],
    '⊊': ['$⊊$', 'Strict subset: ⊆, and the right side has at least one extra member.', '{1} ⊊ {1, 2} is true; {1, 2} ⊊ {1, 2} is false.'],
    'L(D)': ['$L(D)$', 'The language decided by our machine $D$: the strings $D$ accepts. It is the extra member we build.', 'If $D$ accepts 0 and 11 and nothing else, $L(D)$ = {0, 11}.'],
    'constructible': ['space-constructible', 'Some machine, given $1^{n}$, can write down $f(n)$ using $O(f(n))$ space, so a machine can measure out exactly $f(n)$ cells.', '$log n$, $n$, $n log n$, $n^{2}$ and $2^{n}$ are all space-constructible.']
  };
  const ALG = [
    ['Read the input $w$ (length $n$)', 'D only sees $w$; everything else must come from it.'],
    ['Check the format $w = ⟨M⟩ 1 0^{m}$', 'Badly shaped inputs are rejected, so every input gets an answer.'],
    ['Extract $M$ from $⟨M⟩$', 'The input itself names the machine D must disagree with.'],
    ['Compute $f(n) log f(n)$ and mark it off', 'Constructibility lets D measure; the fence keeps D within its own bound.'],
    ['Simulate $M$ on the whole input $w$', 'Running $M$ on an input that starts with $⟨M⟩$ is the diagonal cell.'],
    ['Count the simulated steps', 'A machine that never halts would otherwise trap D forever.'],
    ['If $M$ halts within the limits with answer $b$, output $1 − b$', 'The flip makes D disagree with $M$ on $w$.'],
    ['If $M$ leaves the fence or reaches the cutoff, reject', 'D must always halt and stay within its space. No flip here.']
  ];
  HS.ALG = ALG;
  const algHTML = '<ol class="alg">' + ALG.map(([a, w]) => `<li><b>${a}</b><br><span class="muted">${w}</span></li>`).join('') + '</ol>';
  const TF = [
    ['The space hierarchy theorem proves P ≠ NP.', false, 'P and NP use the same amount of time (polynomial). They differ in determinism, not in the amount of a resource, so a resource-gap diagonal does not apply.'],
    ['Space-constructibility is just a technicality; the proof works without it.', false, 'Without it, D cannot lay out its fence of the right size and would not know when to stop. The gap theorem shows strange functions really can break hierarchies.'],
    ['The log f factor is there to pay for the cost of simulating M.', false, 'Simulating a fixed machine costs only a constant factor. The sharper theorem separates any f from o(f); f · log f is just one convenient gap.'],
    ['The contradiction in the proof is M(⟨M⟩) = M(⟨M⟩) + 1.', false, 'The contradiction is b = 1 − b, which means 2b = 1. No bit satisfies that.'],
    ['The proof needs Cantor’s bijection with the real numbers.', false, 'It only needs a list of all Turing machine descriptions, and that list is countable.'],
    ['Padding lets each small-space machine be simulated on inputs long enough to fit and finish.', true, 'Exactly. For a fixed machine the constants are fixed, while log f(n) keeps growing with n.'],
    ['One input where D and M disagree is enough to show they decide different languages.', true, 'Two deciders decide the same language only if they agree on every input.'],
    ['It is fine if D runs forever on some inputs.', false, 'D must be a decider: SPACE classes are defined by machines that always halt. That is why D has a step counter.'],
    ['Counting up to 2^(f log f) steps needs 2^(f log f) cells of memory.', false, 'A binary counter needs only about log₂ of the value: about f · log f bits.'],
    ['For a fixed machine M, simulating it costs only a constant factor more space.', true, 'The constant depends on M’s tape alphabet and states, but not on n.'],
    ['The f · log f gap is the only gap for which a space hierarchy holds.', false, 'The sharper version separates SPACE(o(f)) from SPACE(f). The log factor is a convenient sufficient gap, not a necessary one.'],
    ['D’s enumeration must first remove every machine that breaks the space bound.', false, 'No filtering is needed. Every description gets inputs; each O(f)-space decider is defeated on long enough padded inputs, and other machines are not candidates anyway.']
  ];
  HS.TF = TF;
  const QA = [
    ['Why must f be space-constructible?', 'D must lay out its fence of exactly $f(n) log f(n)$ cells before simulating. Constructibility means a machine can compute $f(n)$ from $n$ within $O(f(n))$ space.'],
    ['Why do we need $f(n) ≥ log n$?', 'D must remember positions in its input ($O(log n)$ cells). It also makes the configuration count $2^{O(f(n))}$ and makes $log f(n) → ∞$.'],
    ['Is the $f · log f$ gap necessary?', 'No. Simulating a fixed machine costs a constant factor; the sharp theorem separates $o(f)$ from $f$.'],
    ['Why is padding necessary?', 'A fixed machine has fixed constants. Padding makes $n$ large without changing the machine, so $log f(n)$ exceeds those constants.'],
    ['Why does counting steps not cost exponential space?', 'A binary counter up to $2^{x}$ needs only $x + 1$ bits.'],
    ['Why doesn’t this prove P ≠ NP?', 'The diagonal needs a gap in the amount of a resource; P and NP differ in determinism.'],
    ['What is the time hierarchy version?', '$TIME(o(t / log t)) ⊊ TIME(t)$ for time-constructible $t ≥ n log n$; same proof with a clock. It gives $P ⊊ EXPTIME$.']
  ];

  /* ---------- reusable activities ---------- */
  const slider = (label, min, max, key, out) => (box, st) => {
    const id = 'sl-' + key;
    box.appendChild(h('label', { for: id }, label + ' <b>' + st[key] + '</b>'));
    const r = h('input', { id, type: 'range', min, max, step: 1, value: st[key] });
    const o = h('p', { class: 'out' }, out(st));
    r.oninput = () => { st[key] = +r.value; box.querySelector('label b').textContent = r.value; o.innerHTML = fmt(out(st)); };
    box.appendChild(r); box.appendChild(o);
  };
  const zeros = (box, st) => row(box, [btn('+ Add zero', () => { st.m++; R(); }), btn('+ Add 10 zeros', () => { st.m += 10; R(); }), btn('− Remove zero', () => { st.m = Math.max(0, st.m - 1); R(); }), btn('Reset', () => { st.m = 0; R(); }, { class: 'ghost' })]);
  const scenarios = (box, st, api) => {
    row(box, HS.MODES.map(([k, l]) => btn(l, () => api.remount({ mode: k }), { 'aria-pressed': (st.mode || 'acc') === k })));
    const T = { acc: 'M accepts in time → D rejects (flip).', rej: 'M rejects in time → D accepts (flip).', loop: 'M still running at the cutoff → D rejects (no flip).', hog: 'M leaves the fence → D rejects (no flip).', bad: 'w is not ⟨M⟩10…0 → D rejects (nothing to simulate).' };
    say(box, T[st.mode || 'acc']);
  };
  const show = (label, sc, p) => (box, st, api) => row(box, [btn(label, () => api.show(sc, p), { class: 'ghost' })]);
  const both = (...fs) => (box, st, api) => fs.forEach(f => f(box, st, api));

  HS.ch = [
  /* ===== 1 ===== */
  { title: 'What are we proving?', steps: [
    { sc: 'computers', t: 13.2, title: 'The theorem in one picture',
      exam: '<b>Theorem.</b> Let $f(n) ≥ log n$ be space-constructible. Then $SPACE(f(n)) ⊊ SPACE(f(n) log f(n))$.',
      mean: 'Computer B has more memory than computer A. The theorem says that, with a big enough gap, B can solve a problem that A cannot.',
      why: 'This is the statement we prove. Every later line exists to support it.',
      say: 'Imagine two computers. A gets n memory cells, B gets n squared. Obviously B can do everything A can. But can B do something A cannot? The space hierarchy theorem says yes, and today we prove it line by line.',
      act: (box, st) => {
        slider('Input size n =', 4, 100, 'n', s => `A: ${s.n.toLocaleString()} cells · B: ${(s.n * s.n).toLocaleString()} cells`)(box, st);
        box.appendChild(h('p', { class: 'q' }, 'Can B solve a problem A cannot? Guess first.'));
        const G = { yes: 'Most people say yes, and it is true, but "more room" is not yet a proof.', no: 'A fair worry: maybe A could always be cleverer. The proof shows it cannot.', ns: 'The honest answer before a proof. Let’s prove it.' };
        row(box, [['yes', 'Yes'], ['no', 'No'], ['ns', 'I’m not sure']].map(([k, l]) => btn(l, () => { st.guess = k; R(); }, { 'aria-pressed': st.guess === k })));
        if (st.guess) say(box, G[st.guess]);
      },
      more: [['Explain the symbols', '$f(n)$: a memory budget depending on input length $n$. $SPACE(f(n))$: all problems decidable using $O(f(n))$ work cells. $⊊$: strictly inside.'], ['Show a numerical example', '$n = 10$: 10 against 100 cells. $n = 100$: 100 against 10,000. Here $f(n) = n$ and the bigger budget is $n^{2}$, an even larger gap than $n log n$.']] },
    { sc: 'theorem', t: 8.4, title: 'Inside is free; strictly inside is the work',
      exam: 'Since $f(n) ≤ f(n) log f(n)$ when $f(n) ≥ 2$, $SPACE(f(n)) ⊆ SPACE(f(n) log f(n))$. It remains to exhibit one language in the bigger class that is not in the smaller one.',
      mean: 'More space never hurts, so the small box sits inside the big one. But ⊆ still allows the boxes to be equal. We must show one language is left over.',
      why: 'This splits ⊊ into an easy part (⊆) and the real goal (one witness). Without it we would only know "bigger budget", which proves nothing.',
      say: 'More space never hurts, so SPACE f is inside SPACE f log f. That part is free. The real work is showing the inclusion is strict: we need one language in the big box but not the small one. We will build it and call it L of D.',
      act: (box, st, api) => row(box, [btn('Replay the ⊆ demo', () => api.play(3.6, 8.4))]),
      more: [['Explain this simply', 'A bigger toolbox does not automatically build something new. You have to show the new thing.']],
      check: { q: 'If $A ⊊ B$, which must be true?', o: ['$B$ has at least one element that $A$ lacks', '$A$ has an element that $B$ lacks', '$A$ and $B$ are equal'], a: 0, ex: ['Right: that extra element is what "strict" means.', 'No: ⊆ forbids that.', 'No: ⊊ rules out equality.'] } },
    { sc: 'theorem', t: 11.5, title: 'The two hypotheses',
      exam: 'Hypotheses: $f(n) ≥ log n$, and $f$ is space-constructible, i.e. some TM, given $1^{n}$, writes $f(n)$ using $O(f(n))$ space.',
      mean: 'D will need to measure out its own memory budget and keep track of positions in its input.',
      why: 'Constructibility lets D mark off exactly $f(n) log f(n)$ cells (Scene 4). $f(n) ≥ log n$ pays for input positions and makes $log f(n)$ grow without bound (Scenes 4–5, Claim 1). Without them hierarchies can fail (Borodin’s gap theorem).',
      say: 'Two conditions. First, f of n is at least log n. Second, f is space-constructible, which just means a machine can measure out f of n cells. Almost every function you know qualifies.',
      more: [['Show a numerical example', '$log n$, $n$, $n log n$, $n^{2}$ and $2^{n}$ are all space-constructible.']] },
    { sc: 'theorem', t: 14, title: 'Our two goals',
      exam: 'We construct a decider $D$ and prove <b>Claim 1:</b> $L(D) ∉ SPACE(f(n))$, and <b>Claim 2:</b> $L(D) ∈ SPACE(f(n) log f(n))$.',
      mean: 'L(D) must be outside the small box (Claim 1) and inside the big box (Claim 2).',
      why: 'With the ⊆ above, these two claims give ⊊. Everything from here on either builds D or proves a claim. The checklist at the top tracks them.',
      say: 'So the plan has two goals, which you can see in the checklist: L of D is not in the small class, and L of D is in the big class. First we build D, then we prove both claims.',
      act: (box, st) => {
        box.appendChild(h('p', { class: 'q' }, 'Tap any symbol to see what it means:'));
        row(box, [['n', 'n'], ['f(n)', 'f(n)'], ['SPACE', 'SPACE'], ['O', 'O(f(n))'], ['log', 'log'], ['⊆', '⊆'], ['⊊', '⊊'], ['L(D)', 'L(D)'], ['constructible', 'space-constructible']].map(([k, l]) => { const b = btn('', () => { st.sym = k; R(); }, { class: 'sym' + (st.sym === k ? ' on' : ''), 'aria-pressed': st.sym === k }); b.innerHTML = fmt(k === 'constructible' ? l : '$' + l + '$'); return b; }));
        if (st.sym && SYM[st.sym]) { const [s, d, e] = SYM[st.sym]; say(box, `<b>${s}</b>: ${d}<br><span class="ex">Example: ${e}</span>`); }
      },
      more: [['Try f(n) = n', 'Substitute $f(n) = n$: $SPACE(n) ⊊ SPACE(n log n)$. At $n = 1,024$: 1,024 against $1,024 × 10 = 10,240$ cells.'], ['Try f(n) = n²', '$f(n) · log f(n) = n^{2} · log(n^{2}) = 2 n^{2} log n$, so $SPACE(n^{2}) ⊊ SPACE(n^{2} log n)$ (constants vanish).']],
      check: { q: 'Which claim says $L(D)$ is NOT in the small class?', o: ['Claim 1', 'Claim 2'], a: 0, ex: ['Yes: $L(D) ∉ SPACE(f(n))$.', 'Claim 2 puts $L(D)$ inside the big class.'] } }
  ] },

  /* ===== 2 ===== */
  { title: 'Enumerate all Turing machines', steps: [
    { sc: 'encode', t: 4.7, title: 'Machines are strings',
      exam: 'Fix an encoding of Turing machines as binary strings; write $⟨M⟩$ for the description of $M$.',
      mean: 'A machine is a finite list of rules, so it can be written down as 0s and 1s.',
      why: 'D only ever receives a string. To attack a machine, D must be able to read that machine from its input.',
      say: 'A Turing machine is just a finite set of states and rules, so we can write it down as a binary string. We write angle brackets M for that description.',
      more: [['Explain this simply', 'A recipe can be written on paper; a machine can be written as a string.'], ['Show a numerical example', 'The string 1011011001011100 on screen is illustrative. A real encoding lists every transition rule in a fixed format.']], focus: [20, 120, 1560, 300] },
    { sc: 'encode', t: 7.3, title: 'List every machine',
      exam: 'Every TM has a description, so all TMs can be listed $M_{1}, M_{2}, M_{3}, …$ in order of their descriptions.',
      mean: 'Strings can be listed (shortest first, then alphabetically), so machines can be listed too. Every machine appears somewhere.',
      why: 'The diagonal must reach every machine that could possibly decide $L(D)$ in small space. We list all of them, with no filtering.',
      say: 'Because descriptions are strings, we can list all machines: M one, M two, M three, and so on. Every machine, good or bad, appears in the list, and D will deal with each one.',
      more: [['Explain the symbols', '$M(w)$: run $M$ on input $w$. $M(⟨M⟩)$: run $M$ on its own description, which is just another string.'], ['Why no filtering?', 'D never needs to know which machines use small space. Each $O(f(n))$-space decider is defeated on long padded inputs; other machines are not candidates anyway.']] },
    { sc: 'encode', t: 17, title: 'Deciders and languages',
      exam: 'Recall: a decider halts on every input; $L(M)$ = { $w$ : $M$ accepts $w$ }; two deciders decide the same language exactly when they agree on every input.',
      mean: 'A language is a set of strings. One different answer means two different languages, as on input 10 here.',
      why: 'The contradiction in Claim 1 rests on this: if $M_{k}$ and D decide the same language, they must agree on the input we choose.',
      say: 'A decider always halts with accept or reject, and the language of a machine is the set of strings it accepts. Two deciders give the same language only if they agree everywhere. One disagreement is enough to tell them apart.',
      check: { q: 'Two deciders agree on a million inputs but disagree on one. Same language?', o: ['No', 'Yes', 'Only for short inputs'], a: 0, ex: ['Right: that input is in one language and not the other.', 'One disagreement already separates them.', 'Languages are sets; one different member makes them different.'] }, focus: [60, 480, 1500, 410] },
    { sc: 'cantor', p: { N: 4 }, t: 2.8, title: 'The diagonal trick, in bits',
      exam: 'Idea (diagonalization): D will disagree with each $M_{i}$ on an input belonging to $M_{i}$, so D equals none of them.',
      mean: 'Flip bit $i$ of list $i$. The new list cannot be any list in the table.',
      why: 'This is the engine of the whole proof. Each machine gets its own input where D answers differently.',
      say: 'Here is Cantor’s trick with four lists of bits. I go down the diagonal and flip each bit. Predict each flip with me.',
      act: (box, st) => {
        const N = st.N, k = st.k;
        if (st.anim) { say(box, 'Moving the flipped bit into the new list…'); return; }
        if (k >= N) { say(box, 'Done. The new list is <b>' + st.diag.map(b => 1 - b).join('') + '</b>.', 'ok'); return; }
        box.appendChild(h('p', { class: 'q' }, `Spot ${k + 1} of list ${k + 1} is <b>${st.diag[k]}</b>. What goes in the new list?`));
        const go = () => { st.fb = null; st.anim = { j: k, t0: performance.now() }; R(); };
        const bad = () => { st.fb = 'Not quite: write the opposite of ' + st.diag[k] + '.'; R(); };
        row(box, [btn('0', st.diag[k] === 1 ? go : bad), btn('1', st.diag[k] === 0 ? go : bad), btn('Show me', go, { class: 'ghost' })]);
        if (st.fb) say(box, st.fb, 'no');
      }, focus: [380, 130, 820, 615] },
    { sc: 'cantor', p: { N: 4 }, t: 2.8, title: 'Why it works for every list',
      exam: 'The new list differs from list $i$ at position $i$, for every $i$, so it is not in the list, even when the list is infinite.',
      mean: 'Pick any list: the diagonal guarantees a mismatch with it. The argument never used the number 4.',
      why: 'Our list of machines is infinite. Diagonalization still works because each row is beaten at its own position.',
      say: 'Pick any list, and it differs from the new one exactly on the diagonal. That works for every row, so even an infinite table cannot contain the new list.',
      enter: st => { if (st.k < st.N) st.k = st.N; },
      act: both((box, st) => {
        row(box, st.diag.map((b, i) => btn('List ' + (i + 1), () => { st.sel = i; R(); }, { 'aria-pressed': st.sel === i })));
        if (st.sel != null) { const b = st.diag[st.sel]; say(box, `List ${st.sel + 1} has <b>${b}</b> at spot ${st.sel + 1}; the new list has <b>${1 - b}</b>. Different!`, 'ok'); }
      }, show('Play the 6-list version', 'cantor', { N: 6 })),
      check: { q: 'The new list is guaranteed to differ from list 3 at which spot?', o: ['Spot 3', 'Spot 1', 'Every spot'], a: 0, ex: ['Yes: spot 3 of list 3 was flipped.', 'Spot 1 came from list 1.', 'Only one spot is guaranteed, and one is enough.'] }, focus: [380, 130, 1200, 615] }
  ] },

  /* ===== 3 ===== */
  { title: 'Construct D on $w = ⟨M⟩ 1 0^{m}$', steps: [
    { sc: 'pad', t: 1, title: 'The input format',
      exam: '<b>D</b> = "On input $w$ of length $n$: (1) If $w$ is not of the form $⟨M⟩ 1 0^{m}$ for some TM $M$, reject.',
      mean: 'D expects three parts: a machine description (navy), a separator 1 (amber), then $m$ zeros (grey). Anything else is rejected.',
      why: 'The separator tells D where the description ends so it can extract $M$. Rejecting malformed inputs means D answers every input, which a decider must.',
      say: 'Now we define D. Its input has three parts: a machine description, a separator one, and some zeros. If the input doesn’t look like that, D simply rejects.',
      act: show('Watch D reject a malformed input', 'inside', { mode: 'bad' }),
      more: [['Explain the symbols', '$0^{m}$ means $m$ zeros in a row, not 0 to the power $m$. $|w| = n$ is the total length.'], ['D’s full algorithm, with reasons', algHTML]], focus: [40, 110, 1520, 240] },
    { sc: 'pad', t: 5.2, title: 'Padding changes n, not M',
      exam: '(2) Otherwise, extract $M$. Note $n = |⟨M⟩| + 1 + m$, so each $M$ receives inputs of every sufficiently large length.',
      mean: 'Each extra zero adds one to the input length but describes the same machine.',
      why: 'Later we need inputs long enough for $M$ to fit in D’s memory and finish in time. Without padding, $M$ would get only one input, which might be too short.',
      say: 'Each extra zero makes the input longer, but it’s still the same machine. Remember this: padding is how we get as large an n as we like.',
      act: (box, st) => { zeros(box, st); say(box, `m = ${st.m} zeros, n = ${st.m + 4}. Still the same machine ⟨M⟩ = 101.`); }, focus: [40, 110, 1520, 240] }
  ] },

  /* ===== 4 ===== */
  { title: 'Allocate $f(n) log f(n)$ simulation cells', steps: [
    { sc: 'space', t: 9.4, title: 'What counts as space',
      exam: 'Recall: space is the number of distinct work-tape cells used; the read-only input tape is not counted.',
      mean: 'Time counts steps; space counts cells. Revisiting a cell adds time, not space: 22 steps here, but only 4 cells.',
      why: 'We are about to give D a memory budget, so we need to be precise. Counting the input would make every machine use at least $n$, and $log n$ budgets would be meaningless.',
      say: 'Before giving D a memory budget, what is memory? Watch the head: the step counter keeps going up, but the number of distinct cells stays at four. Space counts cells, not steps.',
      check: { q: 'A machine runs 1,000,000 steps but only uses work cells 1 to 5. Its space is…', o: ['5 cells', '1,000,000 cells', 'It depends on the time'], a: 0, ex: ['Right: distinct cells.', 'That is its time.', 'Space and time are measured separately.'] }, focus: [40, 150, 1520, 380] },
    { sc: 'space', t: 17, title: 'The class SPACE(f(n))',
      exam: 'Recall: $SPACE(f(n))$ = { $L$ : some deterministic TM decides $L$ using $O(f(n))$ work cells on inputs of length $n$ }.',
      mean: 'A class of languages: everything decidable within the budget, up to a constant factor.',
      why: 'Both claims are statements about this class. Constant factors are ignored, which matters in Scenes 4 and 8.',
      say: 'SPACE of f is the set of all languages some deterministic machine decides with order f of n work cells. Drag n to compare budgets.',
      act: slider('n =', 2, 64, 'n', st => { const n = st.n, L = Math.log2(n); return `log₂ n = ${HS.nfmt(L)} · n = ${n} · n log₂ n = ${HS.nfmt(n * L)} · n² = ${(n * n).toLocaleString()}`; }),
      check: { q: 'A decider uses at most $3n + 7$ work cells. Its language is in…', o: ['$SPACE(n)$', '$SPACE(1)$', 'only $SPACE(n^{2})$'], a: 0, ex: ['Yes: $3n + 7 = O(n)$.', '$O(1)$ does not grow with $n$.', 'It is also in the smaller $SPACE(n)$.'] }, focus: [40, 540, 1520, 340] },
    { sc: 'inside', p: { mode: 'acc' }, t: 5.2, title: 'Mark off the fence',
      exam: '(3) Compute $f(n)$ and mark off $f(n) log f(n)$ work cells. If the simulation below would use more, reject.',
      mean: 'D measures out a fenced block of memory and never steps outside it.',
      why: 'This keeps D inside $O(f log f)$ space, which is Claim 2. Measuring the fence needs space-constructibility. Without the fence, a memory-hungry $M$ could drag D over its budget.',
      say: 'D now measures out its memory: exactly f of n times log f of n cells, the magenta fence. Whatever happens next, D stays inside this fence.' },
    { sc: 'pad', t: 5.2, title: 'Constant factors in the simulation',
      enter: st => { st.c = 5; },
      exam: 'If a fixed TM $M$ uses $g(n)$ cells, D can simulate it in at most $d_{M} · g(n)$ cells, where the constant $d_{M}$ depends only on $M$.',
      mean: 'D needs a few cells per cell of $M$ (to encode $M$’s alphabet and state), but that number is fixed. Example: $M$ needs $5n$, D has $n log_{2} n$.',
      why: 'So a machine using $c · f(n)$ cells needs about $c · d_{M} · f(n)$ of D’s cells: still a constant times $f(n)$. The question becomes: when does D’s fence beat a constant times $f(n)$?',
      say: 'Simulating a machine costs a constant factor, because D stores each of M’s cells in a few of its own. Look at the table: M needs 5n, D has n log n. At 4, 8 and 16 M doesn’t fit. At 32 they are equal, and from 64 on M fits.',
      act: (box, st) => {
        const c = st.c || 5, ns = [4, 8, 16, 32, 64];
        let t = '<div class="scroll"><table class="click"><thead><tr><th>n</th><th>M needs ' + c + 'n</th><th>D has n log₂ n</th><th>Fits?</th></tr></thead><tbody>';
        ns.forEach(n => { const need = c * n, have = n * Math.log2(n); t += `<tr data-n="${n}" tabindex="0" class="${st.m + 4 === n ? 'on' : ''}"><td>${n}</td><td>${need}</td><td>${HS.nfmt(have)}</td><td>${have >= need ? 'yes' : 'no'}</td></tr>`; });
        box.insertAdjacentHTML('beforeend', t + '</tbody></table></div>');
        box.querySelectorAll('tr[data-n]').forEach(r => { const go = () => { st.m = +r.dataset.n - 4; R(); }; r.onclick = go; r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
        zeros(box, st);
      },
      more: [['Show a numerical example', '$n = 32$: $5 × 32 = 160$ and $32 × log_{2} 32 = 32 × 5 = 160$. At $n = 64$: 320 against 384, so $M$ fits.']] },
    { sc: 'pad', t: 16, title: 'Padding makes every machine fit',
      exam: 'Since $f(n) ≥ log n$, $f(n) → ∞$, so $log f(n) → ∞$. Hence for every constant $C$: $C · f(n) ≤ f(n) log f(n)$ for all large $n$.',
      mean: 'Whatever the constant, $log f(n)$ eventually grows past it. With $f(n) = n$ the crossing is at $n = 2^{C}$.',
      why: 'This is why the gap in the theorem is a factor $log f(n)$: it beats every fixed constant. Padding lets us reach that large $n$ for any machine.',
      say: 'Change the constant with the slider. The crossing moves right, but it never disappears, because log of f keeps growing and the constant does not. That one fact is the heart of the proof.',
      act: (box, st) => {
        box.appendChild(h('label', { for: 'sl-c' }, 'C = <b>' + (st.c || 5) + '</b>'));
        const r = h('input', { id: 'sl-c', type: 'range', min: 2, max: 10, step: 1, value: st.c || 5 }); r.oninput = () => { st.c = +r.value; box.querySelector('label b').textContent = r.value; }; box.appendChild(r);
        row(box, [btn('+ Add 10 zeros', () => { st.m += 10; R(); }), btn('Jump to the crossing', () => { st.m = Math.max(0, 2 ** (st.c || 5) - 4); R(); }), btn('Reset', () => { st.m = 0; R(); }, { class: 'ghost' })]);
      },
      more: [['Explain this simply', 'Whatever constant you pick, $log n$ eventually beats it. Padding is how we get to that "eventually".']] }
  ] },

  /* ===== 5 ===== */
  { title: 'Simulate $M$ for at most $2^{f(n) log f(n)}$ steps', steps: [
    { sc: 'counter', t: 8.6, title: 'Machines can run forever',
      exam: '(4) Simulate $M$ on $w$, counting the simulated steps.',
      mean: 'Some machines never stop: this one reaches configuration C3 again and cycles forever.',
      why: 'If D just waited for $M$, D might run forever too, and then D would not be a decider. Counting steps lets D give up.',
      say: 'D now runs M on the whole input. But some machines never stop: this one comes back to a configuration it has already seen and loops forever. D can’t wait forever, so it counts.',
      act: show('Watch D at the cutoff', 'inside', { mode: 'loop' }), focus: [40, 260, 800, 610] },
    { sc: 'counter', t: 8.6, title: 'Configurations',
      exam: 'Recall: with $s ≥ log n$ work cells, $M$ has at most $|Q| · (n + 2) · s · |Γ|^{s} = 2^{O(s)}$ configurations, and a halting run never repeats one.',
      mean: 'A configuration is a full snapshot: state, tape contents, head positions. There are finitely many, and a halting run cannot revisit one, so it halts within that many steps.',
      why: 'This bounds how long a small-space decider can run: at most $2^{O(f(n))}$ steps. The cutoff must be larger than that.',
      say: 'A configuration is a snapshot of the machine. With s cells there are only two to the order s of them. A machine that halts can never repeat a snapshot, so it halts within that many steps.',
      more: [['Explain the symbols', '$Q$: states. $Γ$: tape alphabet. $n + 2$: input head positions including end markers. $s ≥ log n$ makes the factor $n$ at most $2^{s}$.'], ['Show a numerical example', '2 states, $n = 16$, $s = 4$, alphabet {0, 1, _}: $2 · 18 · 4 · 3^{4} = 11,664$ configurations.']], focus: [40, 260, 800, 610] },
    { sc: 'counter', t: 12, title: 'The cutoff',
      exam: '(5) If the count reaches $2^{f(n) log f(n)}$, reject.',
      mean: 'D stops waiting after an exponential number of steps.',
      why: 'A fixed $O(f(n))$-space decider halts within $2^{a f(n)}$ steps, and $2^{a f(n)} ≤ 2^{f(n) log f(n)}$ once $log f(n) ≥ a$, which padding provides. Careful: reaching the cutoff does not prove $M$ loops; D simply stops waiting.',
      say: 'So D sets a cutoff: two to the f log f steps. Small-space deciders on long inputs always finish before it. If the counter hits the cutoff, D just rejects. That doesn’t prove M loops; D simply stops waiting.' },
    { sc: 'counter', t: 20, title: 'The counter is small',
      exam: 'The counter needs $f(n) log f(n) + 1 = O(f(n) log f(n))$ bits, because $log_{2}(2^{x}) = x$.',
      mean: 'Counting to a huge number needs few digits: 1024 needs only 11 bits.',
      why: 'Without this, the cutoff could break D’s space budget. Counting to an exponential number is not the same as using exponential memory.',
      say: 'Does counting that high cost too much memory? No: a binary counter up to two to the x needs only x plus one bits. Try a few values.',
      act: (box, st) => {
        row(box, [8, 16, 32, 1024].map(v => btn(String(v), () => { st.v = v; R(); }, { 'aria-pressed': st.v === v })));
        row(box, [btn('+1', () => { st.v = Math.min(4095, st.v + 1); R(); }), btn('×2', () => { st.v = Math.min(4095, st.v * 2); R(); }), btn('Reset', () => { st.v = 1; R(); }, { class: 'ghost' })]);
        say(box, `${st.v.toLocaleString()} in binary is ${st.v.toString(2)}: <b>${HS.bits(st.v)} bits</b>.`);
      },
      check: { q: 'A counter must count up to $2^{x}$. About how many bits?', o: ['About $x$', 'About $2^{x}$', 'About $log x$'], a: 0, ex: ['Yes: $x + 1$ bits.', 'That is the value, not its length.', 'Too few: $2^{x}$ has $x + 1$ binary digits.'] }, focus: [840, 400, 740, 480] }
  ] },

  /* ===== 6 ===== */
  { title: 'Flip the answer', steps: [
    { sc: 'inside', p: { mode: 'acc' }, t: 19, title: 'Flip when M finishes in time',
      exam: '(6) If $M$ halts within these limits with output $b ∈$ {0, 1}, output $1 − b$: accept if $M$ rejects, reject if $M$ accepts.',
      mean: 'D does the opposite of $M$, but only when the simulation finishes inside the fence and before the cutoff.',
      why: 'The flip is what makes D disagree with $M$. It must only happen when there is an answer to flip.',
      say: 'Here M accepted inside the limits, so b is one, and D outputs one minus b, zero: reject. Try the other scenarios.',
      act: scenarios },
    { sc: 'inside', p: { mode: 'hog' }, t: 19, title: 'Otherwise, reject',
      exam: '(7) In every other case (bad format, too many cells, cutoff reached), reject." Hence D halts on every input: D is a decider.',
      mean: 'Hitting a limit always means reject, with no flip.',
      why: 'D must halt and stay in its space on every input. Without this rule D would have no answer when $M$ misbehaves.',
      say: 'If M needs more than the fence, or is still running at the cutoff, D rejects. No flip. So D always halts: it is a decider, and L of D is a genuine language.',
      act: scenarios,
      check: { q: 'M is still running when the counter reaches the cutoff. D outputs…', o: ['Reject, without flipping', 'Accept, by flipping', 'It keeps waiting'], a: 0, ex: ['Yes.', 'There is no answer to flip.', 'D must halt.'] } },
    { sc: 'grid', p: { N: 4 }, t: 2, title: 'The diagonal, built by D',
      enter: st => { st.wiz = true; },
      exam: 'By construction, whenever the simulation finishes within the limits: $D(⟨M⟩ 1 0^{m}) ≠ M(⟨M⟩ 1 0^{m})$.',
      mean: 'Rows are machines, columns are their own descriptions as inputs (A = accept = 1, R = reject = 0). D flips each diagonal cell.',
      why: 'This is the diagonal of Scene 2, now built from D’s algorithm. Each machine is beaten on its own input.',
      say: 'Picture a table: machines down the side, their descriptions across the top. D looks only at the diagonal, machine i on its own description, and answers the opposite. Let’s build D’s row together.',
      act: (box, st) => {
        const N = st.N, k = st.k;
        if (st.anim) { say(box, 'Moving D’s answer into D’s row…'); return; }
        if (k >= N) { say(box, 'D’s row is complete. D differs from every machine in the table.', 'ok'); return; }
        const s = st.diag[k], m = 'M' + (k + 1);
        if (st.last) say(box, st.last, 'ok');
        if (st.ph === 0) { box.appendChild(h('p', { class: 'q' }, `Row ${m}: all of ${m}’s answers.`)); row(box, [btn('Highlight its column', () => { st.ph = 1; st.last = null; R(); })]); }
        else {
          box.appendChild(h('p', { class: 'q' }, `Column ⟨${m}⟩ is ${m}’s own description. ${m} on ⟨${m}⟩ ${s === 'A' ? '<b>accepts (1)</b>' : '<b>rejects (0)</b>'}. What should D output?`));
          const go = () => { st.fb = null; st.last = `D now differs from ${m} on ⟨${m}⟩.`; st.anim = { j: k, t0: performance.now() }; R(); };
          const bad = () => { st.fb = `Not quite: D must disagree with ${m} here.`; R(); };
          row(box, [btn('A (accept)', s === 'R' ? go : bad), btn('R (reject)', s === 'A' ? go : bad), btn('Show me', go, { class: 'ghost' })]);
          if (st.fb) say(box, st.fb, 'no');
        }
      }, focus: [300, 120, 1260, 620] },
    { sc: 'grid', p: { N: 4 }, t: 2, title: 'One disagreement is enough',
      enter: st => { if (st.k < st.N) { st.k = st.N; st.ph = 0; } },
      exam: 'If $D(w) ≠ M(w)$ for some input $w$, then $L(D) ≠ L(M)$.',
      mean: 'Click any machine: it disagrees with D on its own description, so it cannot decide $L(D)$.',
      why: 'This turns "D differs from $M$ somewhere" into "$M$ does not decide $L(D)$", which is what Claim 1 needs.',
      say: 'Pick any machine. On its own description, it and D give different answers. One disagreement means different languages, so that machine does not decide L of D.',
      act: (box, st) => {
        row(box, st.diag.map((s, i) => btn('M' + (i + 1), () => { st.sel = i; R(); }, { 'aria-pressed': st.sel === i })));
        if (st.sel != null) { const s = st.diag[st.sel]; say(box, `On ⟨M${st.sel + 1}⟩: M${st.sel + 1} ${s === 'A' ? 'accepts' : 'rejects'}, D ${s === 'A' ? 'rejects' : 'accepts'}. So M${st.sel + 1} does not decide L(D).`, 'ok'); }
      },
      more: [['Why is one difference enough?', 'If $M_{i}$ decided the same language as $D$, the two would agree on every input. They disagree on one, so they decide different languages.']], focus: [300, 120, 1260, 640] },
    { sc: 'grid', p: { N: 4 }, t: 2, title: 'The picture versus the real D',
      enter: st => { if (st.k < st.N) { st.k = st.N; st.ph = 0; } },
      exam: 'Note: D never builds this table; on each input it simulates one machine. No list of the small-space machines is needed.',
      mean: 'The table is intuition. The real D pads inputs, uses a fence and a cutoff, and flips only when the simulation finishes.',
      why: 'Students often think D must know which machines use small space. It does not: each small-space decider is defeated on long padded inputs, and the rest do not matter.',
      say: 'One warning: D never builds this table. It just simulates one machine on one input. And it doesn’t need to know which machines are small-space; each of those is beaten on long enough padded inputs.',
      act: both(box => box.insertAdjacentHTML('beforeend', fmt(`<div class="scroll"><table><thead><tr><th>Picture</th><th>Real proof</th></tr></thead><tbody>
<tr><td>Input $⟨M_{i}⟩$</td><td>Input $⟨M⟩ 1 0^{m}$, long</td></tr>
<tr><td>Every cell has an answer</td><td>$M$ may loop or need too much space</td></tr>
<tr><td>D flips every diagonal cell</td><td>D flips only within its limits</td></tr>
<tr><td>A table on the board</td><td>One simulation per input</td></tr></tbody></table></div>`)), show('Play the 8×8 picture', 'grid', { N: 8 })),
      check: { q: 'Does D need to know in advance which machines use $O(f(n))$ space?', o: ['No: each small-space decider is defeated on long padded inputs', 'Yes, D filters them first'], a: 0, ex: ['Exactly.', 'No filtering happens anywhere in the proof.'] } }
  ] },

  /* ===== 7 ===== */
  { title: 'Claim 1: $L(D) ∉ SPACE(f(n))$', steps: [
    { sc: 'claim1', t: 0.8, title: 'Proof by contradiction',
      exam: '<b>Claim 1.</b> $L(D) ∉ SPACE(f(n))$. <i>Proof</i> by contradiction.',
      mean: 'Assume the opposite of what we want, and show it leads to something impossible.',
      why: 'It is hard to show directly that no machine in the world decides $L(D)$ in small space. Assuming one does gives us a specific machine to argue about.',
      say: 'Claim one. We use proof by contradiction: assume the opposite and show it breaks.',
      more: [['Show a numerical example', 'Claim: there is no largest whole number. Suppose $N$ were the largest. Then $N + 1$ is bigger: contradiction.']] },
    { sc: 'claim1', t: 3.1, title: 'Assume a small-space decider exists',
      exam: 'Suppose $L(D) ∈ SPACE(f(n))$. Then some decider $M_{k}$ decides $L(D)$ using at most $c · f(n)$ cells, for a constant $c$ and all large $n$.',
      mean: 'If the language were in the small class, some specific machine would decide it in small space. Call it $M_{k}$.',
      why: 'This is the definition of $SPACE(f(n))$ applied to $L(D)$. $M_{k}$ is a TM, so it appears in our enumeration (Scene 2).',
      say: 'Suppose L of D were in SPACE f. Then some machine, call it M k, decides it using at most c times f of n cells. M k is in our list of all machines.', focus: [40, 300, 880, 560] },
    { sc: 'claim1', t: 4.7, title: 'Same language, same answers',
      exam: 'Since $M_{k}$ and $D$ decide the same language, $M_{k}(w) = D(w)$ for every input $w$.',
      mean: 'Two deciders of one language agree everywhere.',
      why: 'This is the fact from Scene 2. It is the equation we will break.',
      say: 'M k and D decide the same language, so they must agree on every input.', focus: [40, 300, 880, 560] },
    { sc: 'claim1', t: 6.3, title: 'Choose a long padded input',
      exam: 'Choose $m$ large and let $w = ⟨M_{k}⟩ 1 0^{m}$, $n = |w|$, so that $log f(n)$ exceeds $M_{k}$’s constants. Then D’s simulation of $M_{k}$ on $w$ fits in $f(n) log f(n)$ cells and halts before $2^{f(n) log f(n)}$ steps.',
      mean: 'Feed D the description of $M_{k}$, padded enough that the simulation completes.',
      why: 'This uses Scene 4 (space: $c · d · f(n) ≤ f(n) log f(n)$) and Scene 5 (time: $2^{a f(n)} ≤ 2^{f(n) log f(n)}$). Without enough padding, D might reject at a limit and never flip.',
      say: 'Now pick the input: M k’s own description, padded with enough zeros. Thanks to padding, M k fits in the fence and finishes before the cutoff.', focus: [40, 300, 880, 560] },
    { sc: 'claim1', t: 9.9, title: 'Read off the two answers',
      exam: 'Let $b = M_{k}(w) ∈$ {0, 1}. By construction (step 6), $D(w) = 1 − b$.',
      mean: '$M_{k}$ is a decider, so it halts with a bit $b$. D simulated it to the end and flipped it.',
      why: 'Here the flip from Scene 6 pays off: on this input D is guaranteed to say the opposite of $M_{k}$.',
      say: 'M k halts with some answer, call it b. D simulated M k to the end, so D outputs one minus b.', focus: [40, 300, 880, 560] },
    { sc: 'claim1', t: 12.7, title: 'Substitute',
      exam: 'Hence $b = M_{k}(w) = D(w) = 1 − b$, i.e. $2b = 1$.',
      mean: 'Put the two answers into the equation from line 3.',
      why: 'This combines "they must agree" with "D flips": the two cannot both be true.',
      say: 'But they must agree. So b equals one minus b, which means two b equals one.' },
    { sc: 'claim1', t: 12.7, title: 'Test both values of b',
      exam: 'No $b ∈$ {0, 1} satisfies $2b = 1$: contradiction.',
      mean: 'A bit is 0 or 1. Try each.',
      why: 'We must check that the equation really is impossible, not just odd-looking.',
      say: 'If b is zero, we get zero equals one. If b is one, we get one equals zero. Both are false.',
      enter: st => { st.bt = null; st.tried = {}; },
      act: (box, st) => {
        row(box, [0, 1].map(b => btn('b = ' + b, () => { st.tried[b] = 1; st.bt = st.tried[0] && st.tried[1] ? 2 : b; R(); })));
        if (st.tried[0]) say(box, '$b = 0$: $0 = 1 − 0 = 1$. False.', 'no');
        if (st.tried[1]) say(box, '$b = 1$: $1 = 1 − 1 = 0$. False.', 'no');
        if (st.tried[0] && st.tried[1]) say(box, 'Both fail: no bit satisfies $b = 1 − b$.', 'ok');
      } },
    { sc: 'claim1', t: 18, title: 'Claim 1 holds',
      enter: (st, api) => { st.bt = 2; api.claim(1); },
      exam: 'Therefore the assumption is false: $L(D) ∉ SPACE(f(n))$. ∎ (Claim 1)',
      mean: 'No small-space machine decides $L(D)$.',
      why: 'This is the first half of the strict containment, and it is ticked in the checklist.',
      say: 'So our assumption was wrong. No machine decides L of D in order f space. Claim one is done.',
      check: { q: 'Why can’t $b = 1 − b$ hold?', o: ['$b$ is 0 or 1, and both make it false', '$b$ must be 2', 'Because D never halts'], a: 0, ex: ['Yes.', 'A bit is 0 or 1.', 'D always halts.'] } }
  ] },

  /* ===== 8 ===== */
  { title: 'Claim 2: $L(D) ∈ SPACE(f(n) log f(n))$', steps: [
    { sc: 'claim2', t: 2, title: 'The simulation workspace',
      exam: '<b>Claim 2.</b> $L(D) ∈ SPACE(f(n) log f(n))$. <i>Proof.</i> The simulation uses at most $f(n) log f(n)$ cells, since D rejects otherwise (step 3).',
      mean: 'The fence is the biggest part of D’s memory.',
      why: 'We now count every part of D’s tape; the fence is the first.',
      say: 'Claim two: count D’s memory. First, the fence: f log f cells, never more.' },
    { sc: 'claim2', t: 4.6, title: 'The step counter',
      exam: 'The step counter uses $f(n) log f(n) + 1$ bits.',
      mean: 'From Scene 5: counting to $2^{x}$ takes $x + 1$ bits.',
      why: 'Without this bound the cutoff could blow the budget.',
      say: 'Second, the step counter: about f log f bits.' },
    { sc: 'claim2', t: 7.6, title: 'Budget and bookkeeping',
      exam: 'Computing $f(n)$ uses $O(f(n))$ cells (space-constructibility); bookkeeping such as the input-head position uses $O(log n) ⊆ O(f(n))$ cells, as $f(n) ≥ log n$.',
      mean: 'The remaining parts are smaller.',
      why: 'Both hypotheses are used here: constructibility and $f(n) ≥ log n$.',
      say: 'Third, measuring f of n takes order f cells. Fourth, remembering where the input head is takes order log n, which is at most order f.' },
    { sc: 'claim2', t: 10.6, title: 'Add them up',
      exam: 'Total: $O(f log f) + O(f log f) + O(f) + O(log n) = O(f(n) log f(n))$.',
      mean: 'Big-O keeps the fastest-growing part and ignores constant factors.',
      why: 'This is the space bound Claim 2 needs.',
      say: 'Add them up. Big O keeps only the biggest term and drops constants: order f log f.',
      more: [['Why constants disappear', 'Big-O asks whether the total is at most some constant times $f(n) log f(n)$ for large $n$. Example: $f log f = 1,000$, $f = 100$, $log n = 10$: $2 · 1,000 + 100 + 10 = 2,110 ≤ 4 · 1,000$.']] },
    { sc: 'claim2', t: 15.3, title: 'Claim 2 holds',
      enter: (st, api) => api.claim(2),
      exam: 'D halts on every input (step 5), so D decides $L(D)$ in $O(f(n) log f(n))$ space: $L(D) ∈ SPACE(f(n) log f(n))$. ∎ (Claim 2)',
      mean: '$L(D)$ sits inside the big box.',
      why: 'Space alone is not enough: D must also be a decider, which the cutoff guarantees.',
      say: 'And D always halts, thanks to the cutoff. So D decides L of D in order f log f space. Claim two is done.' }
  ] },

  /* ===== 9 ===== */
  { title: 'Conclusion', steps: [
    { sc: 'claim2', t: 20, title: 'Put the pieces together',
      exam: 'By Claim 2, $L(D) ∈ SPACE(f(n) log f(n))$; by Claim 1, $L(D) ∉ SPACE(f(n))$; and $SPACE(f(n)) ⊆ SPACE(f(n) log f(n))$.',
      mean: 'One language inside the big box, outside the small box, and the small box inside the big one.',
      why: 'These are exactly the three facts that define strict containment.',
      say: 'Now combine everything. The small class sits inside the big one, and L of D is in the big class but not in the small one.' },
    { sc: 'recap', t: 12, title: 'The theorem, proven',
      exam: 'Therefore $SPACE(f(n)) ⊊ SPACE(f(n) log f(n))$. ∎',
      mean: 'Enumerate, Simulate, Flip, Contradict: that is the whole proof.',
      why: 'This returns to the theorem we stated in Scene 1.',
      say: 'So SPACE f is strictly inside SPACE f log f. The whole proof in four words: enumerate, simulate, flip, contradict.',
      act: (box, st, api) => row(box, [btn('Show my complete proof', () => api.openProof(), { class: 'primary' }), btn('Go to Practice', () => HS.app.setMode('practice'), { class: 'ghost' })]) }
  ] },

  /* ===== 10 ===== */
  { title: 'Applications and revision', steps: [
    { sc: 'ladder', t: 7.2, title: 'L ⊊ PSPACE',
      exam: '<b>Corollary.</b> With $f(n) = log n$: $L = SPACE(log n) ⊊ SPACE(log n · log log n) ⊆ SPACE(n) ⊆ PSPACE$, so $L ⊊ PSPACE$.',
      mean: 'Substitute $f(n) = log n$ (constructible, $≥ log n$), then climb.',
      why: 'One strict step anywhere makes the chain strict: if $A ⊊ B ⊆ C$ then $A ⊊ C$.',
      say: 'Put f equals log n. Then L is strictly inside SPACE log n log log n, which sits inside SPACE n and PSPACE. So L is strictly inside PSPACE, proven.',
      act: (box, st, api) => row(box, [btn('Show the big picture', () => api.show('chain'), { class: 'ghost' })]),
      check: { q: 'Which step gives the strictness in $L ⊊ PSPACE$?', o: ['The hierarchy theorem with $f(n) = log n$', '$SPACE(n) ⊆ PSPACE$', 'The definition of L'], a: 0, ex: ['Yes.', 'That step is only ⊆.', 'A definition separates nothing.'] } },
    { sc: 'ladder', t: 15, title: 'NL ⊊ PSPACE, via Savitch',
      exam: 'By Savitch, $NL ⊆ SPACE(log^{2} n) ⊊ SPACE(n) ⊆ PSPACE$, so $NL ⊊ PSPACE$. Similarly $PSPACE ⊊ EXPSPACE$.',
      mean: 'Savitch turns nondeterministic log space into deterministic $log^{2} n$ space, then hierarchy separates.',
      why: 'The hierarchy theorem compares deterministic space only; Savitch bridges the gap.',
      say: 'Savitch’s theorem puts NL inside SPACE log squared n. Hierarchy separates that from SPACE n. So NL is strictly inside PSPACE too.',
      more: [['Show the formal details', '$SPACE(log^{2} n) ⊊ SPACE(n)$: take $f(n) = n / log n$ (space-constructible). Then $log^{2} n ≤ f(n)$ for large $n$, and $f log f ≤ n$.']] },
    { sc: 'family', t: 15, title: 'The hierarchy family',
      exam: 'Remark: the time hierarchy gives $P ⊊ EXPTIME$; the nondeterministic time hierarchy gives $NP ⊊ NEXPTIME$.',
      mean: 'Solid arcs are proven, labelled with the theorem that proves them. Dashed or "?" means open.',
      why: 'Knowing which theorem proves which separation is a classic oral question.',
      say: 'The same diagonal idea gives a whole family: time hierarchy gives P strictly inside EXPTIME, the nondeterministic version gives NP strictly inside NEXPTIME.',
      act: box => box.insertAdjacentHTML('beforeend', HS.sc.family.tools()),
      more: [['Gap and speedup theorems', 'Gap theorem (Borodin): some computable $f$ has $TIME(f) = TIME(2^{f})$, so without constructibility more resource can buy nothing. Speedup theorem (Blum): some languages have no fastest algorithm.']] },
    { sc: 'family', t: 15, title: 'What this does not settle',
      exam: 'Remark: these arguments compare amounts of one resource, so they do not decide P vs NP or P vs PSPACE.',
      mean: 'P and NP use the same amount of time; they differ in determinism.',
      why: 'Since $P ⊊ EXPTIME$ and $P ⊆ NP ⊆ PSPACE ⊆ EXPTIME$, at least one of those inclusions is strict, but nobody knows which.',
      say: 'What this cannot do: separate P from NP. They use the same resource bound; the difference is nondeterminism, which the diagonal never compares.',
      check: { q: 'Why can’t this proof separate P from NP?', o: ['Same resource bound, different determinism', 'NP is not a set of languages', 'P is too small'], a: 0, ex: ['Right.', 'NP is a set of languages.', 'Size is not the issue.'] } },
    { sc: 'traps', t: 0.5, title: 'Common mistakes: true or false?', exam: null,
      mean: 'Twelve statements. The first five are classic traps; the stage reveals each fix as you answer.',
      why: 'These are the misunderstandings examiners look for.',
      say: 'Let’s finish with some quick true or false questions. These are the classic traps.',
      enter: st => { if (st.q == null) { st.q = 0; st.score = 0; st.ans = null; st.r = 0; } },
      act: (box, st) => {
        if (st.q >= TF.length) { say(box, `You got <b>${st.score} of ${TF.length}</b> right first time.`, 'ok'); row(box, [btn('Start again', () => { st.q = 0; st.score = 0; st.ans = null; st.r = 0; R(); })]); return; }
        const [s, truth, why] = TF[st.q];
        box.appendChild(h('p', { class: 'muted' }, `Statement ${st.q + 1} of ${TF.length}`));
        box.appendChild(h('p', { class: 'q' }, s));
        const pick = v => { if (st.ans != null) return; st.ans = v; if (v === truth) st.score++; if (st.q < 5) st.r = Math.max(st.r, st.q + 1); R(); };
        row(box, [btn('True', () => pick(true), { 'aria-pressed': st.ans === true }), btn('False', () => pick(false), { 'aria-pressed': st.ans === false })]);
        if (st.ans != null) { say(box, (st.ans === truth ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + 'This is ' + (truth ? 'true' : 'false') + '. ' + why, st.ans === truth ? 'ok' : 'no'); row(box, [btn('Next statement →', () => { st.q++; st.ans = null; R(); })]); }
      } },
    { sc: 'recap', t: 12, title: 'Oral defence questions', exam: null,
      mean: 'Questions a professor is likely to ask. Try answering aloud before opening each one.',
      why: 'Saying the reasons out loud is the best test that you understand each line of the proof.',
      say: 'If you have questions, here are the ones I prepared for.',
      act: (box, st, api) => {
        box.insertAdjacentHTML('beforeend', '<div class="dl">' + QA.map(([q, a]) => `<details><summary>${fmt(q)}</summary><p>${fmt(a)}</p></details>`).join('') + '</div>');
        row(box, [btn('Show my complete proof', () => api.openProof()), btn('Open Exam notes', () => HS.app.setMode('notes'), { class: 'ghost' })]);
      } }
  ] }
  ];

  HS.watch = [['computers'], ['space'], ['theorem'], ['encode'], ['cantor', { N: 6 }], ['grid', { N: 8 }], ['inside'], ['pad'], ['counter'], ['claim1'], ['claim2'], ['chain'], ['ladder'], ['family'], ['traps'], ['recap']];
  HS.legacy = { 1: 11, 2: 1, 3: 2, 4: 4, 5: 5, 6: 6, 7: 7, 8: 9, 9: 10, 10: 12, 11: 13, 12: 14, 13: 15 };
})();
