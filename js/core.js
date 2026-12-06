/* Shared helpers: SVG drawing, easing, math formatting, local progress. */
(function () {
  const HS = (window.HS = { sc: {}, ch: [], watch: [], Q: [] });
  const NS = 'http://www.w3.org/2000/svg';

  HS.el = function (tag, a, p) {
    const e = document.createElementNS(NS, tag);
    if (a) for (const k in a) {
      const v = a[k];
      if (k === 'text') e.textContent = v;
      else if (k === 'fill' || k === 'stroke') e.style[k] = v;
      else e.setAttribute(k, v);
    }
    if (p) p.appendChild(e);
    return e;
  };
  HS.cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  HS.sm = x => x * x * (3 - 2 * x);
  HS.P = (t, a, b) => HS.sm(HS.cl((t - a) / (b - a)));
  HS.op = (e, v) => { e.style.opacity = v; e.style.visibility = v > 0.001 ? 'visible' : 'hidden'; };
  HS.M = o => Object.assign({ 'text-anchor': 'middle' }, o || {});
  HS.T = (g, x, y, s, size, o) => HS.el('text', Object.assign({ x, y, 'font-size': size, fill: 'var(--ink)', text: s }, o || {}), g);
  HS.lines = (g, x, y, arr, size, lh, o) => {
    const t = HS.el('text', Object.assign({ x, y, 'font-size': size, fill: 'var(--ink)' }, o || {}), g);
    arr.forEach((s, i) => HS.el('tspan', { x, dy: i ? lh : 0, text: s }, t));
    return t;
  };
  /* parts: 'text' or [text, fill, 'sup'|'sub'] */
  HS.spans = (g, x, y, parts, size, o) => {
    const t = HS.el('text', Object.assign({ x, y, 'font-size': size, fill: 'var(--ink)' }, o || {}), g);
    let up = 0;
    parts.forEach(p => {
      const [s, f, k] = Array.isArray(p) ? p : [p];
      const a = { text: s };
      if (f) a.fill = f;
      let dy = 0;
      if (k === 'sup') { dy = -size * 0.42; a['font-size'] = Math.round(size * 0.68); }
      else if (k === 'sub') { dy = size * 0.22; a['font-size'] = Math.round(size * 0.68); }
      const d = dy - up;
      if (d) a.dy = d.toFixed(1);
      up = dy;
      HS.el('tspan', a, t);
    });
    return t;
  };
  HS.rnd = seed => { let s = seed || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  HS.bits = v => (v <= 0 ? 1 : Math.floor(Math.log2(v)) + 1);
  HS.nfmt = v => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v).toLocaleString('en-US') : v.toFixed(1));

  /* Math markup: text between $...$ becomes styled math.
     Single letters (except O) are italicised; ^{..} and _{..} become sup/sub. */
  function mathify(s) {
    s = s.replace(/(?<![A-Za-z0-9])([a-zA-NP-Z])(?![A-Za-z0-9])/g, '<i>$1</i>');
    let prev;
    do { prev = s; s = s.replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>'); } while (s !== prev);
    return s;
  }
  HS.fmt = s => (s || '').replace(/\$([^$]+)\$/g, (_, m) => '<span class="mx">' + mathify(m) + '</span>');
  HS.plain = s => {
    const d = document.createElement('div');
    d.innerHTML = HS.fmt(s || '');
    return d.textContent.replace(/\s+/g, ' ').trim();
  };

  /* Local progress (one viewer, one browser). Never required to work. */
  const KEY = 'space-hierarchy-progress-v2';
  const blank = () => ({ v: 1, seen: {}, checks: {}, claims: {}, practice: {}, last: null });
  HS.store = {
    data: blank(),
    load() { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v === 1) Object.assign(this.data, blank(), j); } catch (e) {} return this.data; },
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} },
    reset() { const b = blank(); for (const k in this.data) delete this.data[k]; Object.assign(this.data, b); try { localStorage.removeItem(KEY); } catch (e) {} }
  };
})();
