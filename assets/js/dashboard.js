// Overview: the farm's numbers for today, what needs attention, one camera,
// every house at a glance and two charts (temperature, feeding). Numbers and
// what counts as normal come from farm.js; alerts from alerts-store.js, so
// Overview, Houses and Alerts always agree.
(function () {
  const { $, el, ok, toast } = window.CoopShell;
  const cams = window.CoopCams;
  const farm = window.CoopFarm;
  const store = window.CoopAlerts;
  const data = cams.data;
  const ov = data.overview;
  if (!ok) return;

  const fmt = farm.fmt;
  const letter = (house) => house.replace(/^House\s+/, '');
  const hh = (h) => String(h).padStart(2, '0') + ':00';
  const last = (arr) => arr[arr.length - 1];
  const span = (cls, text) => el('span', cls, text);
  const minutes = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  // ---------- Status: act | nodata | watch | ok (same rule as Houses) ----------
  const ORDER = { act: 0, nodata: 1, watch: 2, ok: 3, missing: 3 };
  const TAG = { act: 'Act now', nodata: 'No data', watch: 'Watch', ok: 'Normal' };
  const TAG_CLASS = { act: 'act', nodata: 'off', watch: 'watch', ok: 'ok' };
  function statusOf(house) {
    const kinds = store.openIn(house).map((a) => a.kind);
    const fromAlerts = ['act', 'nodata', 'watch'].find((k) => kinds.includes(k)) || 'ok';
    const fromNumbers = farm.worst(house);
    return ORDER[fromNumbers] < ORDER[fromAlerts] ? fromNumbers : fromAlerts;
  }
  function tag(status, text) {
    const t = span('tag t-' + TAG_CLASS[status]);
    const mark = el('i');
    mark.setAttribute('aria-hidden', 'true');
    t.append(mark, span('tag-text', text || TAG[status]));
    return t;
  }
  const tone = (s) => (s === 'act' ? 'bad' : s === 'watch' ? 'warn' : '');
  const isOff = (s) => s === 'act' || s === 'watch';
  const worstOf = (list) => list.reduce((w, s) => (ORDER[s] < ORDER[w] ? s : w), 'ok');
  // [house, metric] for every house that has this metric today.
  const metricsOf = (key) => cams.houses.map((h) => [h, farm.metrics(h)?.get(key)]).filter(([, m]) => m);
  const joinNodes = (nodes, sep = ' · ') => nodes.flatMap((n, i) => (i ? [sep, n] : [n]));

  // ---------- Page head ----------
  function head() {
    const hour = new Date().getHours();
    const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    $('greeting').textContent = `Good ${part}.`;

    const t = farm.totals(cams.houses);
    const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    $('kicker').textContent = `${date} · ${cams.houses.length} houses · ${fmt(t.alive)} birds`;

    const online = data.cameras.filter((c) => !c.offline).length;
    $('updated').textContent = `Updated ${ov.updated} · ${online} of ${data.cameras.length} cameras online`;

    const summary = $('summary');
    summary.textContent = '';
    const by = (s) => cams.houses.filter((h) => statusOf(h) === s);
    const act = by('act');
    const nodata = by('nodata');
    const watch = by('watch');
    if (!act.length && !nodata.length && !watch.length) {
      summary.append(el('b', '', 'All houses look normal.'), ' Nothing needs you right now.');
      return;
    }
    const list = (hs) => (hs.length > 1 ? `${hs.slice(0, -1).join(', ')} and ${last(hs)}` : hs[0]);
    let lead;
    if (act.length) lead = `${list(act)} ${act.length > 1 ? 'need' : 'needs'} a look.`;
    else if (watch.length) lead = `Keep an eye on ${list(watch)}.`;
    else lead = `A camera in ${list(nodata)} is offline.`;
    const rest = [];
    if (act.length && watch.length) rest.push(`${list(watch)} ${watch.length > 1 ? 'have' : 'has'} something to watch`);
    if (nodata.length && (act.length || watch.length)) rest.push(`a camera in ${list(nodata)} is offline`);
    const restText = rest.length ? ` ${rest.join(' and ').replace(/^./, (c) => c.toUpperCase())}.` : ' Everything else is close to normal.';
    summary.append(el('b', '', lead), restText);
  }

  // ---------- Small SVG helpers ----------
  const NS = 'http://www.w3.org/2000/svg';
  function svgAdd(parent, name, attrs, text) {
    const node = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([k, v]) => (typeof v === 'string' && v.startsWith('var(') ? node.style.setProperty(k, v) : node.setAttribute(k, v)));
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
  }
  // Size the SVG to its box so text and dots are never stretched.
  function canvas(svg, height) {
    svg.textContent = '';
    const w = Math.max(120, Math.round(svg.getBoundingClientRect().width));
    svg.setAttribute('viewBox', `0 0 ${w} ${height}`);
    svg.setAttribute('height', height);
    return w;
  }
  const label = (svg, x, y, text, anchor = 'start') => svgAdd(svg, 'text', { x, y, class: 'axis', 'text-anchor': anchor }, text);

  // ---------- Sparklines inside the number tiles ----------
  function spark(svg, values, { min, max, color = 'var(--ink)', bars = false, line = null } = {}) {
    const h = 30;
    const w = canvas(svg, h);
    const known = values.filter((v) => v != null);
    const lo = min ?? Math.min(...known) * 0.99;
    const hi = max ?? Math.max(...known) * 1.01;
    const y = (v) => 2 + (h - 4) * (1 - (v - lo) / (hi - lo));
    if (line != null) svgAdd(svg, 'line', { x1: 0, x2: w, y1: y(line), y2: y(line), stroke: 'var(--grid-strong)', 'stroke-dasharray': '3 2' });
    if (bars) {
      const bw = w / values.length;
      values.forEach((v, i) => {
        if (v == null) return;
        const top = Math.min(h - 3, y(v));
        svgAdd(svg, 'rect', { x: i * bw + 2, y: top, width: Math.max(1, bw - 4), height: h - 2 - top, fill: i === values.length - 1 ? color : 'var(--grid-strong)' });
      });
      return;
    }
    const x = (i) => 4 + (w - 8) * (i / (values.length - 1));
    const pts = values.map((v, i) => [i, v]).filter(([, v]) => v != null);
    svgAdd(svg, 'path', { d: pts.map(([i, v], n) => `${n ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' '), fill: 'none', stroke: color, 'stroke-width': 1.6 });
    const [li, lv] = last(pts);
    svgAdd(svg, 'circle', { cx: x(li), cy: y(lv), r: 3, fill: color });
  }

  // ---------- Number tiles ----------
  const sparks = [];
  function kpi(id, { name, source, value, unit, detail, status, draw }) {
    const tile = $(id);
    tile.textContent = '';
    tile.hidden = false;
    tile.className = 'kpi' + (status === 'act' ? ' bad' : status === 'watch' ? ' warn' : '');
    const top = el('p', 'kpi-label', name);
    if (source) top.append(el('em', '', source));
    const big = el('p', 'kpi-value', value);
    if (unit) big.append(el('small', '', unit));
    const sub = el('p', 'kpi-detail');
    sub.append(...detail);
    tile.append(top, big, sub);
    if (draw) {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('class', 'spark');
      tile.append(svg);
      sparks.push(() => draw(svg));
    }
  }

  // One 7-day series added up across houses (null where nothing is logged).
  function farmSeries(key) {
    const flocks = cams.houses.map((h) => farm.flock(h)).filter((f) => f && f[key]);
    return flocks[0][key].map((_, i) => {
      const vals = flocks.map((f) => f[key][i]);
      return vals.every((v) => v == null) ? null : vals.reduce((t, v) => t + (v || 0), 0);
    });
  }

  function kpis() {
    sparks.length = 0;
    const t = farm.totals(cams.houses);
    // A fresh node each time: a DOM node can only sit in one tile.
    const missing = () => (t.notLogged.length ? [span('warn', `${t.notLogged.join(', ')} not logged`)] : []);

    const lost = (100 * (t.placed - t.alive)) / t.placed;
    const aliveSeries = cams.houses.map((h) => farm.aliveSeries(farm.flock(h))).reduce((a, b) => a.map((v, i) => v + b[i]));
    kpi('kpi-birds', {
      name: 'Birds alive',
      source: 'log',
      value: fmt(t.alive),
      detail: [`of ${fmt(t.placed)} placed · ${lost.toFixed(1)}% lost`],
      draw: (svg) => spark(svg, aliveSeries),
    });

    const deaths = metricsOf('deaths');
    const deathSt = worstOf(deaths.map(([, m]) => m.status));
    const deathOff = deaths.filter(([, m]) => isOff(m.status)).map(([h, m]) => span(tone(m.status), `${m.value} in ${h}`));
    kpi('kpi-deaths', {
      name: 'Deaths today',
      source: 'log',
      value: fmt(t.deaths),
      status: deathSt,
      detail: deathOff.length || t.notLogged.length ? joinNodes([...deathOff, ...missing()]) : ['Normal for these flocks'],
      draw: (svg) => spark(svg, farmSeries('deaths'), { bars: true, min: 0, color: deathSt === 'act' ? 'var(--barn)' : 'var(--ink)' }),
    });

    const heat = metricsOf('heat');
    const [hotHouse, hotM] = heat.reduce((a, b) => (last(farm.flock(b[0]).tMax) > last(farm.flock(a[0]).tMax) ? b : a));
    const hotFlock = farm.flock(hotHouse);
    const dailyMax = cams.houses.map((h) => farm.flock(h).tMax).reduce((a, b) => a.map((v, i) => Math.max(v, b[i])));
    kpi('kpi-heat', {
      name: 'Hottest today',
      source: 'sensor',
      value: String(last(hotFlock.tMax)),
      unit: '°C',
      status: worstOf(heat.map(([, m]) => m.status)),
      detail: [span(tone(hotM.status), hotHouse), ` · ${last(hotFlock.hot)} h over ${ov.hotLine} °C`],
      draw: (svg) => spark(svg, dailyMax, { min: 26, max: 36, color: 'var(--amber)', line: ov.hotLine }),
    });

    const feed = metricsOf('feed');
    const feedSt = worstOf(feed.map(([, m]) => m.status));
    const feedOff = feed.filter(([, m]) => isOff(m.status)).map(([h, m]) => span(tone(m.status), `${h} low`));
    kpi('kpi-feed', {
      name: 'Feed today',
      source: 'log',
      value: String(Math.round(t.feed * 10) / 10),
      unit: ' bags',
      status: feedSt,
      detail: feedOff.length || t.notLogged.length ? joinNodes([...feedOff, ...missing()]) : ['On the guide for their age'],
      draw: (svg) => spark(svg, farmSeries('feed'), { bars: true, min: 0, color: 'var(--field)' }),
    });

    const water = metricsOf('water');
    const waterOff = water.filter(([, m]) => isOff(m.status)).map(([h, m]) => span(tone(m.status), `${h} ${m.compare.replace(' vs usual', '')}`));
    kpi('kpi-water', {
      name: 'Water today',
      source: 'sensor',
      value: fmt(t.water),
      unit: ' L',
      status: worstOf(water.map(([, m]) => m.status)),
      detail: waterOff.length ? joinNodes(waterOff) : ['Same as usual'],
      draw: (svg) => spark(svg, farmSeries('water'), { bars: true, min: 0, color: 'var(--field)' }),
    });

    if (t.layers) {
      const eggs = metricsOf('eggs');
      kpi('kpi-eggs', {
        name: 'Eggs today',
        source: 'log',
        value: fmt(t.eggs),
        status: worstOf(eggs.map(([, m]) => m.status)),
        detail: [`${farm.eggText(t.eggs)} · ${eggs.map(([, m]) => m.compare.replace(/ \(guide.*\)/, '')).join(', ')}`],
        draw: (svg) => spark(svg, farmSeries('eggs'), { color: 'var(--field)' }),
      });
    } else {
      $('kpi-eggs').hidden = true;
    }

    const open = store.open();
    const counts = { act: 0, watch: 0, nodata: 0 };
    open.forEach((a) => counts[a.kind]++);
    const parts = [];
    if (counts.act) parts.push(span('bad', `${counts.act} act now`));
    if (counts.watch) parts.push(`${counts.watch} watch`);
    if (counts.nodata) parts.push(`${counts.nodata} no data`);
    kpi('kpi-alerts', {
      name: 'Open alerts',
      value: String(open.length),
      status: counts.act ? 'act' : open.length ? 'watch' : 'ok',
      detail: parts.length ? joinNodes(parts) : [span('good', 'None open')],
      draw: (svg) => spark(svg, [...ov.alertsByHour.slice(0, -1), open.length], { min: 0, max: Math.max(...ov.alertsByHour, open.length) + 1, color: 'var(--barn)' }),
    });
  }

  // ---------- Needs attention: open alerts, worst first ----------
  const phone = window.matchMedia('(width <= 700px)');
  const checking = new Set();
  const sortedOpen = () => [...store.open()].sort((x, y) => ORDER[x.kind] - ORDER[y.kind]);

  function evidence(a) {
    const cam = cams.find(a.camera);
    if (!cam || cam.offline) {
      const box = el('div', 'ev ev-dead');
      const inner = el('p');
      if (cam && cam.offline) {
        const gap = minutes(ov.updated) - minutes(cam.offline);
        inner.append(el('b', '', `${Math.floor(gap / 60)} h ${gap % 60} m`), 'since last picture');
      } else {
        inner.append('No picture');
      }
      box.append(inner);
      return box;
    }
    const bird = cams.birdsOf(a.camera).find((b) => b.id === a.bird);
    const btn = el('button', 'ev ' + a.kind);
    btn.type = 'button';
    btn.append(span('visually-hidden', `Show ${cam.house}: `));
    if (bird) {
      // Centre the snapshot on the flagged bird.
      btn.style.backgroundPosition = `${bird.x + bird.w / 2}% ${bird.y + bird.h / 2}%`;
      btn.append(span('ev-box'), span('ev-label', `#${String(bird.id).padStart(2, '0')} · ${bird.label}`));
    }
    btn.append(span('ev-cap', `${cam.name} · ${ov.updated}`));
    btn.addEventListener('click', () => {
      picker.set(a.camera);
      showCamera(a.camera, a.bird);
      $('stage').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return btn;
  }

  function problems() {
    const list = $('problems');
    list.textContent = '';
    const open = sortedOpen();
    if (!open.length) list.append(el('p', 'all-clear', 'Nothing needs you right now. Every house looks normal.'));

    open.forEach((a, index) => {
      const card = el('article', 'prob ' + TAG_CLASS[a.kind]);
      const body = el('div', 'prob-body');
      const house = store.houseOf(a);
      const meta = el('p', 'prob-meta');
      meta.append(tag(a.kind, a.kind === 'nodata' ? 'Camera offline' : null), span('where', `${a.where} · since ${a.started}`));
      const title = el('h3');
      const link = el('a', '', a.headline);
      link.href = `alert.html?id=${encodeURIComponent(a.id)}`;
      title.append(link);
      body.append(meta, title);

      if (a.steps && a.steps.length) {
        const steps = el('details', 'todo');
        steps.open = index === 0 || !phone.matches;
        steps.append(el('summary', '', `What to do · ${a.steps.length} ${a.steps.length === 1 ? 'step' : 'steps'}`));
        const ol = el('ol', 'steps');
        a.steps.forEach((s) => ol.append(el('li', '', s)));
        steps.append(ol);
        body.append(steps);
      }

      const acts = el('div', 'prob-acts');
      const mine = checking.has(a.id);
      const check = el('button', 'btn' + (a.kind === 'act' && !mine ? ' btn-primary' : ''), mine ? 'You’re checking' : 'I’m checking');
      check.type = 'button';
      check.setAttribute('aria-pressed', String(mine));
      check.addEventListener('click', () => {
        if (checking.has(a.id)) checking.delete(a.id);
        else checking.add(a.id);
        problems();
      });
      const fixed = el('button', 'btn', 'Fixed');
      fixed.type = 'button';
      fixed.addEventListener('click', () => markFixed(a));
      const open = el('a', 'text-link', `Open ${house}`);
      open.href = `house.html?h=${encodeURIComponent(letter(house))}`;
      acts.append(check, fixed, open);
      if (mine) acts.append(span('who', `You · ${cams.clock()}`));
      else if (a.kind === 'act') acts.append(span('who', 'Nobody checking yet'));
      body.append(acts);

      card.append(body, evidence(a));
      list.append(card);
    });

    const doneList = $('done');
    doneList.textContent = '';
    store.fixed().forEach((a) => {
      const info = store.fixedInfo(a);
      const li = el('li');
      const link = el('a', '', `${a.title}, ${a.where}`);
      link.href = `alert.html?id=${encodeURIComponent(a.id)}`;
      li.append(el('i'), 'Fixed today: ', link, ` (${info.by}, ${info.at})`);
      doneList.append(li);
    });
  }

  function markFixed(a) {
    store.fix(a.id);
    checking.delete(a.id);
    renderAll();
    toast(window.CoopShell.demo ? 'Marked as fixed. Sample data: this is only kept in this browser.' : 'Marked as fixed.');
  }

  // ---------- Camera ----------
  function caption(camId) {
    const cam = cams.find(camId);
    $('stage-caption').textContent = `${cam.house} · ${cam.name} · ${cams.clock()}`;
  }

  function showCamera(camId, focusBird = null) {
    const cam = cams.find(camId);
    $('stage').setAttribute('aria-label', `${cam.house} ${cam.name}: ${cams.summary(camId)}`);
    $('open-live').href = `live.html?cam=${encodeURIComponent(camId)}`;
    caption(camId);
    cams.drawBirds($('boxes'), camId, { focusBird });
  }

  const firstAlert = sortedOpen().find((a) => cams.find(a.camera) && !cams.find(a.camera).offline);
  const picker = cams.picker({
    houseEl: $('house-switch'),
    cameraEl: $('cam-switch'),
    current: cams.initialCamera(firstAlert && firstAlert.camera),
    onChange: (camId) => showCamera(camId),
  });

  // ---------- Houses at a glance ----------
  // "Not logged" on wide screens, a dash on phones (screen readers hear both ways).
  function missingCell(cls) {
    const td = el('td', cls);
    td.append(span('wide-only', 'Not logged'), span('narrow-only', '–'));
    td.title = 'Not logged yet';
    return td;
  }

  function cell(m) {
    if (!m) return el('td', 'n', '–');
    if (m.status === 'missing') return missingCell('n missing');
    return el('td', 'n ' + tone(m.status), m.value);
  }

  function feedCell(house, m) {
    const td = el('td', 'feed');
    const f = farm.flock(house);
    const bags = last(f.feed);
    if (bags == null) return missingCell('feed missing');
    const g = (bags * farm.BAG_KG * 1000) / last(farm.aliveSeries(f));
    const pct = Math.round((100 * g) / farm.guideFeed(f));
    td.append(span('pct ' + tone(m.status), `${bags}`));
    const bar = span('bar');
    bar.setAttribute('aria-hidden', 'true');
    const fill = el('i', tone(m.status));
    fill.style.width = Math.min(100, pct * 0.7) + '%'; // the guide (100%) sits at 70% of the bar
    bar.append(fill);
    td.append(bar, span('vs ' + tone(m.status), `${pct}%`));
    return td;
  }

  function glance() {
    const body = $('glance-body');
    body.textContent = '';
    cams.houses.forEach((house) => {
      const m = farm.metrics(house);
      const tr = el('tr');
      const name = el('th', 'house');
      name.scope = 'row';
      const link = el('a', '', letter(house));
      link.href = `house.html?h=${encodeURIComponent(letter(house))}`;
      link.setAttribute('aria-label', house);
      name.append(link);
      const st = el('td');
      st.append(tag(statusOf(house)));
      const kind = el('td', 'kind', `${farm.kindText(m.flock)}, ${farm.ageText(m.flock)}`);
      const camsHere = cams.camerasIn(house);
      const off = camsHere.filter((c) => c.offline);
      const camCell = el('td', off.length ? 'cam-off' : '', `${camsHere.length - off.length}/${camsHere.length}`);
      if (off.length) camCell.append(span('since', ` since ${off[0].offline}`));
      tr.append(name, st, kind, el('td', 'n', m.get('birds').value), cell(m.get('deaths')), cell(m.get('heat')), feedCell(house, m.get('feed')), cell(m.get('water')), camCell);
      body.append(tr);
    });

    const t = farm.totals(cams.houses);
    const foot = $('glance-foot');
    foot.textContent = '';
    const total = el('tr');
    const allCell = el('th', 'house', 'All');
    allCell.scope = 'row';
    const online = data.cameras.filter((c) => !c.offline).length;
    total.append(
      allCell,
      el('td'),
      el('td'),
      el('td', 'n', fmt(t.alive)),
      el('td', 'n', fmt(t.deaths)),
      el('td', 'n', `${Math.max(...cams.houses.map((h) => last(farm.flock(h).tMax)))}\u00a0°C`),
      el('td', 'feed', `${Math.round(t.feed * 10) / 10} bags`),
      el('td', 'n', `${fmt(t.water)}\u00a0L`),
      el('td', '', `${online}/${data.cameras.length}`),
    );
    foot.append(total);
  }

  // ---------- Big charts ----------
  const chartHeight = () => (phone.matches ? 220 : 260);

  function tempChart() {
    const svg = $('chart-temp');
    const h = chartHeight();
    const w = canvas(svg, h);
    const pad = { l: 34, r: 14, t: 10, b: 24 };
    const lo = 24;
    const hi = 36;
    const x = (i) => pad.l + (w - pad.l - pad.r) * (i / 23);
    const y = (v) => pad.t + (h - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));

    // Above the line is too hot: shade it so the eye goes there.
    svgAdd(svg, 'rect', { x: pad.l, y: pad.t, width: w - pad.l - pad.r, height: y(ov.hotLine) - pad.t, fill: 'var(--hot-bg)' });
    [26, 30, 34].forEach((t) => {
      const hot = t === ov.hotLine;
      svgAdd(svg, 'line', { x1: pad.l, x2: w - pad.r, y1: y(t), y2: y(t), stroke: hot ? 'var(--barn)' : 'var(--grid)', 'stroke-dasharray': hot ? '4 3' : 'none' });
      label(svg, 0, y(t) + 4, t + '°');
    });
    [0, 6, 12, 18, 23].forEach((i) => label(svg, x(i), h - 6, hh(i), i === 0 ? 'start' : i === 23 ? 'end' : 'middle'));

    const path = (vals) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
    svgAdd(svg, 'path', { d: path(ov.tempHottest), fill: 'none', stroke: 'var(--barn)', 'stroke-width': 1.6 });
    svgAdd(svg, 'path', { d: path(ov.tempAvg), fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2.4 });
    const n = ov.tempAvg.length - 1;
    svgAdd(svg, 'circle', { cx: x(n), cy: y(ov.tempHottest[n]), r: 3.5, fill: 'var(--barn)' });
    svgAdd(svg, 'circle', { cx: x(n), cy: y(ov.tempAvg[n]), r: 4.5, fill: 'var(--ink)' });
    svgAdd(svg, 'line', { x1: x(n), x2: x(n), y1: pad.t, y2: h - pad.b, stroke: 'var(--ink)', 'stroke-dasharray': '2 3' });
    svgAdd(svg, 'text', { x: x(n) + 7, y: y(ov.tempHottest[n]) + 4, class: 'axis strong hot' }, `${ov.hottest} ${ov.tempHottest[n].toFixed(1)}°`);
    svgAdd(svg, 'text', { x: x(n) + 7, y: y(ov.tempAvg[n]) + 16, class: 'axis strong' }, `average ${ov.tempAvg[n].toFixed(1)}°`);
  }

  function feedChart() {
    const svg = $('chart-feed');
    const h = chartHeight();
    const w = canvas(svg, h);
    const pad = { l: 32, r: 4, t: 8, b: 24 };
    const max = 45;
    const bw = (w - pad.l - pad.r) / 24;
    const y = (v) => pad.t + (h - pad.t - pad.b) * (1 - v / max);

    [0, 20, 40].forEach((t) => {
      svgAdd(svg, 'line', { x1: pad.l, x2: w - pad.r, y1: y(t), y2: y(t), stroke: 'var(--grid)' });
      label(svg, 0, y(t) + 4, t + '%');
    });
    ov.feedNormal.forEach((normal, i) => {
      const x0 = pad.l + i * bw;
      if (i < ov.feed.length) {
        const v = ov.feed[i];
        svgAdd(svg, 'rect', { x: x0 + 2, y: y(v), width: Math.max(1, bw - 4), height: y(0) - y(v), fill: i === ov.hour ? 'var(--ink)' : 'var(--field)' });
      }
      svgAdd(svg, 'line', { x1: x0 + 1, x2: x0 + bw - 1, y1: y(normal), y2: y(normal), stroke: 'var(--ink)', 'stroke-width': 1.5, 'stroke-dasharray': '3 2' });
    });
    [0, 6, 12, 18].forEach((i) => label(svg, pad.l + i * bw + bw / 2, h - 6, hh(i), i === 0 ? 'start' : 'middle'));
  }

  function bullet(list, parts) {
    const li = el('li');
    li.append(...parts);
    list.append(li);
  }

  function chartWords() {
    const n = ov.tempAvg.length - 1;
    const t = $('temp-read');
    t.textContent = '';
    const avgNow = ov.tempAvg[n];
    const firstHot = ov.tempHottest.findIndex((v) => v > ov.hotLine);
    bullet(t, [el('b', avgNow > ov.hotLine ? 'warn' : 'good', `Average ${avgNow.toFixed(1)} °C`), avgNow > ov.hotLine ? `, above ${ov.hotLine} °C and still rising.` : `, under ${ov.hotLine} °C.`]);
    if (firstHot >= 0) {
      bullet(t, [el('b', 'bad', `${ov.hottest} is ${ov.tempHottest[n].toFixed(1)} °C`), `, over ${ov.hotLine} °C since ${hh(firstHot)}. Open curtains or turn on fans there first.`]);
    }
    bullet(t, ['Afternoon heat (14:00–17:00) is when losses usually rise. Check again after lunch.']);
    $('hottest-name').textContent = `${ov.hottest} (hottest)`;
    $('hot-name').textContent = `Too hot: above ${ov.hotLine} °C`;

    const f = $('feed-read');
    f.textContent = '';
    const nowPct = Math.round((100 * ov.feed[ov.hour]) / ov.feedNormal[ov.hour]);
    bullet(f, [el('b', nowPct >= 90 ? 'good' : 'warn', `${nowPct}% of normal this hour.`), nowPct >= 90 ? ' That’s fine.' : ' A little low.']);
    const under = ov.feed
      .map((v, i) => [i, v / ov.feedNormal[i]])
      .slice(-3)
      .filter(([, r]) => r < 0.92)
      .map(([i]) => hh(i));
    if (under.length) {
      const which = under.length > 1 ? `${under.slice(0, -1).join(', ')} and ${last(under)} bars are` : `${under[0]} bar is`;
      bullet(f, [`The ${which} a little under the line. Heat often makes birds eat less, so watch this if it stays hot.`]);
    }
    metricsOf('feed')
      .filter(([, m]) => isOff(m.status))
      .forEach(([h, m]) => bullet(f, [el('b', tone(m.status), `${h}:`), ` ${m.says}`]));
    farm.totals(cams.houses).notLogged.forEach((h) => bullet(f, [`${h} hasn’t logged today’s feed yet.`]));
  }

  function drawSparks() {
    sparks.forEach((draw) => draw());
  }
  function drawCharts() {
    drawSparks();
    tempChart();
    feedChart();
  }

  // ---------- Start ----------
  function renderAll() {
    head();
    kpis();
    drawSparks();
    problems();
    glance();
  }

  renderAll();
  chartWords();
  showCamera(picker.get(), firstAlert && firstAlert.camera === picker.get() ? firstAlert.bird : null);

  window.CoopShell.ready.then(() => requestAnimationFrame(drawCharts));
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawCharts, 120);
  });
  setInterval(() => caption(picker.get()), 30000);
})();
