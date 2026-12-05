// Reports page (reports.html): the farm over time in four tabs (Farm,
// Compare houses, One house, Problems and logging), each for 24 hours,
// 7 days, 30 days or the whole flock, plus a print window with four paper
// reports, a CSV download and a summary to paste into WhatsApp.
// Data comes from history.js; "normal" from farm.js; charts from charts.js.
(function () {
  const { $, el, toast } = window.CoopShell;
  if (!window.CoopShell.ok) return;
  const H = window.CoopHistory;
  const F = window.CoopFarm;
  const C = window.CoopCharts;
  const A = window.CoopAlerts;

  const ALL = H.houses();
  const TOTAL = 'var(--ink)'; // ink, as on the Overview
  const letter = (h) => h.replace(/^House /, '');
  const byLetter = (l) => ALL.find((h) => letter(h) === l);
  const isLayer = (h) => F.flock(h).type === 'layer';
  const fmt = F.fmt;
  const num = (v, d = 0) =>
    v == null || Number.isNaN(v) ? '–' : v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sumOf = (a) => a.reduce((t, v) => t + (v || 0), 0);

  // ---------- State, kept in the address so links and reloads keep it ----------
  const TABS = ['farm', 'compare', 'house', 'logs'];
  const q = new URLSearchParams(window.location.search);
  const state = {
    tab: TABS.includes(q.get('tab')) ? q.get('tab') : 'farm',
    period: H.PERIODS[q.get('p')] ? q.get('p') : '7d',
    houses: (q.get('h') || '').split(',').map(byLetter).filter(Boolean),
    house: byLetter(q.get('house')) || ALL[0],
    metric: q.get('m') || 'mortPct',
    age: q.get('age') === '1',
  };
  if (!state.houses.length) state.houses = [...ALL];

  function saveUrl() {
    const p = new URLSearchParams();
    p.set('tab', state.tab);
    p.set('p', state.period);
    if (state.tab === 'house') p.set('house', letter(state.house));
    else if (state.houses.length !== ALL.length) p.set('h', state.houses.map(letter).join(','));
    if (state.tab === 'compare') {
      p.set('m', state.metric);
      if (state.age) p.set('age', '1');
    }
    window.history.replaceState(null, '', `?${p}`);
  }

  // ---------- Words ----------
  const PHRASE = { '24h': 'today', '7d': 'the last 7 days', '30d': 'the last 30 days', flock: 'this flock' };
  const PREV = { '24h': 'yesterday', '7d': 'the 7 days before', '30d': 'the 30 days before' };
  const STATUS = {
    act: ['Act now', '■'],
    watch: ['Watch', '▲'],
    ok: ['Normal', '●'],
    missing: ['Not logged', '○'],
    nodata: ['No pictures', '○'],
    fixed: ['Fixed', '✓'],
    none: ['No flock', ''],
  };
  const WHY = { deaths: 'deaths', water: 'water', feed: 'feed', heat: 'heat', eggs: 'eggs', activity: 'moving less' };

  function statusTag(s, extra) {
    const [word, mark] = STATUS[s] || STATUS.none;
    const t = el('span', `rp-st ${s}`);
    if (mark) {
      const m = el('span', 'rp-st-mark', mark);
      m.setAttribute('aria-hidden', 'true');
      t.append(m);
    }
    t.append(document.createTextNode(extra ? `${word}: ${extra}` : word));
    return t;
  }

  // ---------- Dates ----------
  // ISO dates for n days, ending `back` days before today.
  function keysBack(n, back = 0) {
    const t0 = H.todayDate();
    return Array.from({ length: n }, (_, i) => H.iso(H.addDays(t0, -(back + n - 1 - i))));
  }
  const PERIOD_DAYS = { '24h': 1, '7d': 7, '30d': 30, flock: null };

  // Sum of a field over some days for some houses; null when no day has it.
  function total(houses, field, keys) {
    const set = keys && new Set(keys);
    let s = 0;
    let n = 0;
    houses.forEach((h) => {
      H.days(h).forEach((d) => {
        if ((!set || set.has(d.date)) && d[field] != null) {
          s += d[field];
          n++;
        }
      });
    });
    return n ? s : null;
  }

  // True when every house had a flock on the first of these days.
  const hadBirds = (houses, keys) => houses.every((h) => H.days(h)[0].date <= keys[0]);

  // Birds at the start of a period (or of each flock, if placed during it).
  const startBirds = (houses, keys) => sumOf(houses.map((h) => {
    const d = H.days(h).find((x) => !keys || keys.includes(x.date));
    return d ? d.alive + (d.deaths || 0) : 0;
  }));

  function rangeText(n) {
    const keys = keysBack(n);
    const a = H.dayLabel(new Date(`${keys[0]}T12:00:00`));
    const b = H.dayLabel(new Date(`${keys.at(-1)}T12:00:00`));
    return n === 1 ? b : `${a} – ${b}`;
  }

  // ---------- Small building blocks ----------
  function tile(label, value, sub, delta) {
    const t = el('div', 'rp-tile');
    t.append(el('div', 'rp-tile-label', label), el('div', 'rp-tile-value', value));
    if (sub) t.append(el('div', 'rp-tile-sub', sub));
    if (delta && delta.text) t.append(el('div', `rp-tile-delta ${delta.cls || ''}`, delta.text));
    return t;
  }

  // "+3 vs the 7 days before". worse: 'up' or 'down' (which way is bad).
  function delta(cur, prev, phrase, worse, digits = 0) {
    if (cur == null || prev == null || !phrase) return null;
    const d = cur - prev;
    if (Math.abs(d) < 10 ** -digits / 2) return { text: `Same as ${phrase}` };
    const bad = (d > 0 && worse === 'up') || (d < 0 && worse === 'down');
    const good = (d < 0 && worse === 'up') || (d > 0 && worse === 'down');
    return { text: `${d > 0 ? '+' : '−'}${num(Math.abs(d), digits)} vs ${phrase}`, cls: bad ? 'bad' : good ? 'good' : '' };
  }

  const grid = (...items) => {
    const g = el('div', 'rp-grid');
    items.filter(Boolean).forEach((i) => g.append(i));
    return g;
  };
  const wide = (node) => {
    node.classList.add('wide');
    return node;
  };
  const note = (text, cls = '') => el('p', `rp-note ${cls}`, text);

  function seriesOf(houses, ax, field, how, map) {
    return houses.map((h) => {
      let v = H.values(h, ax, field, how);
      if (map) v = v.map((x) => (x == null ? null : map(x, h)));
      return { name: h, color: H.color(h), values: v };
    });
  }
  // One line adding up several houses (null only where no house has data).
  function totalSeries(list, name) {
    const n = list[0].values.length;
    const values = Array.from({ length: n }, (_, i) => {
      const v = list.map((s) => s.values[i]).filter((x) => x != null);
      return v.length ? sumOf(v) : null;
    });
    return { name, color: TOTAL, values };
  }
  const stepWord = (ax) => ({ hour: 'each hour', day: 'each day', week: 'each week' })[ax.step];
  const xName = (ax) => ({ hour: 'Hour', day: 'Day', week: 'Week ending' })[ax.step];

  // Day-by-day table for one house (used on One house and the vet report).
  function dayTable(house, list) {
    const layer = isLayer(house);
    const t = el('table', 'rp-days');
    const cols = ['Date', 'Age', 'Alive', 'Dead', 'Feed (bags)', 'Water (L)', 'Hottest', 'Hours over 30\u00a0°C'];
    if (layer) cols.push('Eggs');
    cols.push('Status', 'Logged');
    const hr = el('tr');
    cols.forEach((c, i) => hr.append(el('th', i >= 2 && i <= 8 && c !== 'Status' ? 'n' : '', c)));
    const thead = el('thead');
    thead.append(hr);
    const tb = el('tbody');
    list.slice().reverse().forEach((d) => {
      const tr = el('tr');
      const date = el('th', '', d.label);
      date.scope = 'row';
      tr.append(
        date, el('td', '', d.ageText), el('td', 'n', fmt(d.alive)), el('td', 'n', num(d.deaths)),
        el('td', 'n', num(d.feed, 1)), el('td', 'n', num(d.water)), el('td', 'n', d.tMax == null ? '–' : `${d.tMax}\u00a0°C`),
        el('td', 'n', num(d.hot)),
      );
      if (layer) tr.append(el('td', 'n', d.eggs == null ? '–' : F.eggText(d.eggs)));
      const st = el('td');
      const s = d.deaths == null ? 'missing' : d.status || 'ok';
      st.append(statusTag(s, (s === 'act' || s === 'watch') && d.why ? d.why.map((k) => WHY[k]).join(', ') : ''));
      tr.append(st, el('td', '', d.logged ? `${d.logged.at} ${d.logged.by}` : 'Not yet'));
      tb.append(tr);
    });
    t.append(thead, tb);
    const wrap = scroller(el('div', 'rp-table-wrap'), 'Daily log table');
    wrap.append(t);
    return wrap;
  }

  // A table box that scrolls sideways on a phone: keyboard users can focus it and scroll with arrow keys.
  function scroller(wrap, label) {
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', label);
    return wrap;
  }

  function flockLine(house) {
    const f = F.flock(house);
    const d = H.days(house).at(-1);
    const lost = (100 * (f.placed - d.alive)) / f.placed;
    const age = f.type === 'layer' ? `Week ${f.week}` : `Day ${f.day} of ${f.days}`;
    return `${F.kindText(f)}, ${f.breed}. ${age}. ${fmt(d.alive)} of ${fmt(f.placed)} birds alive (${num(lost, 1)}% lost).`;
  }

  // ---------- Filters ----------
  function renderFilters() {
    const per = $('periods');
    per.textContent = '';
    Object.entries(H.PERIODS).forEach(([key, p]) => {
      const b = el('button', 'seg-btn', p.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(state.period === key));
      b.addEventListener('click', () => {
        state.period = key;
        update();
      });
      per.append(b);
    });

    const pick = $('house-pick');
    pick.textContent = '';
    const single = state.tab === 'house';
    $('houses-label').textContent = single ? 'House' : 'Houses';
    ALL.forEach((h) => {
      const on = single ? state.house === h : state.houses.includes(h);
      const b = el('button', 'seg-btn');
      b.type = 'button';
      const dot = el('i', 'rp-dot');
      dot.style.background = H.color(h);
      b.append(dot, document.createTextNode(h));
      b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', () => {
        if (single) state.house = h;
        else if (on && state.houses.length > 1) state.houses = state.houses.filter((x) => x !== h);
        else if (!on) state.houses = ALL.filter((x) => x === h || state.houses.includes(x));
        else return toast('Keep at least one house selected.');
        update();
      });
      pick.append(b);
    });
  }

  // ---------- Tabs ----------
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function renderTabs() {
    tabs.forEach((t) => {
      const on = t.dataset.tab === state.tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    $('panel').setAttribute('aria-labelledby', `tab-${state.tab}`);
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      state.tab = t.dataset.tab;
      update();
    });
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      state.tab = next.dataset.tab;
      update();
      next.focus();
    });
  });

  // ---------- Farm tab ----------
  function farmTab(panel) {
    const hs = state.houses;
    const p = state.period;
    const n = PERIOD_DAYS[p];
    const cur = n ? keysBack(n) : null;
    // Compare with the period before only when every house had birds then.
    const prev = n && hadBirds(hs, keysBack(n, n)) ? keysBack(n, n) : null;
    const prevWord = PREV[p];
    const layers = hs.filter(isLayer);
    const todayKey = keysBack(1);

    const alive = sumOf(hs.map((h) => H.days(h).at(-1).alive));
    const placed = sumOf(hs.map((h) => F.flock(h).placed));
    const deaths = total(hs, 'deaths', cur);
    // Log figures (deaths, feed, eggs) compare only houses that have logged
    // today, so a missing log doesn't look like a fall.
    const logged = hs.filter((h) => !F.notLogged(h));
    const lv = (list, field) => prev && total(list.filter((h) => logged.includes(h)), field, cur);
    const lp = (list, field) => prev && total(list.filter((h) => logged.includes(h)), field, prev);
    const aliveAtStart = startBirds(hs, cur);
    const feed = total(hs, 'feed', cur);
    const water = total(hs, 'water', cur);
    const eggs = layers.length ? total(layers, 'eggs', cur) : null;

    const tiles = el('div', 'rp-tiles');
    tiles.append(
      tile('Birds alive', fmt(alive), `${fmt(placed)} placed, ${num((100 * (placed - alive)) / placed, 1)}% lost`),
      tile(p === '24h' ? 'Deaths today' : 'Deaths', num(deaths),
        deaths == null ? 'Not logged' : `${num((100 * deaths) / (aliveAtStart || alive), 2)}% of birds`,
        delta(lv(hs, 'deaths'), lp(hs, 'deaths'), prevWord, 'up')),
      tile(p === '24h' ? 'Feed today' : 'Feed used', feed == null ? '–' : `${num(feed, 1)} bags`,
        feed == null ? 'Not logged' : `${fmt(feed * F.BAG_KG)} kg`, delta(lv(hs, 'feed'), lp(hs, 'feed'), prevWord, 'down', 1)),
      tile(p === '24h' ? 'Water today' : 'Water drunk', water == null ? '–' : `${fmt(water)} L`,
        n ? `${fmt((water || 0) / n)} L a day` : `${fmt((water || 0) / Math.max(...hs.map((h) => H.days(h).length)))} L a day`,
        delta(water, prev && total(hs, 'water', prev), prevWord, 'down')),
    );
    if (layers.length) {
      const henDays = total(layers, 'alive', cur);
      tiles.append(tile(p === '24h' ? 'Eggs today' : 'Eggs', eggs == null ? '–' : `${fmt(Math.floor(eggs / F.CRATE))} crates`,
        eggs == null ? 'Not logged' : `${fmt(eggs)} eggs, ${num((100 * eggs) / henDays, 0)}% laid`,
        delta(lv(layers, 'eggs'), lp(layers, 'eggs'), prevWord, 'down')));
    }
    panel.append(tiles);

    const missing = hs.filter((h) => F.notLogged(h));
    if (missing.length && (!cur || cur.includes(todayKey[0]))) {
      panel.append(note(`${missing.join(' and ')} ${missing.length > 1 ? 'have' : 'has'} not logged today, so today’s deaths, feed and eggs are missing for ${missing.length > 1 ? 'them' : 'it'}.`, 'warn'));
    }

    const ax = H.axis(p, hs);
    if (p === '24h') {
      panel.append(grid(
        wide(C.chart({ title: 'Temperature', sub: '°C, each hour', labels: ax.labels, xName: 'Hour', series: seriesOf(hs, ax, 'temp'),
          refs: [{ y: 30, name: '30\u00a0°C' }, { y: 35, name: '35\u00a0°C' }], fmt: (v) => (v == null ? '–' : `${num(v, 1)}\u00a0°C`) })),
        C.chart({ title: 'Water drunk', sub: 'litres, each hour', type: 'bars', labels: ax.labels, xName: 'Hour', series: seriesOf(hs, ax, 'water'), fmt: (v) => num(v) }),
        C.chart({ title: 'Birds moving', sub: '% more or less than usual for the hour', labels: ax.labels, xName: 'Hour', series: seriesOf(hs, ax, 'activity'),
          band: { lo: ax.keys.map(() => -15), hi: ax.keys.map(() => 15), name: 'Usual range' }, fmt: (v) => (v == null ? '–' : `${v > 0 ? '+' : ''}${num(v)}%`) }),
      ));
      panel.append(note('Deaths, feed and eggs are logged once a day, so they appear as totals above. Pick 7 days or longer to chart them.'));
      return;
    }
    const step = stepWord(ax);
    const aliveS = totalSeries(seriesOf(hs, ax, 'alive', 'last'), hs.length > 1 ? 'All selected houses' : hs[0]);
    panel.append(grid(
      wide(C.chart({ title: 'Birds alive', yMin: 0, sub: `end of ${step}, ${hs.length > 1 ? 'all selected houses together' : hs[0]}`, labels: ax.labels, xName: xName(ax), series: [aliveS], fmt: (v) => (v == null ? '–' : fmt(v)) })),
      C.chart({ title: 'Deaths', sub: `birds, ${step}`, type: 'bars', labels: ax.labels, xName: xName(ax), series: seriesOf(hs, ax, 'deaths'), fmt: (v) => num(v) }),
      C.chart({ title: 'Feed used', sub: `50\u00a0kg bags, ${step}`, type: 'bars', labels: ax.labels, xName: xName(ax), series: seriesOf(hs, ax, 'feed'), fmt: (v) => num(v, 1) }),
      C.chart({ title: 'Water drunk', sub: `litres, ${step}`, type: 'bars', labels: ax.labels, xName: xName(ax), series: seriesOf(hs, ax, 'water'), fmt: (v) => num(v) }),
      layers.length
        ? C.chart({ title: 'Eggs collected', sub: `crates of ${F.CRATE}, ${step}`, type: 'bars', labels: ax.labels, xName: xName(ax), series: seriesOf(layers, ax, 'eggs', 'sum', (v) => v / F.CRATE), fmt: (v) => num(v, 1) })
        : null,
    ));
  }

  // ---------- Compare tab ----------
  const pctFmt = (d) => (v) => (v == null ? '–' : `${num(v, d)}%`);
  const METRICS = {
    mortPct: { label: 'Deaths', sub: '% of birds that died', field: 'mortPct', how: 'sum', worse: 'up', fmt: pctFmt(2) },
    lostPct: { label: 'Lost since placed', sub: '% of birds placed', field: 'lostPct', how: 'last', worse: 'up', fmt: pctFmt(1) },
    feedG: { label: 'Feed a bird', sub: 'grams a bird a day', field: 'feedG', how: 'mean', worse: 'down', fmt: (v) => (v == null ? '–' : `${num(v)}\u00a0g`) },
    waterK: { label: 'Water', sub: 'litres per 1,000 birds', field: 'waterK', hour: 'waterK', how: 'mean', worse: 'down', fmt: (v) => (v == null ? '–' : `${num(v, v < 20 ? 1 : 0)}\u00a0L`) },
    tMax: { label: 'Hottest', sub: '°C, highest of the day', field: 'tMax', hour: 'temp', how: 'mean', worse: 'up', fmt: (v) => (v == null ? '–' : `${num(v, 1)}\u00a0°C`) },
    activity: { label: 'Birds moving', sub: '% more or less than usual', field: 'activity', hour: 'activity', how: 'mean', worse: 'down', fmt: (v) => (v == null ? '–' : `${v > 0 ? '+' : ''}${num(v)}%`) },
    lay: { label: 'Eggs laid', sub: '% of hens that laid', field: 'lay', how: 'mean', worse: 'down', layers: true, fmt: pctFmt(0) },
  };

  function compareTab(panel) {
    const p = state.period;
    const hourly = p === '24h';
    if (hourly && !METRICS[state.metric]?.hour) state.metric = 'tMax';
    if (!METRICS[state.metric]) state.metric = 'mortPct';
    const m = METRICS[state.metric];

    const bar = el('div', 'rp-controls');
    const pick = el('div', 'seg');
    pick.setAttribute('role', 'group');
    pick.setAttribute('aria-label', 'Compare');
    Object.entries(METRICS).forEach(([k, x]) => {
      if (hourly && !x.hour) return;
      const b = el('button', 'seg-btn', x.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(k === state.metric));
      b.addEventListener('click', () => {
        state.metric = k;
        update();
      });
      pick.append(b);
    });
    bar.append(pick);
    const ageBox = el('label', 'rp-switch');
    const cb = el('input');
    cb.type = 'checkbox';
    cb.checked = state.age && !hourly;
    cb.disabled = hourly;
    cb.addEventListener('change', () => {
      state.age = cb.checked;
      update();
    });
    ageBox.append(cb, document.createTextNode(' Line up broiler flocks by age'));
    bar.append(ageBox);
    panel.append(bar);

    let hs = state.houses.filter((h) => !m.layers || isLayer(h));
    const notes = [];
    if (m.layers && hs.length < state.houses.length) notes.push('Only layer houses lay eggs.');
    const aligned = state.age && !hourly;
    if (aligned) {
      const lay = hs.filter(isLayer);
      hs = hs.filter((h) => !isLayer(h));
      if (lay.length) notes.push(`${lay.join(' and ')} ${lay.length > 1 ? 'are' : 'is'} layers, so ${lay.length > 1 ? 'they are' : 'it is'} left out when lining up broilers by age.`);
      notes.push('Each flock is shown from its first day, whatever the period, so day 10 in one house sits above day 10 in another.');
    }
    if (!hs.length) {
      panel.append(note('Pick a house this applies to.'));
      notes.forEach((t) => panel.append(note(t)));
      return;
    }

    let labels;
    let series;
    if (aligned) {
      const maxAge = Math.max(...hs.map((h) => H.days(h).length));
      labels = Array.from({ length: maxAge }, (_, i) => `Day ${i + 1}`);
      series = hs.map((h) => {
        const d = H.days(h);
        return { name: h, color: H.color(h), values: labels.map((_, i) => (d[i] ? d[i][m.field] : null)) };
      });
    } else {
      const ax = H.axis(p, hs);
      labels = ax.labels;
      series = seriesOf(hs, ax, hourly ? m.hour : m.field, m.how);
    }
    const ax = aligned ? { step: 'day' } : H.axis(p, hs);
    const per = aligned ? 'by day of the flock' : stepWord(ax);
    panel.append(C.chart({ title: m.label, sub: `${m.sub}, ${per}`, labels, xName: aligned ? 'Flock day' : xName(ax), series, fmt: m.fmt, height: 260 }));

    // Ranking: worst first.
    const rows = series.map((s) => {
      const v = s.values.filter((x) => x != null);
      const last = s.values.findLast((x) => x != null);
      return { s, last, avg: v.length ? sumOf(v) / v.length : null, hi: v.length ? Math.max(...v) : null };
    });
    const farmAvg = rows.filter((r) => r.avg != null);
    const fa = farmAvg.length ? sumOf(farmAvg.map((r) => r.avg)) / farmAvg.length : null;
    rows.sort((a, b) => (m.worse === 'up' ? (b.avg ?? -1e9) - (a.avg ?? -1e9) : (a.avg ?? 1e9) - (b.avg ?? 1e9)));

    const t = el('table', 'rp-rank');
    const head = el('tr');
    ['House', 'Latest', `Average, ${aligned ? 'whole flock' : PHRASE[p]}`, 'Highest', 'vs average of these houses'].forEach((c, i) => head.append(el('th', i ? 'n' : '', c)));
    const thead = el('thead');
    thead.append(head);
    const tb = el('tbody');
    rows.forEach((r) => {
      const tr = el('tr');
      const name = el('th');
      name.scope = 'row';
      const dot = el('i', 'rp-dot');
      dot.style.background = r.s.color;
      const link = el('a', '', r.s.name);
      link.href = `?tab=house&p=${state.period}&house=${letter(r.s.name)}`;
      name.append(dot, link);
      let vs = '–';
      let cls = '';
      if (r.avg != null && fa && hs.length > 1) {
        const d = ((r.avg - fa) / Math.abs(fa)) * 100;
        vs = Math.abs(d) < 5 ? 'About the same' : `${d > 0 ? '+' : '−'}${num(Math.abs(d))}%`;
        if (Math.abs(d) >= 5) cls = (d > 0) === (m.worse === 'up') ? 'bad' : 'good';
      }
      tr.append(name, el('td', 'n', m.fmt(r.last)), el('td', 'n', m.fmt(r.avg)), el('td', 'n', m.fmt(r.hi)), el('td', `n ${cls}`, vs));
      tb.append(tr);
    });
    t.append(thead, tb);
    const wrap = scroller(el('div', 'rp-table-wrap card-like'), 'Houses ranked');
    wrap.append(t);
    panel.append(wrap);
    if (['mortPct', 'feedG', 'waterK', 'lostPct'].includes(state.metric)) notes.unshift('Shown per bird, so houses of different sizes compare fairly.');
    notes.forEach((x) => panel.append(note(x)));
  }

  // ---------- One house tab ----------
  function houseCharts(house, p, height) {
    const hs = [house];
    const ax = H.axis(p, hs);
    const one = (field, how) => [{ name: house, color: H.color(house), values: H.values(house, ax, field, how) }];
    const band = (lo, hi, name) => ({ lo, hi, name });
    const vals = (field, how) => H.values(house, ax, field, how);
    const x = { labels: ax.labels, xName: xName(ax), height };
    const step = stepWord(ax);
    if (p === '24h') {
      return [
        C.chart({ ...x, title: 'Temperature', sub: '°C, each hour', series: one('temp'), refs: [{ y: 30, name: '30\u00a0°C' }, { y: 35, name: '35\u00a0°C' }], fmt: (v) => (v == null ? '–' : `${num(v, 1)}\u00a0°C`) }),
        C.chart({ ...x, title: 'Water drunk', sub: 'litres, each hour', type: 'bars', series: one('water'), fmt: (v) => num(v) }),
        C.chart({ ...x, title: 'Birds moving', sub: '% more or less than usual for the hour', series: one('activity'), band: band(ax.keys.map(() => -15), ax.keys.map(() => 15), 'Usual range'), fmt: (v) => (v == null ? '–' : `${v > 0 ? '+' : ''}${num(v)}%`) }),
      ];
    }
    const out = [
      C.chart({ ...x, title: 'Deaths', sub: `birds, ${step}`, type: 'bars', series: one('deaths'), band: band(vals('deathHi').map((v) => (v == null ? null : 0)), vals('deathHi'), 'Normal, up to'), fmt: (v) => num(v, v % 1 ? 1 : 0) }),
      C.chart({ ...x, title: 'Feed a bird', sub: `grams a bird a day, ${step}`, series: one('feedG', 'mean'), band: band(vals('feedGuide', 'mean').map((v) => v && v * 0.9), vals('feedGuide', 'mean').map((v) => v && v * 1.1), 'Guide for the age ±10%'), fmt: (v) => (v == null ? '–' : `${num(v)}\u00a0g`) }),
      C.chart({ ...x, title: 'Water drunk', sub: `litres, ${step === 'each week' ? 'a day, average each week' : step}`, series: one('water', 'mean'), band: band(vals('waterAvg', 'mean').map((v) => v && v * 0.9), vals('waterAvg', 'mean').map((v) => v && v * 1.1), 'Last 3 days ±10%'), fmt: (v) => (v == null ? '–' : `${num(v)}\u00a0L`) }),
      C.chart({ ...x, title: 'Hottest', sub: `°C, ${step === 'each week' ? 'hottest day each week' : 'highest of each day'}`, series: one('tMax', 'max'), refs: [{ y: 30, name: '30\u00a0°C' }, { y: 35, name: '35\u00a0°C' }], fmt: (v) => (v == null ? '–' : `${num(v, 1)}\u00a0°C`) }),
    ];
    if (isLayer(house)) {
      out.push(C.chart({ ...x, title: 'Eggs laid', yMin: 0, yMax: 100, sub: `% of hens that laid, ${step}`, series: one('lay', 'mean'), band: band(vals('layGuide', 'mean').map((v) => v && Math.max(0, v - 5)), vals('layGuide', 'mean').map((v) => v && v + 5), 'Guide for the age ±5'), fmt: pctFmt(0) }));
    }
    out.push(C.chart({ ...x, title: 'Birds moving', sub: `% more or less than usual, ${step}`, series: one('activity', 'mean'), band: band(ax.keys.map(() => -15), ax.keys.map(() => 15), 'Usual range'), fmt: (v) => (v == null ? '–' : `${v > 0 ? '+' : ''}${num(v)}%`) }));
    return out;
  }

  function houseTab(panel) {
    const house = state.house;
    const p = state.period;
    const head = el('div', 'rp-flock');
    head.append(el('p', '', flockLine(house)));
    const f = F.flock(house);
    head.append(f.logged ? el('p', 'rp-muted', `Logged today at ${f.logged.at} by ${f.logged.by}.`) : el('p', 'rp-muted warn', 'Not logged today yet.'));
    const open = el('a', 'text-link', 'Open house page');
    open.href = `house.html?h=${encodeURIComponent(letter(house))}`;
    head.append(open);
    panel.append(head);

    if (p === '24h') {
      const tiles = el('div', 'rp-tiles');
      F.metrics(house).list.forEach((x) => {
        const t = tile(x.label, x.value, x.compare);
        t.append(statusTag(x.status));
        tiles.append(t);
      });
      panel.append(tiles);
    }
    panel.append(grid(...houseCharts(house, p, 200)));
    if (p !== '24h') {
      const n = PERIOD_DAYS[p];
      const h2 = el('h2', 'rp-h2', `Daily log, ${PHRASE[p]}`);
      const rows = H.lastDays(house, Math.min(n || Infinity, 30));
      if (rows.length < H.days(house).length && !n) {
        h2.textContent = 'Daily log, the last 30 days';
        panel.append(h2, dayTable(house, rows), note('For every day of the flock, use Print or save a report and choose Download CSV.'));
      } else panel.append(h2, dayTable(house, rows));
    }
  }

  // ---------- Problems and logging tab ----------
  function worstOf(list) {
    if (!list.length) return 'none';
    const rank = ['act', 'watch', 'missing', 'ok'];
    return list.map((d) => (d.deaths == null ? 'missing' : d.status || 'ok')).sort((a, b) => rank.indexOf(a) - rank.indexOf(b))[0];
  }

  function logsTab(panel) {
    const hs = state.houses;
    const p = state.period;
    const ax = p === '24h' ? { step: 'day', keys: keysBack(1), labels: ['Today'] } : H.axis(p, hs);
    const groups = ax.groups || ax.keys.map((k) => [k]);

    // Strip: one row per house, one cell per day (or week).
    const box = el('section', 'rp-card');
    box.append(el('h2', 'rp-h2', `Each house, ${ax.step === 'week' ? 'week' : 'day'} by ${ax.step === 'week' ? 'week' : 'day'}`));
    const legend = el('div', 'rp-strip-legend');
    ['act', 'watch', 'ok', 'missing', 'none'].forEach((s) => {
      const k = el('span', 'rp-key');
      k.append(el('i', `rp-cell ${s}`), document.createTextNode(STATUS[s][0]));
      legend.append(k);
    });
    box.append(legend);
    const strip = el('div', 'rp-strip');
    strip.style.setProperty('--n', groups.length);
    const counts = {};
    hs.forEach((h) => {
      const byDate = new Map(H.days(h).map((d) => [d.date, d]));
      const row = el('div', 'rp-strip-row');
      row.append(el('div', 'rp-strip-name', h));
      const cells = el('div', 'rp-strip-cells');
      const c = { act: 0, watch: 0, ok: 0, missing: 0, logged: 0, early: 0, days: 0 };
      groups.forEach((g, i) => {
        const list = g.map((k) => byDate.get(k)).filter(Boolean);
        const s = worstOf(list);
        list.forEach((d) => {
          c.days++;
          const st = d.deaths == null ? 'missing' : d.status || 'ok';
          c[st]++;
          if (d.logged) {
            c.logged++;
            if (d.logged.at < '10:00') c.early++;
          }
        });
        const why = [...new Set(list.flatMap((d) => d.why || []))].map((k) => WHY[k]).join(', ');
        const cell = el('span', `rp-cell ${s}`);
        const label = `${h}, ${ax.labels[i]}: ${STATUS[s][0]}${why && (s === 'act' || s === 'watch') ? ` (${why})` : ''}`;
        cell.title = label;
        cell.setAttribute('role', 'img');
        cell.setAttribute('aria-label', label);
        if (s === 'act' || s === 'watch') cell.textContent = STATUS[s][1];
        cells.append(cell);
      });
      counts[h] = c;
      row.append(cells);
      strip.append(row);
    });
    const axisRow = el('div', 'rp-strip-row axis');
    axisRow.append(el('div', 'rp-strip-name'));
    const lab = el('div', 'rp-strip-cells');
    lab.append(el('span', '', ax.labels[0]), el('span', '', ax.labels.at(-1)));
    axisRow.append(lab);
    strip.append(axisRow);
    box.append(strip);
    panel.append(box);

    // Summary per house.
    const t = el('table', 'rp-rank');
    const head = el('tr');
    ['House', 'Act now', 'Watch', 'Normal', 'Logged', 'Logged before 10:00', 'Today'].forEach((x, i) => head.append(el('th', i && i < 6 ? 'n' : '', x)));
    const thead = el('thead');
    thead.append(head);
    const tb = el('tbody');
    hs.forEach((h) => {
      const c = counts[h];
      const tr = el('tr');
      const name = el('th');
      name.scope = 'row';
      const dot = el('i', 'rp-dot');
      dot.style.background = H.color(h);
      name.append(dot, document.createTextNode(h));
      const f = F.flock(h);
      const today = el('td');
      if (f.logged) today.textContent = `${f.logged.at} by ${f.logged.by}`;
      else {
        const a = el('a', '', 'Not logged: log now');
        a.href = `house.html?h=${encodeURIComponent(letter(h))}#log`;
        today.append(a);
      }
      tr.append(name, el('td', 'n', num(c.act)), el('td', 'n', num(c.watch)), el('td', 'n', num(c.ok)),
        el('td', 'n', `${c.logged} of ${c.days} days`), el('td', `n ${c.days && c.early / c.days < 0.8 ? 'bad' : ''}`, `${c.early} of ${c.days}`), today);
      tb.append(tr);
    });
    t.append(thead, tb);
    const wrap = scroller(el('div', 'rp-table-wrap card-like'), 'Days by status and logging');
    wrap.append(t);
    panel.append(el('h2', 'rp-h2', `Days by status and logging, ${PHRASE[p]}`), wrap);
    panel.append(note('Status uses the same rules as the house pages: deaths, water, feed, heat, eggs and how much birds move, against what is normal for each house and flock age.'));

    // Camera alerts today.
    const alerts = A.all().filter((a) => hs.includes(A.houseOf(a)));
    const list = el('ul', 'rp-alerts');
    alerts.forEach((a) => {
      const li = el('li');
      const fixed = A.fixedInfo(a);
      li.append(statusTag(fixed ? 'fixed' : a.kind === 'act' ? 'act' : a.kind === 'watch' ? 'watch' : 'nodata', fixed ? `${fixed.at} by ${fixed.by}` : ''));
      const link = el('a', '', a.title);
      link.href = `alert.html?id=${encodeURIComponent(a.id)}`;
      li.append(link, el('span', 'rp-muted', `${a.where}, since ${a.started}`));
      list.append(li);
    });
    panel.append(el('h2', 'rp-h2', 'Camera alerts today'), alerts.length ? list : note('No camera alerts today.'));
  }

  // ---------- Render ----------
  function update() {
    saveUrl();
    renderTabs();
    renderFilters();
    const panel = $('panel');
    panel.textContent = '';
    ({ farm: farmTab, compare: compareTab, house: houseTab, logs: logsTab })[state.tab](panel);
  }

  // ---------- Print window ----------
  const dlg = $('print-dialog');
  const form = $('pd-form');
  const sheet = $('sheet');
  const kind = () => form.elements.kind.value;
  let made = null; // { csv: [[...]], summary: '' } for the report on show

  ALL.forEach((h) => {
    const lab = el('label', 'pd-check');
    const cb = el('input');
    cb.type = 'checkbox';
    cb.value = h;
    cb.checked = true;
    lab.append(cb, document.createTextNode(` ${h}`));
    $('pd-house-list').append(lab);
    const o = el('option', '', h);
    o.value = h;
    $('pd-house').append(o);
  });

  const printedAt = () => new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const farmName = () => (window.CoopShell.demo ? 'Demo farm' : 'Your farm');

  function sheetHead(title, range) {
    const h = el('header', 'sh-head');
    const brand = el('div', 'sh-brand', 'CoopHero');
    h.append(brand, el('h1', '', title), el('p', '', `${farmName()}. ${range}. Printed ${printedAt()}.`));
    return h;
  }
  const section = (title, ...kids) => {
    const s = el('section', 'sh-sec');
    s.append(el('h2', '', title), ...kids.filter(Boolean));
    return s;
  };
  function simpleTable(cols, rows, numeric = []) {
    const t = el('table', 'sh-tbl');
    const tr = el('tr');
    cols.forEach((c, i) => tr.append(el('th', numeric.includes(i) ? 'n' : '', c)));
    const th = el('thead');
    th.append(tr);
    const tb = el('tbody');
    rows.forEach((r) => {
      const row = el('tr');
      r.forEach((v, i) => row.append(el(i ? 'td' : 'th', numeric.includes(i) ? 'n' : '', v)));
      tb.append(row);
    });
    t.append(th, tb);
    return t;
  }

  const CSV_COLS = ['date', 'house', 'flock_age', 'birds_alive', 'deaths', 'feed_bags', 'water_litres', 'max_temp_c', 'hours_over_30c', 'eggs', 'activity_pct', 'status', 'logged_by', 'logged_at'];
  const csvRows = (house, list) => list.map((d) => [
    d.date, house, d.ageText, d.alive, d.deaths, d.feed, d.water, d.tMax, d.hot, d.eggs, d.activity,
    d.deaths == null ? 'not logged' : d.status || '', d.logged ? d.logged.by : '', d.logged ? d.logged.at : '',
  ]);

  function openAlertsList(hs) {
    const open = A.open().filter((a) => hs.includes(A.houseOf(a)));
    if (!open.length) return el('p', '', 'No open alerts.');
    const ul = el('ul', 'sh-list');
    open.forEach((a) => ul.append(el('li', '', `${A.houseOf(a)}: ${a.title} (${a.where}, since ${a.started})`)));
    return ul;
  }

  function dailySheet(hs) {
    const rows = hs.map((h) => {
      const d = H.days(h).at(-1);
      const f = F.flock(h);
      return [h, `${F.kindText(f)}, ${d.ageText.toLowerCase()}`, fmt(d.alive), num(d.deaths), num(d.feed, 1), num(d.water), `${d.tMax}\u00a0°C`,
        isLayer(h) ? (d.eggs == null ? '–' : F.eggText(d.eggs)) : '', d.logged ? `${d.logged.at} ${d.logged.by}` : 'Not yet'];
    });
    const notes = el('div', 'sh-lines');
    for (let i = 0; i < 6; i++) notes.append(el('div', 'sh-line'));
    const sign = el('p', 'sh-sign', 'Checked by ______________________   Signed ______________________');
    const node = el('div');
    node.append(
      sheetHead('Daily sheet', rangeText(1)),
      section('Today', simpleTable(['House', 'Flock', 'Alive', 'Dead', 'Feed (bags)', 'Water (L)', 'Hottest', 'Eggs', 'Logged'], rows, [2, 3, 4, 5, 6])),
      section('Open alerts', openAlertsList(hs)),
      section('Notes', notes, sign),
    );
    const t = sumOf(hs.map((h) => H.days(h).at(-1).deaths));
    const summary = [`CoopHero daily sheet, ${rangeText(1)}`, ...hs.map((h) => {
      const d = H.days(h).at(-1);
      return `${h}: ${fmt(d.alive)} alive, ${d.deaths == null ? 'not logged yet' : `${d.deaths} dead, ${num(d.feed, 1)} bags feed`}, ${fmt(d.water)} L water, max ${d.tMax} °C${d.eggs != null ? `, ${F.eggText(d.eggs)} eggs` : ''}`;
    }), `Total dead today: ${t}`].join('\n');
    return { node, csv: hs.flatMap((h) => csvRows(h, H.lastDays(h, 1))), summary };
  }

  function weeklySheet(hs, withCharts, withTable) {
    const cur = keysBack(7);
    const prev = hadBirds(hs, keysBack(7, 7)) ? keysBack(7, 7) : null;
    const before = (list, field) => prev && total(list, field, prev);
    const layers = hs.filter(isLayer);
    const alive = sumOf(hs.map((h) => H.days(h).at(-1).alive));
    const deaths = total(hs, 'deaths', cur);
    const feed = total(hs, 'feed', cur);
    const water = total(hs, 'water', cur);
    const eggs = layers.length ? total(layers, 'eggs', cur) : null;
    const tiles = el('div', 'rp-tiles sh-tiles');
    tiles.append(
      tile('Birds alive', fmt(alive)),
      tile('Deaths', num(deaths), null, delta(deaths, before(hs, 'deaths'), 'the week before', 'up')),
      tile('Feed used', `${num(feed, 1)} bags`, null, delta(feed, before(hs, 'feed'), 'the week before', 'down', 1)),
      tile('Water drunk', `${fmt(water)} L`, null, delta(water, before(hs, 'water'), 'the week before', 'down')),
    );
    if (layers.length) tiles.append(tile('Eggs', `${fmt(Math.floor((eggs || 0) / F.CRATE))} crates`, null, delta(eggs, before(layers, 'eggs'), 'the week before', 'down')));

    const node = el('div');
    node.append(sheetHead('Weekly farm summary', rangeText(7)), tiles);
    if (withCharts) {
      const ax = H.axis('7d', hs);
      const g = el('div', 'sh-charts');
      g.append(
        C.chart({ title: 'Birds alive', yMin: 0, sub: 'all houses together', labels: ax.labels, series: [totalSeries(seriesOf(hs, ax, 'alive', 'last'), 'All houses')], height: 150, fmt: (v) => (v == null ? '–' : fmt(v)) }),
        C.chart({ title: 'Deaths', sub: 'birds each day', type: 'bars', labels: ax.labels, series: seriesOf(hs, ax, 'deaths'), height: 150, fmt: (v) => num(v) }),
      );
      node.append(g);
    }
    const rows = hs.map((h) => {
      const list = H.lastDays(h, 7);
      const d = sumOf(list.map((x) => x.deaths));
      const fd = list.filter((x) => x.feedG != null);
      const probs = list.filter((x) => x.status === 'act' || x.status === 'watch').length;
      return [h, fmt(list.at(-1).alive), num(d), `${num((100 * d) / (list[0].alive + (list[0].deaths || 0)), 2)}%`,
        num(sumOf(list.map((x) => x.feed)), 1), fd.length ? `${num(sumOf(fd.map((x) => x.feedG)) / fd.length)} g` : '–',
        fmt(sumOf(list.map((x) => x.water))), `${Math.max(...list.map((x) => x.tMax))}\u00a0°C`,
        isLayer(h) ? fmt(Math.floor(sumOf(list.map((x) => x.eggs)) / F.CRATE)) : '', String(probs)];
    });
    if (withTable) node.append(section('Each house, last 7 days', simpleTable(['House', 'Alive', 'Deaths', '% died', 'Feed (bags)', 'Feed a bird a day', 'Water (L)', 'Hottest', 'Egg crates', 'Problem days'], rows, [1, 2, 3, 4, 5, 6, 7, 8, 9])));
    node.append(section('Open alerts', openAlertsList(hs)));
    const summary = [`CoopHero weekly summary, ${rangeText(7)}`, `Birds alive: ${fmt(alive)}`, `Deaths: ${num(deaths)}`, `Feed: ${num(feed, 1)} bags`, `Water: ${fmt(water)} L`,
      ...(layers.length ? [`Eggs: ${fmt(Math.floor((eggs || 0) / F.CRATE))} crates`] : []),
      ...rows.map((r) => `${r[0]}: ${r[2]} deaths (${r[3]}), ${r[4]} bags feed, problem days ${r[9]}`)].join('\n');
    return { node, csv: hs.flatMap((h) => csvRows(h, H.lastDays(h, 7))), summary };
  }

  function vetSheet(house, n, withCharts, withTable) {
    const list = H.lastDays(house, n);
    const deaths = sumOf(list.map((d) => d.deaths));
    const startAlive = list[0].alive + (list[0].deaths || 0);
    const probs = list.filter((d) => d.status === 'act' || d.status === 'watch');
    const node = el('div');
    node.append(sheetHead(`Vet visit: ${house}`, rangeText(n)));
    node.append(section('Flock', el('p', '', flockLine(house)),
      el('p', '', `Over these ${n} days: ${num(deaths)} birds died (${num((100 * deaths) / startAlive, 2)}%), hottest ${Math.max(...list.map((d) => d.tMax))}\u00a0°C, ${probs.length} problem days.`)));
    const pl = el('ul', 'sh-list');
    probs.slice().reverse().forEach((d) => pl.append(el('li', '', `${d.label} (${d.ageText}): ${STATUS[d.status][0]}, ${(d.why || []).map((k) => WHY[k]).join(', ')}`)));
    node.append(section('Problem days', probs.length ? pl : el('p', '', 'None.')));
    if (withCharts) {
      const g = el('div', 'sh-charts');
      g.append(...vetCharts(house, list));
      node.append(g);
    }
    if (withTable) node.append(section('Daily log', dayTable(house, list)));
    const summary = [`CoopHero vet report, ${house}, ${rangeText(n)}`, flockLine(house), `Deaths: ${deaths} (${num((100 * deaths) / startAlive, 2)}%)`,
      ...probs.map((d) => `${d.label}: ${STATUS[d.status][0]}, ${(d.why || []).map((k) => WHY[k]).join(', ')}`)].join('\n');
    return { node, csv: csvRows(house, list), summary };
  }

  // Charts for any run of days (the vet report).
  function vetCharts(house, list) {
    const labels = list.map((d) => d.label);
    const one = (field) => [{ name: house, color: H.color(house), values: list.map((d) => d[field]) }];
    const col = (field, f = (v) => v) => list.map((d) => (d[field] == null ? null : f(d[field])));
    const x = { labels, xName: 'Day', height: 140 };
    return [
      C.chart({ ...x, title: 'Deaths', sub: 'birds each day', type: 'bars', series: one('deaths'), band: { lo: col('deathHi', () => 0), hi: col('deathHi'), name: 'Normal, up to' }, fmt: (v) => num(v, v % 1 ? 1 : 0) }),
      C.chart({ ...x, title: 'Feed a bird', sub: 'grams a day', series: one('feedG'), band: { lo: col('feedGuide', (v) => v * 0.9), hi: col('feedGuide', (v) => v * 1.1), name: 'Guide for the age ±10%' }, fmt: (v) => (v == null ? '–' : `${num(v)}\u00a0g`) }),
      C.chart({ ...x, title: 'Water drunk', sub: 'litres each day', series: one('water'), band: { lo: col('waterAvg', (v) => v * 0.9), hi: col('waterAvg', (v) => v * 1.1), name: 'Last 3 days ±10%' }, fmt: (v) => (v == null ? '–' : `${num(v)}\u00a0L`) }),
      C.chart({ ...x, title: 'Hottest', sub: '°C each day', series: one('tMax'), refs: [{ y: 30, name: '30\u00a0°C' }, { y: 35, name: '35\u00a0°C' }], fmt: (v) => (v == null ? '–' : `${num(v, 1)}\u00a0°C`) }),
    ];
  }

  function flockSheet(house, withCharts, withTable) {
    const f = F.flock(house);
    const list = H.days(house);
    const layer = isLayer(house);
    const last = list.at(-1);
    const deaths = f.placed - last.alive;
    const feed = sumOf(list.map((d) => d.feed));
    const placedOn = new Date(`${list[0].date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const done = !layer && f.day >= f.days;
    const rows = [
      ['Placed', `${placedOn}, ${fmt(f.placed)} birds (${f.breed})`],
      ['Age now', layer ? `Week ${f.week}` : `Day ${f.day} of ${f.days}`],
      ['Birds alive', `${fmt(last.alive)} (${num((100 * last.alive) / f.placed, 1)}% livability)`],
      ['Deaths', `${fmt(deaths)} (${num((100 * deaths) / f.placed, 1)}%)`],
      ['Feed used', `${num(feed, 1)} bags, ${num((feed * F.BAG_KG) / 1000, 2)} tonnes`],
      ['Feed per bird so far', `${num((feed * F.BAG_KG) / last.alive, 2)} kg`],
      ['Water, average a day', `${fmt(sumOf(list.map((d) => d.water)) / list.length)} L`],
    ];
    if (layer) {
      const eggs = sumOf(list.map((d) => d.eggs));
      const weeks = [];
      for (let i = 0; i < list.length; i += 7) weeks.push(list.slice(i, i + 7));
      const lay = weeks.map((w) => sumOf(w.map((d) => d.eggs)) / sumOf(w.map((d) => d.alive)) * 100);
      const peak = Math.max(...lay);
      rows.push(
        ['Eggs collected', `${fmt(eggs)} (${fmt(Math.floor(eggs / F.CRATE))} crates)`],
        ['Best week of lay', `${num(peak)}% in week ${lay.indexOf(peak) + 1}`],
        ['Lay this week', `${num(lay.at(-1))}% (guide ${num(F.guideLay(f.week))}%)`],
      );
    }
    rows.push(['Weight and feed conversion (FCR)', 'Not recorded. Weigh a sample of birds each week to add them.']);

    const node = el('div');
    node.append(sheetHead(`${done ? 'Flock report' : 'Flock report so far'}: ${house}`, `${H.dayLabel(new Date(`${list[0].date}T12:00:00`))} – ${last.label}`));
    const dl = el('dl', 'sh-facts');
    rows.forEach(([k, v]) => dl.append(el('dt', '', k), el('dd', '', v)));
    node.append(section('Summary', dl));
    if (withCharts) {
      const ax = H.axis('flock', [house]);
      const x = { labels: ax.labels, xName: xName(ax), height: 150 };
      const one = (field, how) => [{ name: house, color: H.color(house), values: H.values(house, ax, field, how) }];
      const vals = (field, how) => H.values(house, ax, field, how);
      const g = el('div', 'sh-charts');
      g.append(
        C.chart({ ...x, title: 'Birds alive', yMin: 0, series: one('alive', 'last'), fmt: (v) => (v == null ? '–' : fmt(v)) }),
        C.chart({ ...x, title: 'Deaths', sub: `birds, ${stepWord(ax)}`, type: 'bars', series: one('deaths'), fmt: (v) => num(v) }),
        layer
          ? C.chart({ ...x, title: 'Eggs laid', yMin: 0, yMax: 100, sub: '% of hens that laid', series: one('lay', 'mean'), band: { lo: vals('layGuide', 'mean').map((v) => v && Math.max(0, v - 5)), hi: vals('layGuide', 'mean').map((v) => v && v + 5), name: 'Guide for the age ±5' }, fmt: pctFmt(0) })
          : C.chart({ ...x, title: 'Feed a bird', sub: 'grams a day', series: one('feedG', 'mean'), band: { lo: vals('feedGuide', 'mean').map((v) => v && v * 0.9), hi: vals('feedGuide', 'mean').map((v) => v && v * 1.1), name: 'Guide for the age ±10%' }, fmt: (v) => (v == null ? '–' : `${num(v)}\u00a0g`) }),
      );
      node.append(g);
    }
    if (withTable) {
      const wk = [];
      for (let i = 0; i < list.length; i += 7) {
        const w = list.slice(i, i + 7);
        wk.push([`Week ${i / 7 + 1}`, w[0].label, fmt(w.at(-1).alive), num(sumOf(w.map((d) => d.deaths))), num(sumOf(w.map((d) => d.feed)), 1),
          fmt(sumOf(w.map((d) => d.water))), layer ? fmt(Math.floor(sumOf(w.map((d) => d.eggs)) / F.CRATE)) : '',
          String(w.filter((d) => d.status === 'act' || d.status === 'watch').length)]);
      }
      node.append(section('Week by week', simpleTable(['Week', 'From', 'Alive at end', 'Deaths', 'Feed (bags)', 'Water (L)', 'Egg crates', 'Problem days'], wk, [2, 3, 4, 5, 6, 7])));
    }
    const summary = [`CoopHero flock report, ${house}`, ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n');
    return { node, csv: csvRows(house, list), summary };
  }

  function buildSheet() {
    const k = kind();
    const multi = k === 'daily' || k === 'weekly';
    $('pd-houses').hidden = !multi;
    $('pd-one').hidden = multi;
    $('pd-days').hidden = k !== 'vet';
    const charts = $('pd-charts');
    charts.closest('fieldset').hidden = k === 'daily';
    const hs = [...$('pd-house-list').querySelectorAll('input:checked')].map((c) => c.value);
    sheet.textContent = '';
    if (multi && !hs.length) {
      made = null;
      sheet.append(el('p', 'rp-note', 'Pick at least one house.'));
      return;
    }
    const house = $('pd-house').value;
    const withCharts = $('pd-charts').checked;
    const withTable = $('pd-table').checked;
    if (k === 'daily') made = dailySheet(hs);
    else if (k === 'weekly') made = weeklySheet(hs, withCharts, withTable);
    else if (k === 'vet') made = vetSheet(house, Number($('pd-range').value), withCharts, withTable);
    else made = flockSheet(house, withCharts, withTable);
    sheet.append(made.node);
  }

  $('print-open').addEventListener('click', () => {
    if (state.tab === 'house') $('pd-house').value = state.house;
    dlg.showModal();
    buildSheet();
  });
  form.addEventListener('change', buildSheet);

  $('pd-print').addEventListener('click', () => {
    if (!made) return;
    const root = $('print-root');
    root.textContent = '';
    const copy = sheet.cloneNode(true);
    copy.removeAttribute('id');
    root.append(copy);
    document.body.classList.add('printing');
    window.print();
  });
  window.addEventListener('afterprint', () => {
    document.body.classList.remove('printing');
    $('print-root').textContent = '';
  });

  $('pd-csv').addEventListener('click', () => {
    if (!made) return;
    const cell = (v) => {
      const s = v == null ? '' : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const text = [CSV_COLS, ...made.csv].map((r) => r.map(cell).join(',')).join('\n');
    const a = el('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    a.download = `coophero-${kind()}-${H.iso(H.todayDate())}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('CSV downloaded.');
  });

  $('pd-copy').addEventListener('click', async () => {
    if (!made) return;
    try {
      await navigator.clipboard.writeText(made.summary);
      toast('Summary copied. Paste it into WhatsApp or a message.');
    } catch {
      toast('Could not copy here. Use Download CSV or Print instead.');
    }
  });

  window.CoopShell.ready.then((s) => {
    if (s) update();
  });
})();
