/* App engine: Learn (step-by-step), Watch (timeline autoplay), Practice, Exam notes. */
(function () {
  const { el, T, cl, fmt, plain, store } = HS;
  const $ = s => document.querySelector(s);
  const sg = $('#sg'), stage = $('#stage');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SY = window.speechSynthesis;
  const A = { mode: 'learn', ch: 0, si: 0, wi: 0, t: 0, play: !RM, seg: null, spd: 1, narr: false, extra: null, notes: false, cues: [], ci: -2, spoken: -1, talking: false, tok: 0 };
  let cur = null, last = performance.now();
  store.load();
  const D = store.data;
  const totalSteps = HS.ch.reduce((a, c) => a + c.steps.length, 0);
  const LINES = []; HS.ch.forEach((c, ch) => c.steps.forEach((s, si) => { if (s.exam) LINES.push({ ch, si, exam: s.exam, n: LINES.length + 1 }); }));
  HS.LINES = LINES;
  const seenStep = (ch, si) => !!(D.seen[ch] && D.seen[ch][si]);

  /* ---------- stage ---------- */
  function mount(id, params, learn, force) {
    const key = id + '|' + JSON.stringify(params || {}) + '|' + (learn ? 1 : 0);
    if (!force && cur && cur.key === key) return false;
    const sc = HS.sc[id];
    sg.textContent = '';
    T(sg, 60, 84, sc.h, 42, { class: 'b' });
    const g = el('g', null, sg);
    const st = Object.assign({ learn: !!learn, emit: onEmit }, params || {});
    cur = { key, id, sc, st, render: sc.init(g, st) };
    return true;
  }
  function onEmit() { if (A.mode === 'learn') renderAct(); }
  function setView(focus) {
    const small = window.innerWidth < 700;
    let [x, y, w, hh] = small && focus ? focus : [0, 0, 1600, 900];
    if (small) { const cx = x + w / 2, cy = y + hh / 2; if (w / hh > 4 / 3) hh = (w * 3) / 4; else w = (hh * 4) / 3; x = cx - w / 2; y = cy - hh / 2; if (w <= 1600) x = cl(x, 0, 1600 - w); if (hh <= 900) y = cl(y, 0, 900 - hh); }
    stage.setAttribute('viewBox', [x, y, w, hh].map(v => Math.round(v)).join(' '));
  }

  /* ---------- narration ---------- */
  const say = s => s.replace(/1 − b/g, 'one minus b').replace(/⊊/g, ' is strictly inside ').replace(/⊆/g, ' is inside ').replace(/∉/g, ' is not in ').replace(/∈/g, ' is in ').replace(/≠/g, ' is not equal to ').replace(/≥/g, ' at least ').replace(/≤/g, ' at most ').replace(/·/g, ' times ').replace(/[⟨⟩]/g, '').replace(/f\(n\)/g, 'f of n').replace(/²/g, ' squared').replace(/\^/g, ' to the power ').replace(/−/g, ' minus ').replace(/10…0/g, ' one zero zero ').replace(/→/g, ', then ');
  function hush() { A.tok++; A.talking = false; if (SY) try { SY.cancel(); } catch (e) {} }
  function speak(s) { if (!SY) return; hush(); const my = A.tok; try { const u = new SpeechSynthesisUtterance(say(s)); u.rate = cl(A.spd, 0.6, 1.6); u.lang = 'en-US'; u.onend = u.onerror = () => { if (my === A.tok) A.talking = false; }; A.talking = true; SY.speak(u); } catch (e) { A.talking = false; } }

  /* ---------- learn mode ---------- */
  const step = () => HS.ch[A.ch].steps[A.si];
  const same = (a, b) => a && b && a.sc === b.sc && JSON.stringify(a.p || {}) === JSON.stringify(b.p || {});
  function startOf(C, si) { const s = C.steps[si], prev = si > 0 ? C.steps[si - 1] : null; return s.from != null ? s.from : same(prev, s) ? prev.t : 0; }
  function play(a, b) { A.seg = { a, b }; A.t = a; if (RM || a >= b) { A.t = b; A.seg = null; } }
  function lgo(ch, si, how) {
    if (ch >= HS.ch.length) { ch = HS.ch.length - 1; si = HS.ch[ch].steps.length - 1; }
    A.ch = cl(ch, 0, HS.ch.length - 1);
    const C = HS.ch[A.ch];
    A.si = cl(si, 0, C.steps.length - 1);
    const s = step();
    A.extra = null; hush();
    mount(s.sc, s.p, !s.auto);
    A.stepSt = cur.st;
    if (s.enter) s.enter(cur.st, api);
    if (how === 'jump') { A.seg = null; A.t = s.t; } else play(startOf(C, A.si), s.t);
    (D.seen[A.ch] = D.seen[A.ch] || {})[A.si] = 1;
    D.last = { ch: A.ch, si: A.si }; store.save();
    setView(s.focus); renderPanel(); renderProof(); renderNav(); setHash();
    if (A.narr) speak(stepSpeech(s));
  }
  const api = {
    play: (a, b) => play(a, b),
    replay: () => { const C = HS.ch[A.ch], s = step(); if (mount(s.sc, Object.assign({}, s.p, A.extra || {}), !s.auto)) { A.stepSt = cur.st; if (s.enter) s.enter(cur.st, api); renderAct(); } setView(s.focus); play(startOf(C, A.si), s.t); },
    remount: extra => { const s = step(); A.extra = extra; mount(s.sc, Object.assign({}, s.p, extra), true, true); A.stepSt = cur.st; setView(s.focus); play(0, cur.sc.dur); renderAct(); },
    show: (id, p) => { mount(id, p || {}, false, true); setView(null); play(0, cur.sc.dur); },
    openProof: () => openProof(),
    claim: n => { D.claims[n] = 1; store.save(); },
    redraw: () => renderAct()
  };
  HS.app = { redraw: () => { renderAct(); if (cur) cur.render(A.t, performance.now()); }, setMode: (m, o) => setMode(m, o) };

  const stepSpeech = s => (s.say ? s.say : plain(s.title) + '. ' + plain(s.mean));
  function checklist() {
    const c = n => D.claims[n] ? 'done' : '';
    return `<div class="ckl" aria-label="Proof checklist"><span class="${c(1)}">${D.claims[1] ? '✓' : '○'} ${fmt('Claim 1: $L(D) ∉ SPACE(f(n))$')}</span><span class="${c(2)}">${D.claims[2] ? '✓' : '○'} ${fmt('Claim 2: $L(D) ∈ SPACE(f(n) log f(n))$')}</span></div>`;
  }
  function renderPanel() {
    const C = HS.ch[A.ch], s = step(), box = $('#lpanel');
    let html = '';
    if ((A.ch === 0 && A.si >= 3) || (A.ch >= 1 && A.ch <= 8)) html += checklist();
    html += `<p class="kick">Scene ${A.ch + 1} of ${HS.ch.length} · Step ${A.si + 1} of ${C.steps.length} · ${fmt(C.title)}</p><h2 id="stitle">${fmt(s.title)}</h2>`;
    html += s.exam ? `<section class="exam" aria-label="What to write in the exam"><p class="lbl">What to write in the exam</p><div class="examtxt">${fmt(s.exam)}</div></section>`
      : '<section class="exam rev"><p class="lbl">Revision step</p><div class="examtxt">Nothing new to write: this step checks your understanding.</div></section>';
    html += `<p class="lbl">What does this mean?</p><div class="txt">${fmt(s.mean)}</div>`;
    html += `<p class="lbl">Why do we need this step?</p><div class="txt">${fmt(s.why)}</div>`;
    if (s.act) html += '<p class="lbl">Visual demonstration: try it</p>';
    html += '<div id="act" class="act"></div>';
    if (s.say) html += `<details class="script" ${D.script ? 'open' : ''}><summary>What to say while presenting</summary><p>${fmt(s.say)}</p></details>`;
    const hs = s.more || [];
    html += '<div class="helpers">' + (hs.length ? '<span class="lbl inl">Explain more:</span>' : '') + hs.map(([l], i) => `<button type="button" class="chip" data-h="${i}" aria-expanded="false" aria-controls="reveal">${l}</button>`).join('') + '<button type="button" class="chip" id="hreplay">Repeat this animation</button></div><div id="reveal" class="reveal" hidden></div>';
    if (s.check) html += checkHTML(s.check);
    html += '<div class="row botnav"><button type="button" data-bn="p">← Previous</button><button type="button" data-bn="n" class="primary">Next →</button></div>';
    box.innerHTML = html;
    box.scrollTop = 0; const sd = box.closest('.side'); if (sd) sd.scrollTop = 0;
    box.querySelector('[data-bn=p]').onclick = () => { prev(); window.scrollTo({ top: 0 }); };
    box.querySelector('[data-bn=n]').onclick = () => { next(); window.scrollTo({ top: 0 }); };
    const sc = box.querySelector('details.script'); if (sc) sc.ontoggle = () => { D.script = sc.open ? 1 : 0; store.save(); };
    box.querySelectorAll('[data-h]').forEach(b => (b.onclick = () => {
      const r = $('#reveal'), open = b.getAttribute('aria-expanded') === 'true';
      box.querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-expanded', 'false'));
      if (open) { r.hidden = true; return; }
      b.setAttribute('aria-expanded', 'true'); r.hidden = false; r.innerHTML = `<p class="rh">${b.textContent}</p><div>${fmt(hs[+b.dataset.h][1])}</div>`;
    }));
    $('#hreplay').onclick = api.replay;
    if (s.check) bindCheck(box.querySelector('.check'), s.check, A.ch + '-' + A.si);
    renderAct();
    const n = C.steps.length;
    $('#lstep').textContent = `Step ${A.si + 1} of ${n}`;
    $('#ldots').innerHTML = C.steps.map((x, i) => `<span class="${i < A.si ? 'past' : i === A.si ? 'now' : ''}"></span>`).join('');
    $('#lprev').disabled = A.ch === 0 && A.si === 0;
    const lastStep = A.si === n - 1;
    $('#lnext').textContent = lastStep ? (A.ch === HS.ch.length - 1 ? 'Go to Practice →' : 'Next scene →') : 'Next step →';
    $('#lcap').textContent = plain(s.title);
    stage.setAttribute('aria-label', plain(C.title) + ': ' + plain(s.title) + '. ' + plain(s.mean));
    updProg();
  }
  function renderAct() {
    const s = step(), box = $('#act');
    if (!box || A.mode !== 'learn') return;
    const keep = document.activeElement && box.contains(document.activeElement) ? document.activeElement.textContent : null;
    box.textContent = '';
    if (s.act) s.act(box, A.stepSt, api);
    box.hidden = !s.act;
    if (keep) { const b = [...box.querySelectorAll('button')].find(x => x.textContent === keep); if (b) b.focus(); }
  }

  /* ---------- Building Our Proof ---------- */
  const visLines = () => LINES.filter(L => seenStep(L.ch, L.si) || (L.ch === A.ch && L.si === A.si));
  function linesHTML(list, big) {
    let out = '', last = -1;
    list.forEach(L => {
      if (L.ch !== last) { if (last >= 0) out += '</ol>'; out += `<p class="pgh">Scene ${L.ch + 1} · ${fmt(HS.ch[L.ch].title)}</p><ol class="pl">`; last = L.ch; }
      const now = L.ch === A.ch && L.si === A.si;
      out += `<li value="${L.n}" class="${now ? 'now' : ''}"><button type="button" data-ch="${L.ch}" data-si="${L.si}" ${now ? 'aria-current="step"' : ''} title="Revisit this step">${fmt(L.exam)}</button></li>`;
    });
    return out + (last >= 0 ? '</ol>' : '');
  }
  function renderProof() {
    const box = $('#proof'); if (!box) return;
    const vis = visLines(), done = vis.length === LINES.length && seenStep(LINES[LINES.length - 1].ch, LINES[LINES.length - 1].si);
    $('#pcount').textContent = `${vis.length} of ${LINES.length} lines`;
    const body = $('#plist');
    body.innerHTML = linesHTML(D.proofMin ? vis.filter(L => L.ch === A.ch && L.si === A.si) : vis) + (done ? '<p class="pdone">✓ Your proof is complete. Open the full view to read or copy it.</p>' : '');
    body.hidden = false;
    $('#pmin').textContent = D.proofMin ? 'Show all' : 'Current only';
    $('#pmin').setAttribute('aria-pressed', D.proofMin ? 'true' : 'false');
    const nowEl = body.querySelector('li.now');
    if (nowEl) body.scrollTop = Math.max(0, nowEl.offsetTop - body.clientHeight / 2 + nowEl.offsetHeight / 2);
  }
  function proofText() { return visLines().map(L => L.n + '. ' + plain(L.exam)).join('\n'); }
  function openProof() {
    const m = $('#pmodal'), vis = visLines(), left = LINES.length - vis.length;
    $('#pmbody').innerHTML = linesHTML(vis, true) + (left ? `<p class="muted">${left} more line${left > 1 ? 's' : ''} will appear as you continue the lesson.</p>` : '<p class="pdone">✓ Complete: this is an exam-ready proof of the space hierarchy theorem.</p>');
    $('#pmmsg').textContent = '';
    m.hidden = false; $('#pmclose').focus();
  }
  function closeProof() { $('#pmodal').hidden = true; }
  const onLine = e => { const b = e.target.closest('[data-ch]'); if (!b) return; closeProof(); if (A.mode !== 'learn') setMode('learn', { ch: +b.dataset.ch, si: +b.dataset.si }); else lgo(+b.dataset.ch, +b.dataset.si, 'fwd'); };
  $('#plist').onclick = onLine; $('#pmbody').onclick = onLine;
  $('#pfull').onclick = openProof; $('#pmclose').onclick = closeProof;
  $('#pmodal').onclick = e => { if (e.target.id === 'pmodal') closeProof(); };
  $('#pmin').onclick = () => { D.proofMin = D.proofMin ? 0 : 1; store.save(); renderProof(); };
  $('#pmcopy').onclick = () => {
    const t = proofText(), msg = $('#pmmsg');
    const fallback = () => { const r = document.createRange(); r.selectNodeContents($('#pmbody')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); msg.textContent = 'Text selected: press Ctrl+C (or ⌘C) to copy.'; };
    try { navigator.clipboard.writeText(t).then(() => { msg.textContent = 'Copied to clipboard.'; }, fallback); } catch (e) { fallback(); }
  };
  function checkHTML(c) {
    return `<div class="check" role="group" aria-label="Check your understanding"><p class="rh">Quick check</p><p class="q">${fmt(c.q)}</p><div class="opts">${c.o.map((o, i) => `<button type="button" data-i="${i}">${fmt(o)}</button>`).join('')}</div><p class="fb" role="status" hidden></p></div>`;
  }
  function bindCheck(box, c, key) {
    const fb = box.querySelector('.fb');
    box.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => {
      const i = +b.dataset.i, ok = i === c.a;
      b.classList.add(ok ? 'ok' : 'no');
      if (ok) box.querySelectorAll('[data-i]').forEach(x => (x.disabled = true));
      fb.hidden = false; fb.className = 'fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + fmt(Array.isArray(c.ex) ? c.ex[i] : c.ex || '') + (ok ? '' : ' Try another option.');
      if (D.checks[key] == null) D.checks[key] = ok ? 1 : 0; else if (ok) D.checks[key] = D.checks[key] || 0.5;
      store.save(); updProg();
    }));
  }

  /* ---------- watch mode ---------- */
  const scrub = $('#scrub'), tm = $('#tm'), pb = $('#play'), cap = $('#cap');
  const fmtT = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const cueAt = x => { let k = -1; A.cues.forEach((c, i) => { if (c[0] <= x) k = i; }); return k; };
  function wbuild(keep) {
    const [id, p] = HS.watch[A.wi];
    mount(id, p, false, true);
    A.cues = typeof cur.sc.cues === 'function' ? cur.sc.cues(cur.st) : cur.sc.cues;
    const d = cur.sc.dur;
    A.t = keep != null ? Math.min(keep, d) : RM && !A.play ? d : 0;
    scrub.max = d; A.ci = -2;
  }
  function wload(i, keep) {
    A.wi = cl(i, 0, HS.watch.length - 1); hush(); wbuild(keep); A.spoken = cueAt(A.t) - 1;
    setView(null); renderWatchPanel(); renderNav(); setHash(); wdraw();
  }
  function renderWatchPanel() {
    const sc = cur.sc, tb = $('#wtools'), nb = $('#wnotes');
    if (sc.tools) { tb.hidden = false; tb.innerHTML = '<h3>Scene tools</h3>' + sc.tools(); sc.bind && sc.bind(tb, () => { wload(A.wi); setPlay(true); }, () => { wbuild(A.t); A.spoken = cueAt(A.t); }); } else { tb.hidden = true; tb.innerHTML = ''; }
    nb.innerHTML = `<h3>Presenter notes · scene ${A.wi + 1}</h3><ul>` + sc.notes.map(n => '<li>' + fmt(n) + '</li>').join('') + '</ul>';
    nb.hidden = !A.notes;
    $('#wnow').innerHTML = `<p class="kick">Scene ${A.wi + 1} of ${HS.watch.length}</p><h2>${fmt(sc.h)}</h2>`;
  }
  function wdraw() {
    scrub.value = A.t; const k = cueAt(A.t);
    if (k !== A.ci) { A.ci = k; const s = k >= 0 ? A.cues[k][1] : ''; cap.innerHTML = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\^\(([^)]*)\)/g, '<sup>$1</sup>').replace(/\^(\w+)/g, '<sup>$1</sup>'); }
    tm.textContent = fmtT(A.t) + ' / ' + fmtT(cur.sc.dur);
  }
  function setPlay(v) { A.play = v; pb.textContent = v ? '❚❚ Pause' : '▶ Play'; pb.setAttribute('aria-label', v ? 'Pause' : 'Play'); if (!v) { hush(); A.spoken = cueAt(A.t) - 1; } }

  /* ---------- frame loop ---------- */
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (A.mode === 'watch' && cur) {
      if (A.play) {
        let nt = A.t + dt * A.spd;
        if (A.narr) { const nx = A.spoken + 1; if (nx < A.cues.length && nt >= A.cues[nx][0]) { if (A.talking) nt = Math.max(A.t, Math.min(nt, A.cues[nx][0])); else { speak(A.cues[nx][1]); A.spoken = nx; } } }
        const d = cur.sc.dur;
        if (nt >= d) { nt = d; if (!(A.narr && A.talking)) { if (A.wi < HS.watch.length - 1) { wload(A.wi + 1); requestAnimationFrame(frame); return; } setPlay(false); } }
        A.t = nt;
      }
      cur.render(A.t, now); wdraw();
    } else if (A.mode === 'learn' && cur) {
      if (A.seg) { A.t += dt * A.spd; if (A.t >= A.seg.b) { A.t = A.seg.b; A.seg = null; } }
      cur.render(A.t, now);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- navigation, modes, progress ---------- */
  function renderNav() {
    const nav = $('#pills');
    if (A.mode === 'learn') {
      nav.innerHTML = HS.ch.map((c, i) => { const seen = Object.keys(D.seen[i] || {}).length, done = seen >= c.steps.length; return `<button type="button" data-i="${i}" class="${i === A.ch ? 'on' : ''} ${done ? 'done' : ''}" aria-label="Scene ${i + 1}: ${plain(c.title)}${done ? ' (completed)' : ''}" ${i === A.ch ? 'aria-current="step"' : ''} title="${plain(c.title)}">${i + 1}</button>`; }).join('');
      $('#navtitle').innerHTML = `Scene ${A.ch + 1}: ` + fmt(HS.ch[A.ch].title);
    } else {
      nav.innerHTML = HS.watch.map(([id], i) => `<button type="button" data-i="${i}" class="${i === A.wi ? 'on' : ''}" aria-label="Scene ${i + 1}: ${plain(HS.sc[id].t)}" ${i === A.wi ? 'aria-current="step"' : ''} title="${plain(HS.sc[id].t)}">${i + 1}</button>`).join('');
      $('#navtitle').innerHTML = `Scene ${A.wi + 1}: ` + fmt(HS.sc[HS.watch[A.wi][0]].t);
    }
  }
  function renderMenu() {
    const m = $('#menu');
    const list = A.mode === 'learn' ? HS.ch.map((c, i) => { const seen = Object.keys(D.seen[i] || {}).length; return `<li><button type="button" data-i="${i}" class="${i === A.ch ? 'on' : ''}"><b>${i + 1}</b><span>${fmt(c.title)}</span><small>${seen}/${c.steps.length} steps</small></button></li>`; }).join('')
      : HS.watch.map(([id], i) => `<li><button type="button" data-i="${i}" class="${i === A.wi ? 'on' : ''}"><b>${i + 1}</b><span>${fmt(HS.sc[id].t)}</span><small>${Math.round(HS.sc[id].dur)} s</small></button></li>`).join('');
    m.querySelector('ol').innerHTML = list;
  }
  function updProg() {
    const seen = Object.values(D.seen).reduce((a, o) => a + Object.keys(o).length, 0);
    const pct = Math.round((seen / totalSteps) * 100);
    $('#prog').style.width = pct + '%';
    $('#progtxt').textContent = `${pct}% of steps seen`;
  }
  function setHash() {
    const h = A.mode === 'learn' ? `#learn-${A.ch + 1}-${A.si + 1}` : A.mode === 'watch' ? `#watch-${A.wi + 1}` : '#' + A.mode;
    try { history.replaceState(null, '', h); } catch (e) {}
  }
  function setMode(m, opts) {
    if (m !== 'watch') { hush(); }
    A.mode = m;
    document.body.dataset.mode = m;
    document.querySelectorAll('#modes [data-mode]').forEach(b => b.setAttribute('aria-current', b.dataset.mode === m ? 'page' : 'false'));
    $('#app').hidden = !(m === 'learn' || m === 'watch');
    $('#practice').hidden = m !== 'practice';
    $('#notes').hidden = m !== 'notes';
    cur = null;
    if (m === 'learn') lgo(opts && opts.ch != null ? opts.ch : A.ch, opts && opts.si != null ? opts.si : A.si, opts && opts.how || 'fwd');
    else if (m === 'watch') { wload(opts && opts.wi != null ? opts.wi : A.wi); setPlay(!RM); }
    else { if (m === 'practice') HS.practice.render(); setHash(); }
    window.scrollTo({ top: 0 });
  }

  /* ---------- controls ---------- */
  $('#modes').onclick = e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); };
  $('#pills').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (A.mode === 'learn') lgo(i, 0, 'fwd'); else { wload(i); } };
  $('#allbtn').onclick = () => { const m = $('#menu'); renderMenu(); m.hidden = !m.hidden; $('#allbtn').setAttribute('aria-expanded', String(!m.hidden)); if (!m.hidden) m.querySelector('button').focus(); };
  $('#menu').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { $('#menu').hidden = true; $('#allbtn').setAttribute('aria-expanded', 'false'); const i = +b.dataset.i; if (A.mode === 'learn') lgo(i, 0, 'fwd'); else wload(i); } else if (e.target.closest('#menuclose')) { $('#menu').hidden = true; $('#allbtn').setAttribute('aria-expanded', 'false'); } };
  const next = () => { const n = HS.ch[A.ch].steps.length; if (A.si < n - 1) lgo(A.ch, A.si + 1, 'fwd'); else if (A.ch < HS.ch.length - 1) lgo(A.ch + 1, 0, 'fwd'); else setMode('practice'); };
  const prev = () => { if (A.si > 0) lgo(A.ch, A.si - 1, 'jump'); else if (A.ch > 0) lgo(A.ch - 1, HS.ch[A.ch - 1].steps.length - 1, 'jump'); };
  $('#lnext').onclick = next; $('#lprev').onclick = prev; $('#lreplay').onclick = () => api.replay();
  pb.onclick = () => { if (!A.play && A.wi === HS.watch.length - 1 && A.t >= cur.sc.dur) wload(0); setPlay(!A.play); };
  $('#wprev').onclick = () => wload(A.wi - 1); $('#wnext').onclick = () => wload(A.wi + 1);
  scrub.oninput = () => { A.t = +scrub.value; hush(); A.spoken = cueAt(A.t) - 1; cur.render(A.t, performance.now()); wdraw(); };
  $('#spd').onchange = e => { A.spd = +e.target.value; };
  const nb = $('#narr'); if (!SY) nb.hidden = true;
  nb.onclick = () => { A.narr = !A.narr; nb.setAttribute('aria-pressed', A.narr); hush(); if (A.mode === 'watch') { A.spoken = cueAt(A.t) - 1; if (A.narr && !A.play) setPlay(true); } else if (A.narr) speak(stepSpeech(step())); };
  const ntb = $('#nt'); ntb.onclick = () => { A.notes = !A.notes; $('#wnotes').hidden = !A.notes; ntb.setAttribute('aria-pressed', A.notes); };
  const fsb = $('#fs'); fsb.onclick = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else { const r = $('#app').requestFullscreen(); if (r && r.catch) r.catch(() => {}); } } catch (e) {} };
  $('#reset').onclick = () => { $('#resetbox').hidden = false; $('#resetyes').focus(); };
  $('#resetno').onclick = () => { $('#resetbox').hidden = true; };
  $('#resetyes').onclick = () => { store.reset(); $('#resetbox').hidden = true; HS.practice.reset(); if (A.mode === 'learn') lgo(0, 0, 'fwd'); else if (A.mode === 'practice') HS.practice.render(); updProg(); renderNav(); };
  $('#printbtn').onclick = () => { try { window.print(); } catch (e) {} };
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea,summary') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, onBtn = e.target.closest('button');
    if (k === 'Escape' && !$('#pmodal').hidden) { closeProof(); return; }
    if (k === 'Escape' && !$('#menu').hidden) { $('#menu').hidden = true; return; }
    if (!$('#pmodal').hidden) return;
    if (A.mode === 'learn') {
      if (k === 'ArrowRight') { e.preventDefault(); next(); }
      else if (k === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if ((k === 'r' || k === 'R') || (k === ' ' && !onBtn)) { e.preventDefault(); api.replay(); }
      else if (k === 'f' || k === 'F') fsb.click();
      else if (k === 'p' || k === 'P') openProof();
    } else if (A.mode === 'watch') {
      if (k === ' ' && !onBtn) { e.preventDefault(); pb.click(); }
      else if (k === 'ArrowRight') { e.preventDefault(); wload(A.wi + 1); }
      else if (k === 'ArrowLeft') { e.preventDefault(); wload(A.wi - 1); }
      else if (k === '.' || k === ',') { const c = cueAt(A.t), j = k === '.' ? c + 1 : Math.max(0, A.t - A.cues[Math.max(c, 0)][0] > 0.6 ? c : c - 1); if (j < A.cues.length) { A.t = A.cues[cl(j, 0, A.cues.length - 1)][0]; hush(); A.spoken = cueAt(A.t) - 1; } }
      else if (k === 'f' || k === 'F') fsb.click();
      else if (k === 'n' || k === 'N') ntb.click();
    }
  });
  window.addEventListener('resize', () => { if (A.mode === 'learn' && cur) setView(step().focus); });

  /* ---------- boot ---------- */
  function route(hs, boot) {
    let m;
    if ((m = /^#s(\d+)$/.exec(hs)) && HS.legacy[+m[1]] != null) setMode('watch', { wi: HS.legacy[+m[1]] });
    else if ((m = /^#watch-(\d+)$/.exec(hs))) setMode('watch', { wi: +m[1] - 1 });
    else if ((m = /^#learn-(\d+)(?:-(\d+))?$/.exec(hs))) setMode('learn', { ch: +m[1] - 1, si: m[2] ? +m[2] - 1 : 0, how: m[2] ? 'jump' : 'fwd' });
    else if (hs === '#practice' || hs === '#notes') setMode(hs.slice(1));
    else if (!boot) return;
    else if (store.data.last) setMode('learn', { ch: store.data.last.ch, si: store.data.last.si, how: 'jump' });
    else setMode('learn', { ch: 0, si: 0 });
  }
  updProg();
  route(location.hash, true);
  window.addEventListener('hashchange', () => route(location.hash, false));
  requestAnimationFrame(frame);
})();
