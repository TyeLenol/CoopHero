// Small SVG charts for the Reports page: lines (one per house, with an
// optional "normal" band and reference lines) and stacked columns. Each
// chart has a legend when it shows more than one series, a tooltip that
// follows the pointer or the arrow keys, and a table view.
// Exposes window.CoopCharts.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const GRID = 'var(--grid)';
  const BASE = 'var(--ink)';
  const BAND = 'var(--band)';
  const REF = 'var(--muted)';

  const svgEl = (tag, attrs = {}) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => (typeof v === 'string' && v.startsWith('var(') ? n.style.setProperty(k, v) : n.setAttribute(k, v)));
    return n;
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const defaultFmt = (v) => (v == null ? '–' : (Math.round(v * 10) / 10).toLocaleString('en-GB'));

  // About `count` round tick values covering lo..hi.
  function ticks(lo, hi, count = 4) {
    if (lo === hi) {
      hi = lo + 1;
      lo = Math.min(0, lo - 1);
    }
    const raw = (hi - lo) / count;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
    const start = Math.floor(lo / step) * step;
    const out = [];
    for (let v = start; v <= hi + step * 0.001; v += step) out.push(Math.round(v * 1e6) / 1e6);
    if (out.at(-1) < hi) out.push(out.at(-1) + step);
    return out;
  }

  // Rect with rounded top corners only (a column's data end).
  function topRounded(x, y, w, h, r) {
    r = Math.min(r, w / 2, h);
    return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;
  }

  /**
   * opts: title, sub, type ('line' | 'bars'), labels (x), series
   * [{ name, color, values }], band { lo, hi, name }, refs [{ y, name }],
   * fmt (value -> text), height, yMin, yMax.
   */
  function chart(opts) {
    const o = { type: 'line', height: 200, fmt: defaultFmt, refs: [], ...opts };
    const fig = el('figure', 'rc');
    const head = el('div', 'rc-head');
    const cap = el('figcaption');
    cap.append(el('strong', '', o.title));
    if (o.sub) cap.append(el('span', '', o.sub));
    const toggle = el('button', 'rc-toggle', 'Table');
    toggle.type = 'button';
    toggle.setAttribute('aria-pressed', 'false');
    head.append(cap, toggle);
    fig.append(head);

    const shown = o.series.filter((s) => s.values.some((v) => v != null));
    if (shown.length > 1 || o.band) {
      const lg = el('div', 'rc-legend');
      shown.forEach((s) => {
        const item = el('span', 'rc-key');
        const sw = el('i', o.type === 'bars' ? 'rc-sw box' : 'rc-sw line');
        sw.style.background = s.color;
        item.append(sw, document.createTextNode(s.name));
        lg.append(item);
      });
      if (o.band) {
        const item = el('span', 'rc-key');
        item.append(el('i', 'rc-sw band'), document.createTextNode(o.band.name || 'Normal range'));
        lg.append(item);
      }
      fig.append(lg);
    }

    const plot = el('div', 'rc-plot');
    const tip = el('div', 'rc-tip');
    tip.hidden = true;
    plot.append(tip);
    fig.append(plot);

    const tableWrap = el('div', 'rc-table');
    tableWrap.hidden = true;
    tableWrap.append(table(o, shown));
    fig.append(tableWrap);

    toggle.addEventListener('click', () => {
      const on = tableWrap.hidden;
      tableWrap.hidden = !on;
      plot.hidden = on;
      toggle.textContent = on ? 'Chart' : 'Table';
      toggle.setAttribute('aria-pressed', String(on));
    });

    if (!shown.length) {
      plot.append(el('p', 'rc-empty', o.empty || 'No data for this period.'));
      toggle.hidden = true;
      return fig;
    }

    let lastW = 0;
    const draw = () => {
      const w = Math.round(plot.clientWidth);
      if (!w || w === lastW) return;
      lastW = w;
      render(plot, tip, o, shown, w);
    };
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(plot);
    requestAnimationFrame(draw);
    fig.redraw = () => {
      lastW = 0;
      draw();
    };
    return fig;
  }

  function render(plot, tip, o, shown, W) {
    plot.querySelector('svg')?.remove();
    const H = o.height;
    const n = o.labels.length;
    const bars = o.type === 'bars';

    // Value range.
    const all = [];
    if (bars) {
      for (let i = 0; i < n; i++) all.push(shown.reduce((t, s) => t + (s.values[i] || 0), 0));
    } else shown.forEach((s) => s.values.forEach((v) => v != null && all.push(v)));
    if (o.band) [...o.band.lo, ...o.band.hi].forEach((v) => v != null && all.push(v));
    o.refs.forEach((r) => all.push(r.y));
    let lo = o.yMin ?? (bars ? 0 : Math.min(...all));
    let hi = o.yMax ?? Math.max(...all);
    if (!bars && o.yMin == null) {
      const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.1 || 1;
      lo = lo >= 0 && lo - pad < 0 ? 0 : lo - pad;
      hi += pad;
    }
    const tk = ticks(lo, hi, H < 160 ? 3 : 4);
    lo = Math.min(lo, tk[0]);
    hi = tk.at(-1);

    // Space: y tick text on the left, end labels on the right.
    const tickText = tk.map((t) => defaultFmt(t));
    const left = Math.max(...tickText.map((t) => t.length)) * 6.6 + 12;
    const endLabels = !bars && shown.length > 1 && shown.length <= 4 && W > 420;
    const labelW = Math.max(...o.labels.map((l) => String(l).length)) * 6.4 + 16;
    // Room on the right for end labels, or for half of the last x label.
    const right = endLabels ? 74 : Math.max(12, bars ? 0 : labelW / 2 - 8);
    const top = 10;
    const bottom = 24;
    const pw = Math.max(40, W - left - right);
    const ph = H - top - bottom;
    const y = (v) => top + ph - ((v - lo) / (hi - lo)) * ph;
    const slot = pw / n;
    const x = bars ? (i) => left + slot * (i + 0.5) : (i) => left + (n === 1 ? pw / 2 : (i / (n - 1)) * pw);

    const svg = svgEl('svg', {
      viewBox: `0 0 ${W} ${H}`, width: '100%', class: 'rc-svg', tabindex: '0', role: 'img',
      'aria-label': `${o.title}. Use the arrow keys to read each point, or open the table.`,
    });

    // Grid and y ticks.
    tk.forEach((t, k) => {
      svg.append(svgEl('line', { x1: left, x2: left + pw, y1: y(t), y2: y(t), stroke: t === 0 ? BASE : GRID, 'stroke-width': 1 }));
      const tx = svgEl('text', { x: left - 8, y: y(t) + 4, 'text-anchor': 'end', class: 'rc-tick' });
      tx.textContent = tickText[k];
      svg.append(tx);
    });

    // X labels: today always labelled, others spaced to fit.
    const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(pw / labelW))));
    for (let i = n - 1; i >= 0; i -= every) {
      const tx = svgEl('text', { x: x(i), y: H - 6, 'text-anchor': 'middle', class: 'rc-tick' });
      tx.textContent = o.labels[i];
      svg.append(tx);
    }

    // Normal band.
    if (o.band) {
      let d = '';
      let run = [];
      const flush = () => {
        if (run.length > 1) {
          d += `M${run.map((i) => `${x(i)} ${y(o.band.hi[i])}`).join('L')}`;
          d += `L${run.slice().reverse().map((i) => `${x(i)} ${y(o.band.lo[i])}`).join('L')}Z`;
        }
        run = [];
      };
      for (let i = 0; i < n; i++) {
        if (o.band.lo[i] == null || o.band.hi[i] == null) flush();
        else run.push(i);
      }
      flush();
      if (bars) {
        // Columns: a band behind each column slot.
        for (let i = 0; i < n; i++) {
          if (o.band.lo[i] == null) continue;
          svg.append(svgEl('rect', { x: left + slot * i, width: slot, y: y(o.band.hi[i]), height: Math.max(0, y(o.band.lo[i]) - y(o.band.hi[i])), fill: BAND }));
        }
      } else svg.append(svgEl('path', { d, fill: BAND }));
    }

    // Reference lines.
    o.refs.forEach((r) => {
      svg.append(svgEl('line', { x1: left, x2: left + pw, y1: y(r.y), y2: y(r.y), stroke: REF, 'stroke-width': 1, 'stroke-dasharray': '4 3' }));
      const tx = svgEl('text', { x: left + 4, y: y(r.y) - 4, class: 'rc-ref' });
      tx.textContent = r.name;
      svg.append(tx);
    });

    const hover = svgEl('g', { class: 'rc-hover' });
    svg.append(hover);

    if (bars) {
      const bw = Math.max(2, Math.min(24, slot * 0.68));
      for (let i = 0; i < n; i++) {
        let base = 0;
        const segs = shown.map((s) => ({ s, v: s.values[i] || 0 })).filter((g) => g.v > 0);
        segs.forEach((g, k) => {
          const y0 = y(base);
          const y1 = y(base + g.v);
          const gap = k ? 2 : 0;
          const h = Math.max(0, y0 - y1 - gap);
          base += g.v;
          if (h <= 0) return;
          const bx = x(i) - bw / 2;
          const node = k === segs.length - 1
            ? svgEl('path', { d: topRounded(bx, y1, bw, h, 4) })
            : svgEl('rect', { x: bx, y: y1, width: bw, height: h });
          node.style.fill = g.s.color;
          svg.append(node);
        });
      }
    } else {
      shown.forEach((s) => {
        let d = '';
        let pen = false;
        s.values.forEach((v, i) => {
          if (v == null) {
            pen = false;
            return;
          }
          d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
          pen = true;
        });
        svg.append(svgEl('path', { d, fill: 'none', stroke: s.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
        // Lone points (a gap on both sides) and the last point get a dot.
        s.values.forEach((v, i) => {
          const lone = v != null && s.values[i - 1] == null && s.values[i + 1] == null;
          const lastI = s.values.findLastIndex((u) => u != null);
          if (lone || i === lastI) {
            svg.append(svgEl('circle', { cx: x(i), cy: y(v), r: 4, fill: s.color, stroke: 'var(--white)', 'stroke-width': 2 }));
          }
        });
      });
      if (endLabels) {
        const ends = shown.map((s) => {
          const i = s.values.findLastIndex((v) => v != null);
          return { s, i, yy: y(s.values[i]) };
        });
        const sorted = ends.map((e) => e.yy).sort((a, b) => a - b);
        const clash = sorted.some((v, k) => k && v - sorted[k - 1] < 13);
        if (!clash) {
          ends.forEach((e) => {
            const tx = svgEl('text', { x: x(e.i) + 8, y: e.yy + 4, class: 'rc-end' });
            tx.textContent = e.s.name;
            svg.append(tx);
          });
        }
      }
    }

    // Pointer and keyboard read-out.
    const hit = svgEl('rect', { x: left, y: top, width: pw, height: ph, fill: 'transparent' });
    svg.append(hit);
    let cur = -1;
    function show(i) {
      cur = Math.max(0, Math.min(n - 1, i));
      hover.textContent = '';
      if (bars) hover.append(svgEl('rect', { x: left + slot * cur, y: top, width: slot, height: ph, fill: 'var(--glass-hover)' }));
      else {
        hover.append(svgEl('line', { x1: x(cur), x2: x(cur), y1: top, y2: top + ph, stroke: 'var(--ink)', 'stroke-width': 1, 'stroke-dasharray': '2 3' }));
        shown.forEach((s) => {
          const v = s.values[cur];
          if (v != null) hover.append(svgEl('circle', { cx: x(cur), cy: y(v), r: 4, fill: s.color, stroke: 'var(--white)', 'stroke-width': 2 }));
        });
      }
      tip.textContent = '';
      tip.append(el('div', 'rc-tip-head', o.labels[cur]));
      const rows = bars ? shown.slice().reverse() : shown.slice().sort((a, b) => (b.values[cur] ?? -Infinity) - (a.values[cur] ?? -Infinity));
      rows.forEach((s) => {
        const r = el('div', 'rc-tip-row');
        const key = el('i', 'rc-sw line');
        key.style.background = s.color;
        r.append(el('strong', '', o.fmt(s.values[cur])), key, el('span', '', s.name));
        tip.append(r);
      });
      if (bars && shown.length > 1) {
        const r = el('div', 'rc-tip-row total');
        r.append(el('strong', '', o.fmt(shown.reduce((t, s) => t + (s.values[cur] || 0), 0))), el('span', '', 'Total'));
        tip.append(r);
      }
      if (o.band && o.band.lo[cur] != null) {
        tip.append(el('div', 'rc-tip-note', `${o.band.name || 'Normal'}: ${o.fmt(o.band.lo[cur])}–${o.fmt(o.band.hi[cur])}`));
      }
      tip.hidden = false;
      const scale = plot.clientWidth / W;
      const px = x(cur) * scale;
      const tw = tip.offsetWidth;
      tip.style.left = `${px + 14 + tw > plot.clientWidth ? Math.max(0, px - 14 - tw) : px + 14}px`;
      tip.style.top = `${top * scale}px`;
    }
    function hide() {
      hover.textContent = '';
      tip.hidden = true;
    }
    const indexAt = (e) => {
      const r = svg.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      return bars ? Math.floor((px - left) / slot) : Math.round(((px - left) / pw) * (n - 1));
    };
    svg.addEventListener('pointermove', (e) => show(indexAt(e)));
    svg.addEventListener('pointerdown', (e) => show(indexAt(e)));
    svg.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') hide();
    });
    svg.addEventListener('focus', () => show(cur < 0 ? n - 1 : cur));
    svg.addEventListener('blur', hide);
    svg.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step) show(cur + step);
      else if (e.key === 'Home') show(0);
      else if (e.key === 'End') show(n - 1);
      else if (e.key === 'Escape') hide();
      else return;
      e.preventDefault();
    });

    plot.prepend(svg);
  }

  function table(o, shown) {
    const t = el('table', 'rc-tbl');
    const head = el('tr');
    head.append(el('th', '', o.xName || 'When'));
    shown.forEach((s) => head.append(el('th', '', s.name)));
    if (o.type === 'bars' && shown.length > 1) head.append(el('th', '', 'Total'));
    if (o.band) head.append(el('th', '', o.band.name || 'Normal range'));
    const thead = el('thead');
    thead.append(head);
    const tb = el('tbody');
    o.labels.forEach((lab, i) => {
      const tr = el('tr');
      tr.append(el('th', '', lab));
      shown.forEach((s) => tr.append(el('td', '', o.fmt(s.values[i]))));
      if (o.type === 'bars' && shown.length > 1) tr.append(el('td', '', o.fmt(shown.reduce((x, s) => x + (s.values[i] || 0), 0))));
      if (o.band) tr.append(el('td', '', o.band.lo[i] == null ? '–' : `${o.fmt(o.band.lo[i])}–${o.fmt(o.band.hi[i])}`));
      tb.append(tr);
    });
    t.append(thead, tb);
    return t;
  }

  window.CoopCharts = { chart };
})();
