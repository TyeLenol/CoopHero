// Overview: key numbers, what needs attention, one camera, every house at a
// glance and two charts (temperature, feeding). Sample data in demo mode.
(function () {
  const { $, el, ok, toast } = window.CoopShell;
  const cams = window.CoopCams;
  const data = cams.data;
  const ov = data.overview;
  if (!ok) return;

  const fmt = (n) => n.toLocaleString('en-GB');
  const letter = (house) => house.replace('House ', '');
  const hh = (h) => String(h).padStart(2, '0') + ':00';
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);
  const minutes = (t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const span = (cls, text) => el('span', cls, text);

  // ---------- House status: act | watch | off | ok ----------
  const offlineIn = (house) => cams.camerasIn(house).filter((c) => c.offline);
  function statusOf(house) {
    const s = cams.houseStatus(house);
    if (s === 'alert') return 'act';
    if (s === 'watch') return 'watch';
    if (offlineIn(house).length) return 'off';
    return 'ok';
  }
  const ORDER = { act: 0, watch: 1, off: 2, ok: 3 };
  const TAG = { act: 'Act now', watch: 'Watch', off: 'Offline', ok: 'Normal' };
  function tag(status, text) {
    const t = span('tag t-' + status);
    const mark = el('i');
    mark.setAttribute('aria-hidden', 'true');
    t.append(mark, span('tag-text', text || TAG[status]));
    return t;
  }

  // Problems still open, worst first. Resolving one moves it to "Dealt with today".
  const open = cams.houses
    .filter((h) => statusOf(h) !== 'ok')
    .sort((a, b) => ORDER[statusOf(a)] - ORDER[statusOf(b)]);
  const checking = new Set();
  const done = [...ov.resolved];

  // ---------- Page head ----------
  function head() {
    const hour = new Date().getHours();
    const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    $('greeting').textContent = `Good ${part}.`;

    const info = data.houseInfo[cams.houses[0]];
    const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    $('kicker').textContent = `${date} · Flock day ${info.day} of ${info.days} · ${cams.houses.length} houses`;

    const online = data.cameras.filter((c) => !c.offline).length;
    $('updated').textContent = `Updated ${ov.updated} · ${online} of ${data.cameras.length} cameras online`;

    const summary = $('summary');
    summary.textContent = '';
    const act = open.filter((h) => statusOf(h) === 'act');
    const watch = open.filter((h) => statusOf(h) === 'watch');
    const off = open.filter((h) => statusOf(h) === 'off');
    if (!open.length) {
      summary.append(el('b', '', 'All houses look normal.'), ' Nothing needs you right now.');
      return;
    }
    const lead = act[0] || watch[0] || off[0];
    const leadText = act.includes(lead) ? `${lead} needs a look.` : watch.includes(lead) ? `Keep an eye on ${lead}.` : `A camera in ${lead} is offline.`;
    const rest = [];
    watch.filter((h) => h !== lead).forEach((h) => rest.push(`${h} has something to watch`));
    off.filter((h) => h !== lead).forEach((h) => rest.push(`one camera in ${h} is offline`));
    const restText = rest.length ? ` ${rest.join(' and ').replace(/^./, (c) => c.toUpperCase())}.` : ' Everything else is close to normal.';
    summary.append(el('b', '', leadText), restText);
  }

  // ---------- Small SVG helpers ----------
  const NS = 'http://www.w3.org/2000/svg';
  function svgAdd(parent, tag, attrs, text) {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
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
  const label = (svg, x, y, text, anchor = 'start') =>
    svgAdd(svg, 'text', { x, y, class: 'axis', 'text-anchor': anchor }, text);

  // ---------- Sparklines inside the KPI tiles ----------
  function spark(svg, values, { min, max, color = '#1d211c', bars = false, band = null } = {}) {
    const h = 30;
    const w = canvas(svg, h);
    const lo = min ?? Math.min(...values) * 0.97;
    const hi = max ?? Math.max(...values) * 1.03;
    const y = (v) => 2 + (h - 4) * (1 - (v - lo) / (hi - lo));
    if (band) svgAdd(svg, 'rect', { x: 0, y: y(band[1]), width: w, height: y(band[0]) - y(band[1]), fill: '#e5ede2' });
    if (bars) {
      const bw = w / values.length;
      values.forEach((v, i) => {
        const top = h - 2 - (h - 4) * (v / hi);
        svgAdd(svg, 'rect', { x: i * bw + 2, y: top, width: Math.max(1, bw - 4), height: h - 2 - top, fill: i === values.length - 1 ? color : '#cfc5b0' });
      });
      return;
    }
    const x = (i) => 4 + (w - 8) * (i / (values.length - 1));
    svgAdd(svg, 'path', { d: values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' '), fill: 'none', stroke: color, 'stroke-width': 1.6 });
    const last = values.length - 1;
    svgAdd(svg, 'circle', { cx: x(last), cy: y(values[last]), r: 3, fill: color });
  }

  // ---------- KPI tiles ----------
  const sparks = [];
  function kpi(id, { name, source, value, unit, detail, tone, draw }) {
    const tile = $(id);
    tile.textContent = '';
    tile.className = 'kpi' + (tone ? ' ' + tone : '');
    const top = el('p', 'kpi-label', name);
    if (source) top.append(el('em', '', source));
    const big = el('p', 'kpi-value', value);
    if (unit) big.append(el('small', '', unit));
    const sub = el('p', 'kpi-detail');
    sub.append(...detail);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'spark');
    tile.append(top, big, sub, svg);
    sparks.push(() => draw(svg));
  }

  function kpis() {
    sparks.length = 0;
    const alivePct = (ov.alive / ov.placed) * 100;
    kpi('kpi-birds', {
      name: 'Birds alive',
      source: 'camera',
      value: fmt(ov.alive),
      detail: [`of ${fmt(ov.placed)} placed · `, span('good', alivePct.toFixed(1) + '%')],
      draw: (svg) => spark(svg, ov.aliveTrend),
    });

    const week = sum(ov.deaths7);
    const weekPct = (week / ov.placed) * 100;
    kpi('kpi-deaths', {
      name: 'Deaths today',
      source: 'camera',
      value: String(ov.deathsToday),
      detail: [`7 days: ${week} · `, span(weekPct < ov.deathLimit ? 'good' : 'bad', weekPct.toFixed(1) + '%'), ` (limit ${ov.deathLimit}%)`],
      draw: (svg) => spark(svg, ov.deaths7, { bars: true, min: 0, max: Math.max(...ov.deaths7) + 1 }),
    });

    const now = ov.temp[ov.temp.length - 1];
    const [tLo, tHi] = ov.target;
    const over = now - tHi;
    const under = tLo - now;
    kpi('kpi-temp', {
      name: 'Avg temperature',
      source: 'sensor',
      value: now.toFixed(1),
      unit: '°C',
      tone: over > 0 || under > 0 ? 'warn' : '',
      detail:
        over > 0
          ? [span('warn', `${over.toFixed(1)}° above`), ` target ${tLo}–${tHi}`]
          : under > 0
            ? [span('warn', `${under.toFixed(1)}° below`), ` target ${tLo}–${tHi}`]
            : [`target ${tLo}–${tHi} · `, span('good', 'OK')],
      draw: (svg) => spark(svg, ov.temp, { min: tLo - 1, max: Math.max(...ov.temp) + 1, color: '#8a5a00', band: ov.target }),
    });

    kpi('kpi-feed', {
      name: 'Feeding rate',
      source: 'camera',
      value: String(ov.feedPct),
      unit: '%',
      tone: ov.feedPct < 85 ? 'warn' : '',
      detail: [`of normal for ${hh(ov.hour)} · `, ov.feedPct < 85 ? span('warn', 'Low') : span('good', 'OK')],
      draw: (svg) => spark(svg, ov.feed.map((v, i) => (v / ov.feedNormal[i]) * 100), { min: 60, max: 110, color: '#2d5a3d' }),
    });

    const water = sum(ov.water);
    const lowWater = water < ov.waterExpected * 0.9;
    kpi('kpi-water', {
      name: 'Water today',
      source: 'sensor',
      value: String(water),
      unit: 'L',
      tone: lowWater ? 'warn' : '',
      detail: [`expected ${ov.waterExpected} by now · `, lowWater ? span('warn', 'Low') : span('good', 'OK')],
      draw: (svg) => spark(svg, ov.water, { bars: true, min: 0, max: Math.max(...ov.water) * 1.15, color: '#2d5a3d' }),
    });

    const counts = { act: 0, watch: 0, off: 0 };
    open.forEach((h) => counts[statusOf(h)]++);
    const parts = [];
    if (counts.act) parts.push(span('bad', `${counts.act} act now`));
    if (counts.watch) parts.push(`${counts.watch} watch`);
    if (counts.off) parts.push(`${counts.off} offline`);
    const detail = parts.length ? parts.flatMap((p, i) => (i ? [' · ', p] : [p])) : [span('good', 'None open')];
    kpi('kpi-alerts', {
      name: 'Open alerts',
      value: String(open.length),
      tone: counts.act ? 'bad' : open.length ? 'warn' : '',
      detail,
      draw: (svg) => spark(svg, [...ov.alertsByHour.slice(0, -1), open.length], { min: 0, max: Math.max(...ov.alertsByHour, open.length) + 1, color: '#b23a1c' }),
    });
  }

  // ---------- Needs attention ----------
  const phone = window.matchMedia('(width <= 700px)');

  function evidence(house, status) {
    const i = data.houseInfo[house];
    if (status === 'off') {
      const cam = offlineIn(house)[0];
      const gap = minutes(ov.updated) - minutes(cam.offline);
      const box = el('div', 'ev ev-dead');
      const inner = el('p');
      inner.append(el('b', '', `${Math.floor(gap / 60)} h ${gap % 60} m`), 'since last picture');
      box.append(inner);
      return box;
    }
    const bird = cams.birdsOf(i.camera).find((b) => b.id === i.bird);
    const btn = el('button', 'ev ' + status);
    btn.type = 'button';
    const cam = cams.find(i.camera);
    btn.setAttribute('aria-label', `Show ${house} ${cam.name} with the bird marked`);
    if (bird) {
      // Centre the snapshot on the flagged bird.
      btn.style.backgroundPosition = `${bird.x + bird.w / 2}% ${bird.y + bird.h / 2}%`;
      const mark = el('span', 'ev-box');
      btn.append(mark, el('span', 'ev-label', `#${String(bird.id).padStart(2, '0')} · ${bird.label}`));
    }
    btn.append(el('span', 'ev-cap', `${cam.name} · ${ov.updated}`));
    btn.addEventListener('click', () => {
      picker.set(i.camera);
      showCamera(i.camera, i.bird);
      $('stage').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return btn;
  }

  function problems() {
    const list = $('problems');
    list.textContent = '';
    if (!open.length) {
      list.append(el('p', 'all-clear', 'Nothing needs you right now. Every house looks normal.'));
    }
    open.forEach((house, index) => {
      const status = statusOf(house);
      const i = data.houseInfo[house];
      const card = el('article', 'prob ' + status);
      const body = el('div', 'prob-body');

      const meta = el('p', 'prob-meta');
      meta.append(tag(status, status === 'off' ? 'Camera offline' : null), span('where', `${house} · ${i.spot} · since ${i.since}`));
      const title = el('h3', '', status === 'off' ? i.note : i.headline);

      body.append(meta, title);
      if (i.steps && i.steps.length) {
        const steps = el('details', 'todo');
        steps.open = index === 0 || !phone.matches;
        steps.append(el('summary', '', `What to do · ${i.steps.length} steps`));
        const ol = el('ol', 'steps');
        i.steps.forEach((s) => ol.append(el('li', '', s)));
        steps.append(ol);
        body.append(steps);
      }

      const acts = el('div', 'prob-acts');
      const mine = checking.has(house);
      const check = el('button', 'btn' + (status === 'act' && !mine ? ' btn-primary' : ''), mine ? 'You’re checking' : 'I’m checking');
      check.type = 'button';
      check.setAttribute('aria-pressed', String(mine));
      check.addEventListener('click', () => {
        if (checking.has(house)) checking.delete(house);
        else checking.add(house);
        problems();
      });
      const resolved = el('button', 'btn', 'Resolved');
      resolved.type = 'button';
      resolved.addEventListener('click', () => resolve(house));
      const link = el('a', 'text-link', `Open ${house}`);
      link.href = `house.html?h=${encodeURIComponent(letter(house))}`;
      acts.append(check, resolved, link);
      if (mine) acts.append(span('who', `You · ${cams.clock()}`));
      else if (status === 'act') acts.append(span('who', 'Nobody checking yet'));
      body.append(acts);

      card.append(body, evidence(house, status));
      list.append(card);
    });

    const doneList = $('done');
    doneList.textContent = '';
    done.forEach((d) => {
      const li = el('li');
      li.append(el('i'), document.createTextNode(`Dealt with today: ${d.text} (${d.time})`));
      doneList.append(li);
    });
  }

  function resolve(house) {
    const at = open.indexOf(house);
    if (at < 0) return;
    open.splice(at, 1);
    checking.delete(house);
    done.unshift({ text: `${house}, ${data.houseInfo[house].spot}`, time: cams.clock() });
    head();
    kpis();
    drawSparks();
    problems();
    glance();
    toast(window.CoopShell.demo ? 'Marked as resolved. This is sample data, so nothing was saved.' : 'Marked as resolved.');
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

  const firstCam = open.map((h) => data.houseInfo[h].camera).find(Boolean);
  const picker = cams.picker({
    houseEl: $('house-switch'),
    cameraEl: $('cam-switch'),
    current: cams.initialCamera(firstCam),
    onChange: (camId) => showCamera(camId),
  });

  // ---------- Houses at a glance ----------
  const feedTone = (pct) => (pct < 85 ? 'bad' : pct < 90 ? 'warn' : '');
  function feedCell(pct) {
    const td = el('td', 'feed');
    const bar = span('bar');
    bar.setAttribute('aria-hidden', 'true');
    const fill = el('i', feedTone(pct));
    fill.style.width = Math.min(100, pct * 0.7) + '%'; // normal (100%) sits at 70% of the bar
    bar.append(fill);
    td.append(span('pct ' + feedTone(pct), pct + '%'), bar);
    return td;
  }

  function glance() {
    const body = $('glance-body');
    body.textContent = '';
    const hottest = Math.max(...cams.houses.map((h) => ov.houses[h].temp));
    cams.houses.forEach((house) => {
      const row = ov.houses[house];
      const i = data.houseInfo[house];
      const status = open.includes(house) ? statusOf(house) : 'ok';
      const tr = el('tr');
      const name = el('th', 'house');
      name.scope = 'row';
      const link = el('a', '', letter(house));
      link.href = `house.html?h=${encodeURIComponent(letter(house))}`;
      link.setAttribute('aria-label', house);
      name.append(link);
      const st = el('td');
      st.append(tag(status));
      const temp = el('td', 'n' + (row.temp > ov.target[1] + 2 ? ' hot' : ''), row.temp.toFixed(1) + '°');
      if (row.temp === hottest && row.temp > ov.target[1] + 2) temp.append(span('hot-word', ' hot'));
      const camsHere = cams.camerasIn(house);
      const off = offlineIn(house);
      const camCell = el('td', off.length ? 'cam-off' : '', `${camsHere.length - off.length}/${camsHere.length}`);
      if (off.length) camCell.append(span('since', ` since ${off[0].offline}`));
      tr.append(name, st, el('td', 'n', fmt(i.birds)), el('td', 'n', String(row.deaths)), temp, feedCell(row.feed), el('td', 'n', row.water + ' L'), camCell);
      body.append(tr);
    });

    const foot = $('glance-foot');
    foot.textContent = '';
    const total = el('tr');
    const allCell = el('th', 'house', 'All');
    allCell.scope = 'row';
    const online = data.cameras.filter((c) => !c.offline).length;
    total.append(
      allCell,
      el('td'),
      el('td', 'n', fmt(ov.alive)),
      el('td', 'n', String(ov.deathsToday)),
      el('td', 'n', ov.temp[ov.temp.length - 1].toFixed(1) + '°'),
      el('td', 'feed', ov.feedPct + '%'),
      el('td', 'n', sum(ov.water) + ' L'),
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
    const lo = 20;
    const hi = 31;
    const x = (i) => pad.l + (w - pad.l - pad.r) * (i / 23);
    const y = (v) => pad.t + (h - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));
    const [tLo, tHi] = ov.target;

    svgAdd(svg, 'rect', { x: pad.l, y: y(tHi), width: w - pad.l - pad.r, height: y(tLo) - y(tHi), fill: '#e5ede2' });
    [22, 26, 30].forEach((t) => {
      svgAdd(svg, 'line', { x1: pad.l, x2: w - pad.r, y1: y(t), y2: y(t), stroke: '#e2dccd' });
      label(svg, 0, y(t) + 4, t + '°');
    });
    [0, 6, 12, 18, 23].forEach((i) => label(svg, x(i), h - 6, hh(i), i === 0 ? 'start' : i === 23 ? 'end' : 'middle'));

    const path = (vals) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
    svgAdd(svg, 'path', { d: path(ov.tempHottest), fill: 'none', stroke: '#b23a1c', 'stroke-width': 1.5 });
    svgAdd(svg, 'path', { d: path(ov.temp), fill: 'none', stroke: '#1d211c', 'stroke-width': 2.4 });
    const last = ov.temp.length - 1;
    svgAdd(svg, 'circle', { cx: x(last), cy: y(ov.tempHottest[last]), r: 3.5, fill: '#b23a1c' });
    svgAdd(svg, 'circle', { cx: x(last), cy: y(ov.temp[last]), r: 4.5, fill: '#1d211c' });
    svgAdd(svg, 'line', { x1: x(last), x2: x(last), y1: pad.t, y2: h - pad.b, stroke: '#1d211c', 'stroke-dasharray': '2 3' });
    svgAdd(svg, 'text', { x: x(last) + 7, y: y(ov.temp[last]) + 16, class: 'axis strong' }, `now ${ov.temp[last].toFixed(1)}°`);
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
      svgAdd(svg, 'line', { x1: pad.l, x2: w - pad.r, y1: y(t), y2: y(t), stroke: '#e2dccd' });
      label(svg, 0, y(t) + 4, t + '%');
    });
    ov.feedNormal.forEach((normal, i) => {
      const x0 = pad.l + i * bw;
      if (i < ov.feed.length) {
        const v = ov.feed[i];
        svgAdd(svg, 'rect', { x: x0 + 2, y: y(v), width: Math.max(1, bw - 4), height: y(0) - y(v), fill: i === ov.hour ? '#1d211c' : '#2d5a3d' });
      }
      svgAdd(svg, 'line', { x1: x0 + 1, x2: x0 + bw - 1, y1: y(normal), y2: y(normal), stroke: '#1d211c', 'stroke-width': 1.5, 'stroke-dasharray': '3 2' });
    });
    [0, 6, 12, 18].forEach((i) => label(svg, pad.l + i * bw + bw / 2, h - 6, hh(i), i === 0 ? 'start' : 'middle'));
  }

  function bullet(list, parts) {
    const li = el('li');
    li.append(...parts);
    list.append(li);
  }

  function chartWords() {
    const now = ov.temp[ov.temp.length - 1];
    const [, tHi] = ov.target;
    const t = $('temp-read');
    t.textContent = '';
    const coolest = Math.min(...ov.temp);
    const turn = ov.temp.indexOf(coolest);
    if (now > tHi) bullet(t, [el('b', 'warn', `Now ${now.toFixed(1)} °C`), `, ${(now - tHi).toFixed(1)}° above target, and rising since ${hh(turn)}.`]);
    else bullet(t, [el('b', 'good', `Now ${now.toFixed(1)} °C`), ', inside the target band.']);
    const hot = ov.tempHottest[ov.tempHottest.length - 1];
    bullet(t, [el('b', 'bad', `${ov.hottest} is ${hot.toFixed(1)} °C`), ', the hottest. Open curtains or turn on fans there first.']);
    bullet(t, ['Afternoon heat (14:00–17:00) is when losses usually rise. Check again after lunch.']);
    $('hottest-name').textContent = `${ov.hottest} (hottest)`;
    $('target-name').textContent = `Target ${ov.target[0]}–${ov.target[1]} °C for day ${data.houseInfo[cams.houses[0]].day}`;

    const f = $('feed-read');
    f.textContent = '';
    bullet(f, [el('b', ov.feedPct >= 90 ? 'good' : 'warn', `Feeding is ${ov.feedPct}% of normal`), ov.feedPct >= 90 ? ' this morning. That’s fine.' : ' this morning. Check feeders and heat.']);
    // Only the last few hours matter for "right now".
    const under = ov.feed
      .map((v, i) => [i, v / ov.feedNormal[i]])
      .slice(-3)
      .filter(([, r]) => r < 0.92)
      .map(([i]) => hh(i));
    if (under.length) {
      const which = under.length > 1 ? `${under.slice(0, -1).join(', ')} and ${under.at(-1)} bars are` : `${under[0]} bar is`;
      bullet(f, [`The ${which} a little under the line. Heat often makes birds eat less, so watch this if it stays hot.`]);
    }
    const lowest = cams.houses.reduce((a, b) => (ov.houses[a].feed <= ov.houses[b].feed ? a : b));
    bullet(f, [`${lowest} is lowest at ${ov.houses[lowest].feed}%. Its birds are the ones to check.`]);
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
  head();
  kpis();
  problems();
  glance();
  chartWords();
  const top = open.length ? data.houseInfo[open[0]] : null;
  showCamera(picker.get(), top && top.camera === picker.get() ? top.bird : null);

  window.CoopShell.ready.then(() => requestAnimationFrame(drawCharts));
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawCharts, 120);
  });
  setInterval(() => caption(picker.get()), 30000);
})();
