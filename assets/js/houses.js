// Houses pages: one card per house, worst first, with a Log button
// (houses.html); one house's problem, camera, today's numbers, last 7 days
// and logs (house.html?h=A); and every log for its flock
// (house.html?h=A&view=logs). The log window asks only for what the cameras
// cannot see. Numbers and what is normal come from farm.js.
(function () {
  const { $, el, ok, toast } = window.CoopShell;
  const cams = window.CoopCams;
  const farm = window.CoopFarm;
  if (!ok) return;

  const data = cams.data;
  const info = (house) => data.houseInfo[house] || {};

  // Status shapes: octagon, triangle, crossed-out camera, tick. Never colour alone.
  const ICON = {
    act: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 1.5h7l5 5v7l-5 5h-7l-5-5v-7z" fill="currentColor"/><path class="mark" d="M10 5.5v5.5M10 13.6v.9" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
    watch: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 19 18H1z" fill="currentColor"/><path class="mark" d="M10 8v4.5M10 15v.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    nodata: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="1.5" y="5" width="12" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="2.5 2"/><path d="m13.5 9 5-3v8l-5-3M2 2l16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    ok: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m6.3 10.2 2.6 2.6 4.9-5.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const VIDEO = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="1.5" y="5" width="12" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m13.5 9 5-3v8l-5-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const WORD = { act: 'Act now', watch: 'Watch', nodata: 'No data', ok: 'Healthy' };
  const ORDER = { act: 0, nodata: 1, watch: 2, ok: 3 };
  const STEP = {
    water: 'Check the drinkers and the water tank. Flush any blocked lines.',
    heat: 'Open the curtains and check the fans. Give cool, clean water.',
    deaths: 'Remove the dead birds and look at the others for signs of sickness. Call the vet if more die tomorrow.',
    feed: 'Check the feeders are full and the feed isn’t wet or mouldy.',
    eggs: 'Check feed, water and the hours of light.',
    activity: 'Walk through the house and look at the birds.',
  };

  const letter = (house) => house.replace(/^House\s+/, '');
  const live = (camId) => cams.camerasIn(cams.find(camId).house).filter((c) => !c.offline);

  // A house's status is the worst of its New alerts (act now, a dead camera,
  // something to watch) and its numbers for today (farm.js).
  function statusOf(house) {
    const kinds = window.CoopAlerts.openIn(house).map((a) => a.kind);
    const fromAlerts = ['act', 'nodata', 'watch'].find((k) => kinds.includes(k)) || 'ok';
    const fromNumbers = farm.worst(house);
    return ORDER[fromNumbers] < ORDER[fromAlerts] ? fromNumbers : fromAlerts;
  }
  const hasAlerts = (house) => window.CoopAlerts.openIn(house).length > 0;
  const offNumbers = (house) => (farm.metrics(house)?.list || []).filter((m) => m.status === 'act' || m.status === 'watch');
  const ALL_GOOD = 'Birds are eating, drinking and moving normally.';

  // One sentence for the problem: the alert's words, else the worst number.
  function headline(house, s) {
    if (s === 'ok') return 'All good.';
    if (hasAlerts(house) && info(house).headline) return info(house).headline;
    const off = offNumbers(house).sort((a, b) => (a.status === 'act' ? -1 : 1) - (b.status === 'act' ? -1 : 1));
    return off[0]?.says || 'Something needs a look.';
  }

  function icon(markup, className) {
    const span = el('span', className);
    span.innerHTML = markup; // constant SVG strings defined above
    return span;
  }

  function statusTag(s, word) {
    const tag = el('span', 'h-status');
    tag.append(icon(ICON[s], 'h-icon'), document.createTextNode(word || WORD[s]));
    return tag;
  }

  // The painted signboard: status colour, house letter, name and status.
  function board(house, s, headingTag, word) {
    const b = el('div', 'h-board');
    const l = el('span', 'h-letter', letter(house));
    l.setAttribute('aria-hidden', 'true');
    const name = el('div', 'h-name');
    name.append(el(headingTag, '', house), statusTag(s, word));
    b.append(l, name);
    return b;
  }

  function offlinePanel(cam, className) {
    const p = el('div', className + ' h-off');
    const inner = el('span');
    inner.append(icon(ICON.nodata, 'h-off-icon'), el('span', '', `${cam.name}: no picture since ${cam.offline}`));
    p.append(inner);
    return p;
  }

  function picture(cam, { big = false, focusBird = null } = {}) {
    if (cam.offline) return offlinePanel(cam, big ? 'stage' : 'stage mini');
    const stage = el('div', big ? 'stage' : 'stage mini');
    const floor = el('div', 'stage-floor');
    floor.setAttribute('aria-hidden', 'true');
    const boxes = el('div');
    cams.drawBirds(boxes, cam.id, { labels: big, focusBird });
    stage.append(floor, boxes);
    if (big) {
      stage.setAttribute('role', 'img');
      stage.setAttribute('aria-label', `${cam.house} ${cam.name}: ${cams.summary(cam.id)}`);
      stage.append(el('span', 'stage-caption', `${cam.house}, ${cam.name}, ${cams.clock()}`));
    } else {
      stage.setAttribute('aria-hidden', 'true');
    }
    return stage;
  }

  const sorted = () => [...cams.houses].sort((a, b) => ORDER[statusOf(a)] - ORDER[statusOf(b)]);
  const houseHref = (house, extra = '') => `house.html?h=${encodeURIComponent(letter(house))}${extra}`;
  const kg = (bags) => Math.round(bags * farm.BAG_KG * 10) / 10;
  const bagsText = (bags) => `${Math.round(bags * 10) / 10}\u00a0${bags === 1 ? 'bag' : 'bags'}`;
  const flockText = (m) => `${farm.kindText(m.flock)}, ${m.flock.breed} · ${farm.ageText(m.flock)} · ${farm.fmt(m.alive)} birds`;
  const loggedText = (f) => (f.logged ? `Logged by ${f.logged.by}, ${f.logged.at}` : 'Not logged today');
  const PROBLEMS = ['Drinkers', 'Feeders', 'Too hot', 'Sick birds', 'Power cut', 'Other'];

  // Buttons and links in the app's style.
  function button(text, cls, onClick) {
    const b = el('button', 'btn ' + cls, text);
    b.type = 'button';
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }

  // ---------- The log window (houses.html and house.html) ----------
  // Only what the cameras cannot see: deaths, feed, water, eggs, problems.
  function stepper(label, value, step, id, unit) {
    const wrap = el('div', 'hv-field');
    const lab = el('label', 'hv-field-label', label);
    lab.htmlFor = id;
    const row = el('div', 'h-stepper');
    const input = el('input');
    Object.assign(input, { type: 'number', id, min: 0, step, value, inputMode: step < 1 ? 'decimal' : 'numeric' });
    const minus = el('button', '', '−');
    const plus = el('button', '', '+');
    minus.type = plus.type = 'button';
    minus.setAttribute('aria-label', `${unit} less`);
    plus.setAttribute('aria-label', `${unit} more`);
    const nudge = (d) => {
      input.value = String(Math.max(0, Math.round(((Number(input.value) || 0) + d) * 10) / 10));
      input.dispatchEvent(new Event('input'));
    };
    minus.addEventListener('click', () => nudge(-step));
    plus.addEventListener('click', () => nudge(step));
    row.append(minus, input, plus);
    wrap.append(lab, row);
    return { wrap, row, input };
  }

  let dialog;
  function openLog(house, onSaved) {
    const m = farm.metrics(house);
    if (!m) return;
    const f = m.flock;
    const last = f.deaths.length - 1;
    if (!dialog) {
      dialog = el('dialog', 'hv-dialog');
      dialog.setAttribute('aria-labelledby', 'log-title');
      document.body.append(dialog);
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close(); // a click on the backdrop
      });
    }
    dialog.textContent = '';
    const form = el('form', 'hv-log');
    form.method = 'dialog';
    form.noValidate = true;

    const head = el('div', 'hv-log-head');
    const titles = el('div');
    const h = el('h2', '', `Log today, ${house}`);
    h.id = 'log-title';
    titles.append(h, el('p', 'hv-muted', f.logged ? `${loggedText(f)}. Change anything and save again.` : 'Only what the cameras cannot see.'));
    const close = button('', 'hv-close', () => dialog.close());
    close.setAttribute('aria-label', 'Close');
    close.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1 1 13" stroke="currentColor" stroke-width="2"/></svg>';
    head.append(titles, close);

    const deaths = stepper('Dead birds', f.deaths[last] ?? 0, 1, 'log-deaths', 'One bird');

    // Feed: bags or kilograms, each kept in step with the other.
    const feed = stepper('Feed used', f.feed[last] ?? 0, 0.5, 'log-feed', 'Half a bag');
    feed.wrap.classList.add('hv-feed');
    const kgWrap = el('label', 'hv-kg');
    const kgIn = el('input');
    Object.assign(kgIn, { type: 'number', min: 0, step: 1, inputMode: 'decimal', value: kg(Number(feed.input.value) || 0) });
    kgIn.setAttribute('aria-label', 'Feed used in kilograms');
    kgWrap.append(kgIn, el('b', '', 'kg'));
    const pair = el('div', 'hv-pair');
    pair.append(feed.row, el('span', 'hv-or', 'or'), kgWrap);
    feed.wrap.append(pair, el('p', 'hv-hint', `1 bag = ${farm.BAG_KG} kg`));
    feed.input.addEventListener('input', () => {
      kgIn.value = String(kg(Number(feed.input.value) || 0));
    });
    kgIn.addEventListener('input', () => {
      feed.input.value = String(Math.round(((Number(kgIn.value) || 0) / farm.BAG_KG) * 100) / 100);
    });

    const water = stepper('Water used, litres', f.water[last] ?? 0, 20, 'log-water', '20 litres');
    form.append(head, deaths.wrap, feed.wrap, water.wrap);

    let crates;
    let loose;
    if (f.eggs) {
      const e = f.eggs[last] ?? 0;
      crates = stepper(`Eggs: full crates of ${farm.CRATE}`, Math.floor(e / farm.CRATE), 1, 'log-crates', 'One crate');
      loose = stepper('Eggs: loose', e % farm.CRATE, 1, 'log-loose', 'One egg');
      form.append(crates.wrap, loose.wrap);
    }

    const chosen = new Set(f.logged?.problems || []);
    const probs = el('fieldset', 'hv-probs');
    const legend = el('legend');
    legend.append('Anything wrong? ', el('span', 'hv-muted', 'Optional'));
    const chips = el('div', 'hv-chips');
    PROBLEMS.forEach((p) => {
      const chip = button(p, 'hv-chip', () => {
        if (chosen.has(p)) chosen.delete(p);
        else chosen.add(p);
        chip.setAttribute('aria-pressed', String(chosen.has(p)));
      });
      chip.setAttribute('aria-pressed', String(chosen.has(p)));
      chips.append(chip);
    });
    probs.append(legend, chips);

    const noteLab = el('label', 'hv-field');
    const noteIn = el('input');
    Object.assign(noteIn, { type: 'text', maxLength: 140, value: f.logged?.note || '', placeholder: 'e.g. drinker line 2 was dry' });
    const noteName = el('span', 'hv-field-label');
    noteName.append('Note ', el('span', 'hv-muted', 'Optional'));
    noteLab.append(noteName, noteIn);
    form.append(probs, noteLab);

    // Who is logging, when Settings lists the attendants.
    const people = String(farm.SET.log.people || '').split(',').map((p) => p.trim()).filter(Boolean);
    let who;
    if (people.length) {
      const whoLab = el('label', 'hv-field');
      who = el('select');
      people.forEach((p) => who.append(new Option(p, p)));
      if (f.logged && people.includes(f.logged.by)) who.value = f.logged.by;
      whoLab.append(el('span', 'hv-field-label', 'Logged by'), who);
      form.append(whoLab);
    }

    const acts = el('div', 'hv-log-acts');
    const save = el('button', 'btn btn-primary', 'Save log');
    save.type = 'submit';
    acts.append(save, button('Cancel', '', () => dialog.close()));
    form.append(acts);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = (i) => Math.max(0, Number(i.value) || 0);
      farm.save(house, {
        deaths: Math.round(n(deaths.input)),
        feed: Math.round(n(feed.input) * 100) / 100,
        water: Math.round(n(water.input)),
        eggs: f.eggs ? Math.round(n(crates.input)) * farm.CRATE + Math.round(n(loose.input)) : undefined,
        problems: PROBLEMS.filter((p) => chosen.has(p)),
        note: noteIn.value.trim(),
        by: who ? who.value : undefined,
      });
      dialog.close();
      toast(`${house}: today’s log saved.`);
      onSaved();
    });

    dialog.append(form);
    dialog.showModal();
    deaths.input.focus();
  }

  // ---------- houses.html: one card per house, worst first ----------
  function renderList(root) {
    root.textContent = '';
    const houses = cams.houses;
    const t = farm.totals(houses);
    const needs = houses.filter((h) => statusOf(h) === 'act').length;
    $('house-count').hidden = true;
    $('updated').textContent = `Updated ${cams.clock()} · worst first`;
    const line = $('farm-line');
    line.textContent = '';
    line.append(`${houses.length} houses · `);
    line.append(needs ? el('strong', 'hv-act', `${needs} need${needs === 1 ? 's' : ''} action`) : 'nothing needs action');
    line.append(` · ${t.notLogged.length ? `${t.notLogged.length} not logged today` : 'all logged today'}`);

    const list = el('ul', 'hv-cards');
    sorted().forEach((house) => {
      const s = statusOf(house);
      const m = farm.metrics(house);
      const li = el('li', 'hv-card ' + s);
      const body = el('div', 'hv-card-body');
      const a = el('a', 'hv-card-name', house);
      a.href = houseHref(house);
      body.append(statusTag(s), a, el('p', 'hv-card-says', headline(house, s)));
      if (m) body.append(el('p', 'hv-meta', flockText(m)));
      const side = el('div', 'hv-card-log');
      if (m) {
        const f = m.flock;
        const mark = el('p', f.logged ? 'hv-meta' : 'hv-meta hv-missing', loggedText(f));
        const rerender = () => renderList(root);
        side.append(mark, button(f.logged ? 'Edit log' : 'Log today', f.logged ? '' : 'btn-primary', () => openLog(house, rerender)));
      }
      li.append(body, side);
      list.append(li);
    });
    root.append(list);
  }

  // ---------- house.html: one house ----------
  const TONE = { act: ['bad', 'Bad'], watch: ['warn', 'Warning'], ok: ['good', 'Good'], missing: ['missing', 'Not logged'] };
  const SRC_WORD = { log: 'Log', sensor: 'Sensor', camera: 'Camera' };

  // One short line on why, in words (no minus signs).
  function why(key, m) {
    const f = m.flock;
    const last = f.deaths.length - 1;
    if (key === 'deaths') {
      const d = f.deaths[last];
      const y = f.deaths[last - 1];
      if (d == null) return 'Log today to see this';
      if (y == null || d === y) return 'same as yesterday';
      return d > y ? `${d - y} more than yesterday` : `${y - d} fewer than yesterday`;
    }
    if (key === 'water' && f.water[last] == null) return 'Log today to see this';
    if (key === 'heat' && f.tMax[last] == null) return 'No sensor in this house yet';
    if (key === 'water') {
      const prev = f.water.slice(Math.max(0, last - 3), last).filter((v) => v != null);
      const avg = prev.reduce((s, v) => s + v, 0) / (prev.length || 1);
      const off = Math.round((100 * (f.water[last] - avg)) / avg);
      if (Math.abs(off) < 5) return 'about the same as usual';
      return `${Math.abs(off)}% ${off < 0 ? 'less' : 'more'} than the last 3 days`;
    }
    if (key === 'feed') {
      const bags = f.feed[last];
      if (bags == null) return 'Log today to see this';
      const g = (bags * farm.BAG_KG * 1000) / m.alive;
      const guide = farm.guideFeed(f);
      const off = Math.round((100 * (g - guide)) / guide);
      const vs = Math.abs(off) < 5 ? 'on the guide' : `${Math.abs(off)}% ${off < 0 ? 'below' : 'above'} the guide`;
      return `${farm.fmt(kg(bags))} kg · ${vs}`;
    }
    if (key === 'heat') {
      const hot = f.hot[last];
      return hot ? `${hot} ${hot === 1 ? 'hour' : 'hours'} over 30 °C` : 'not over 30 °C';
    }
    if (key === 'eggs') {
      const e = f.eggs[last];
      if (e == null) return 'Log today to see this';
      return `${Math.round((100 * e) / m.alive)}% of hens laid · guide ${Math.round(farm.guideLay(f.week))}%`;
    }
    return '';
  }

  function tiles(house, m) {
    const sec = el('section', 'hv-sec');
    sec.setAttribute('aria-labelledby', 'today-title');
    const head = el('div', 'hv-sec-head');
    const h = el('h2', '', 'Today');
    h.id = 'today-title';
    const key = el('p', 'hv-legend');
    [['bad', 'Bad'], ['warn', 'Warning'], ['good', 'Good or better']].forEach(([k, w]) => {
      const item = el('span', 'hv-key ' + k);
      item.append(el('i'), w);
      key.append(item);
    });
    head.append(h, key);
    const grid = el('div', 'hv-tiles');
    ['deaths', 'water', 'feed', 'heat', 'eggs'].forEach((k) => {
      const x = m.get(k);
      if (!x) return;
      const [tone, word] = x.status === 'missing' && x.source === 'sensor' && x.key === 'heat' ? ['missing', 'No sensor'] : TONE[x.status] || TONE.ok;
      const tile = el('article', 'hv-tile ' + tone);
      const top = el('div', 'hv-tile-top');
      top.append(el('h3', '', x.label.replace(/ today$/, '')), el('span', 'hv-src', SRC_WORD[x.source]));
      tile.append(top, el('p', 'hv-tile-value', x.value), el('p', 'hv-tile-word', word), el('p', 'hv-tile-why', why(k, m)));
      grid.append(tile);
    });
    const more = el('p', 'hv-more');
    const link = el('a', '', `See ${house} in Reports`);
    link.href = `reports.html?tab=house&house=${encodeURIComponent(letter(house))}`;
    more.append('Want more than today? ', link);
    sec.append(head, grid, more);
    return sec;
  }

  // A small line for the last 7 days, today marked.
  function spark(label, series, last, tone) {
    const fig = el('figure', 'hv-spark');
    const cap = el('figcaption');
    cap.append(el('span', '', label), el('b', 'hv-spark-last ' + tone, last));
    const vals = series.filter((v) => v != null);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const y = (v) => 44 - ((v - min) / (max - min || 1)) * 40;
    const x = (i) => (i * 200) / (series.length - 1);
    const pts = series.map((v, i) => (v == null ? null : `${x(i).toFixed(1)},${y(v).toFixed(1)}`)).filter(Boolean).join(' ');
    const end = series.length - 1;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '-4 -4 208 56');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${label}, last 7 days: ${series.map((v) => (v == null ? 'not logged' : Math.round(v * 10) / 10)).join(', ')}`);
    const line = document.createElementNS(svgNS, 'polyline');
    line.setAttribute('points', pts);
    line.setAttribute('class', 'hv-spark-line');
    svg.append(line);
    if (series[end] != null) {
      const dot = document.createElementNS(svgNS, 'circle');
      Object.entries({ cx: x(end), cy: y(series[end]), r: 4, class: 'hv-spark-dot ' + tone }).forEach(([k, v]) => dot.setAttribute(k, v));
      svg.append(dot);
    }
    const ends = el('p', 'hv-spark-ends');
    ends.append(el('span', '', '7 days ago'), el('span', '', 'Today'));
    fig.append(cap, svg, ends);
    return fig;
  }

  function trends(m) {
    const f = m.flock;
    const sec = el('section', 'hv-sec');
    sec.setAttribute('aria-labelledby', 'trend-title');
    const h = el('h2', '', 'Last 7 days');
    h.id = 'trend-title';
    const grid = el('div', 'hv-sparks');
    const tone = (k) => (TONE[m.get(k)?.status] || TONE.ok)[0];
    const lastOf = (a) => a[a.length - 1];
    const feedG = m.get('feed').series;
    grid.append(
      spark('Deaths', f.deaths, lastOf(f.deaths) == null ? '–' : String(lastOf(f.deaths)), tone('deaths')),
      spark('Water, litres', f.water, `${farm.fmt(lastOf(f.water))}\u00a0L`, tone('water')),
      spark('Feed, g a bird', feedG, lastOf(feedG) == null ? '–' : `${farm.fmt(lastOf(feedG))}\u00a0g`, tone('feed')),
      spark('Hottest, °C', f.tMax, `${lastOf(f.tMax)}\u00a0°C`, tone('heat')),
    );
    if (f.eggs) grid.append(spark('Eggs', f.eggs, lastOf(f.eggs) == null ? '–' : farm.fmt(lastOf(f.eggs)), tone('eggs')));
    sec.append(h, grid);
    return sec;
  }

  // Logs, newest first, from the flock's history (history.js).
  function logRows(house) {
    const days = window.CoopHistory.days(house).slice().reverse();
    return days.map((d, i) => ({ ...d, today: i === 0 }));
  }
  const noteOf = (d) => (d.logged ? [...(d.logged.problems || []), d.logged.note].filter(Boolean).join(' · ') : '');
  const dayName = (d) => (d.today ? 'Today' : d.label);

  function recentLogs(house, onLog) {
    const sec = el('section', 'hv-sec');
    sec.setAttribute('aria-labelledby', 'logs-title');
    const head = el('div', 'hv-sec-head');
    const h = el('h2', '', 'Logs');
    h.id = 'logs-title';
    const rows = logRows(house);
    const all = el('a', 'btn', `See all ${rows.filter((d) => d.logged).length} logs`);
    all.href = houseHref(house, '&view=logs');
    head.append(h, all);
    const list = el('ul', 'hv-loglist');
    rows.slice(0, 5).forEach((d) => {
      const li = el('li');
      const a = el(d.today ? 'button' : 'a', 'hv-logrow');
      if (d.today) {
        a.type = 'button';
        a.addEventListener('click', onLog);
      } else {
        a.href = houseHref(house, `&view=logs#d-${d.date}`);
      }
      const when = el('span', 'hv-log-when');
      when.append(el('b', '', dayName(d)), el('span', 'hv-meta', d.logged ? `${d.logged.by}, ${d.logged.at}` : 'Not logged'));
      if (d.deaths == null) {
        a.classList.add('missing');
        a.append(when, el('span', 'hv-log-nums', 'Not logged yet. Log today.'));
      } else {
        a.append(
          when,
          el('span', 'hv-log-nums', `${d.deaths} dead · ${bagsText(d.feed)} (${farm.fmt(kg(d.feed))}\u00a0kg) · ${farm.fmt(d.water)}\u00a0L`),
          el('span', 'hv-log-note', noteOf(d)),
        );
      }
      a.append(icon(CHEVRON, 'hv-chev'));
      li.append(a);
      list.append(li);
    });
    sec.append(head, list);
    return sec;
  }

  // What's wrong, what to do and the camera (as before, restyled).
  function problemAndCamera(house, s, rerender) {
    const i = info(house);
    const wrap = el('section', 'hv-now');
    wrap.setAttribute('aria-label', 'Now');
    const box = el('div', 'hv-wrong ' + s);
    if (s === 'ok') {
      box.append(el('h2', '', 'All good'), el('p', '', ALL_GOOD));
    } else {
      const alertText = hasAlerts(house) ? i.detail || '' : '';
      const numberText = offNumbers(house).map((x) => x.says).filter(Boolean);
      box.append(el('h2', '', headline(house, s)));
      const detail = alertText || numberText.join(' ');
      if (detail && detail !== headline(house, s)) box.append(el('p', 'hv-muted', detail));
      const steps = hasAlerts(house) && i.steps?.length ? i.steps : offNumbers(house).map((x) => STEP[x.key]).filter(Boolean);
      if (steps.length) {
        const ol = el('ol', 'hv-steps');
        steps.forEach((step) => ol.append(el('li', '', step)));
        box.append(el('h3', 'hv-kicker', 'Do this now'), ol);
      }
      if (hasAlerts(house)) {
        box.append(button('Mark as fixed', 'hv-fixed', () => {
          window.CoopAlerts.openIn(house).forEach((a) => window.CoopAlerts.fix(a.id));
          toast(`${house} marked as fixed.`);
          rerender();
        }));
      }
    }

    const camsHere = cams.camerasIn(house);
    if (!camsHere.length) {
      // A house added in Settings has no cameras yet.
      const none = el('div', 'hv-camera hv-nocam');
      none.append(el('h2', '', 'No cameras yet'), el('p', 'hv-muted', 'The daily log still works. Once cameras are fitted here, they show on this page.'));
      wrap.append(box, none);
      return wrap;
    }
    let cur = (i.camera && cams.find(i.camera)) || live(camsHere[0].id)[0] || camsHere[0];
    const view = el('figure', 'hv-camera');
    const holder = el('div');
    const cap = el('figcaption');
    const watch = el('a', '', 'Open live view');
    const switcher = el('div', 'h-switch');
    switcher.setAttribute('role', 'group');
    switcher.setAttribute('aria-label', 'Camera');
    function showCam(cam) {
      cur = cam;
      holder.textContent = '';
      holder.append(picture(cam, { big: true, focusBird: cam.id === i.camera ? i.bird : null }));
      watch.href = `live.html?cam=${encodeURIComponent(cam.offline ? live(cam.id)[0]?.id || cam.id : cam.id)}`;
      switcher.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cam === cam.id)));
    }
    camsHere.forEach((cam) => {
      const b = button(cam.name, '', () => showCam(cam));
      b.dataset.cam = cam.id;
      switcher.append(b);
    });
    cap.append(camsHere.length > 1 ? switcher : el('span'), watch);
    view.append(holder, cap);
    wrap.append(box, view);
    showCam(cur);
    return wrap;
  }

  function houseHead(house, s, m, onLog) {
    const head = el('section', 'hv-head');
    head.setAttribute('aria-labelledby', 'house-title');
    const left = el('div');
    const h1 = el('h1', '', house);
    h1.id = 'house-title';
    const since = s !== 'ok' && hasAlerts(house) && info(house).since ? ` since ${info(house).since}` : '';
    const tag = statusTag(s, `${WORD[s]}${since}`);
    left.append(tag, h1);
    const right = el('div', 'hv-head-right');
    if (m) {
      const f = m.flock;
      const alive = el('div', 'hv-alive');
      alive.append(
        el('p', 'hv-kicker', 'Birds alive'),
        el('p', 'hv-alive-n', farm.fmt(m.alive)),
        el('p', 'hv-muted', `of ${farm.fmt(f.placed)} placed, ${((100 * (f.placed - m.alive)) / f.placed).toFixed(1)}% lost`),
      );
      const log = el('div', 'hv-logbtn');
      const b = button(f.logged ? 'Edit today’s log' : 'Log today', 'btn-primary hv-big', onLog);
      b.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2v14M2 9h14" stroke="currentColor" stroke-width="2.5"/></svg>');
      log.append(b, el('p', f.logged ? 'hv-meta' : 'hv-meta hv-missing', f.logged ? `Last log: ${f.logged.by}, ${f.logged.at} today` : 'Not logged yet today'));
      right.append(alive, log);
    }
    head.append(left, right);
    return head;
  }

  // house.html?h=A&view=logs: every log for this flock.
  function renderLogs(root, house, rerender) {
    const q = new URLSearchParams(window.location.search);
    const range = ['7', '30', 'flock'].includes(q.get('r')) ? q.get('r') : 'flock';
    const m = farm.metrics(house);
    const rows = logRows(house);
    const shown = range === 'flock' ? rows : rows.slice(0, Number(range));
    const logged = rows.filter((d) => d.logged).length;
    document.title = `${house} logs | CoopHero`;
    $('back-link').href = houseHref(house);
    $('back-link').lastChild.textContent = house;

    const head = el('section', 'hv-head');
    const left = el('div');
    const h1 = el('h1', '', `${house} logs`);
    const placed = rows[rows.length - 1];
    const sub = el('p', 'hv-muted', `Flock placed ${placed.label} · ${logged} of ${rows.length} days logged`);
    left.append(h1, sub);
    const onLog = () => openLog(house, rerender);
    const logBtn = button(m.flock.logged ? 'Edit today’s log' : 'Log today', 'btn-primary hv-big', onLog);
    head.append(left, logBtn);

    const bar = el('div', 'hv-logbar');
    const seg = el('div', 'seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Show');
    [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['flock', 'This flock']].forEach(([id, label]) => {
      const a = el('a', 'seg-btn', label);
      a.href = houseHref(house, `&view=logs&r=${id}`);
      if (id === range) a.setAttribute('aria-current', 'true');
      seg.append(a);
    });
    const tools = el('div', 'hv-tools');
    tools.append(
      button('Download CSV', '', () => downloadCsv(house, shown)),
      button('Print', '', () => window.print()),
    );
    bar.append(seg, tools);

    const wrap = el('div', 'hv-table-wrap');
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', `${house} logs table`);
    const table = el('table', 'hv-logs');
    const thead = el('thead');
    const hr = el('tr');
    const cols = ['Day', 'Age', 'Logged by', 'Dead', 'Feed', 'Water', ...(m.flock.eggs ? ['Eggs'] : []), 'Problems and notes', ''];
    cols.forEach((c) => {
      const th = el('th', '', c);
      th.scope = 'col';
      if (!c) th.append(el('span', 'visually-hidden', 'Action'));
      hr.append(th);
    });
    thead.append(hr);
    const tbody = el('tbody');
    shown.forEach((d) => {
      const tr = el('tr', d.today ? 'today' : '');
      tr.id = `d-${d.date}`;
      const th = el('th', '', dayName(d));
      th.scope = 'row';
      const missing = d.deaths == null;
      tr.append(
        th,
        el('td', 'hv-meta', d.ageText),
        el('td', missing ? 'hv-meta hv-missing' : 'hv-meta', d.logged ? `${d.logged.by}, ${d.logged.at}` : 'Not logged'),
        el('td', d.deaths >= 3 ? 'hv-bad' : '', missing ? '–' : String(d.deaths)),
        el('td', '', d.feed == null ? '–' : `${bagsText(d.feed)} (${farm.fmt(kg(d.feed))}\u00a0kg)`),
        el('td', '', d.water == null ? '–' : `${farm.fmt(d.water)}\u00a0L`),
      );
      if (m.flock.eggs) tr.append(el('td', '', d.eggs == null ? '–' : farm.eggText(d.eggs)));
      tr.append(el('td', 'hv-note', noteOf(d)));
      const act = el('td', 'hv-act-cell');
      if (d.today) act.append(button(missing ? 'Add log' : 'Edit', missing ? 'btn-primary' : '', onLog));
      tr.append(act);
      tbody.append(tr);
    });
    table.append(thead, tbody);
    wrap.append(table);

    const sum = (k) => shown.reduce((t, d) => t + (d[k] || 0), 0);
    const dead = sum('deaths');
    const totals = el('p', 'hv-muted hv-totals', `Totals shown: ${dead} dead · ${bagsText(sum('feed'))} (${farm.fmt(kg(sum('feed')))}\u00a0kg) of feed · ${farm.fmt(sum('water'))}\u00a0L of water. `);
    const rep = el('a', '', 'Charts in Reports');
    rep.href = `reports.html?tab=house&house=${encodeURIComponent(letter(house))}`;
    totals.append(rep);

    root.append(head, bar, wrap, totals);
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target) {
      target.classList.add('hv-target');
      target.scrollIntoView({ block: 'center' });
    }
  }

  function downloadCsv(house, rows) {
    const cell = (v) => {
      const s = v == null ? '' : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [['house', 'date', 'age', 'logged_by', 'logged_at', 'deaths', 'feed_bags', 'feed_kg', 'water_l', 'eggs', 'problems_notes']];
    rows.forEach((d) => lines.push([
      house, d.date, d.ageText, d.logged?.by, d.logged?.at, d.deaths, d.feed, d.feed == null ? '' : kg(d.feed), d.water, d.eggs, noteOf(d),
    ]));
    const blob = new Blob([lines.map((r) => r.map(cell).join(',')).join('\n') + '\n'], { type: 'text/csv' });
    const a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = `coophero-${letter(house).toLowerCase()}-logs.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function renderHouse(root) {
    const q = new URLSearchParams(window.location.search);
    const house = cams.houses.find((h) => letter(h) === q.get('h')) || sorted()[0];
    const rerender = () => {
      root.textContent = '';
      renderHouse(root);
    };
    if (q.get('view') === 'logs' && farm.metrics(house)) {
      renderLogs(root, house, rerender);
      return;
    }
    const s = statusOf(house);
    const m = farm.metrics(house);
    document.title = `${house} | CoopHero`;
    const onLog = () => openLog(house, rerender);

    const article = el('article', 'hv-house ' + s);
    article.append(houseHead(house, s, m, onLog), problemAndCamera(house, s, rerender));
    if (m) article.append(tiles(house, m), trends(m), recentLogs(house, onLog));
    root.append(article);
    if (q.get('log') === '1' && m) {
      history.replaceState(null, '', houseHref(house));
      onLog();
    }
  }

  // Shared with the Alerts pages.
  window.CoopHouseUI = { ICON, CHEVRON, VIDEO, icon, statusTag, board, letter, statusOf };

  if ($('house-table')) renderList($('house-table'));
  if ($('house')) renderHouse($('house'));
})();
