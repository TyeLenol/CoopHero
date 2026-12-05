// Houses pages: every house's numbers for today side by side (houses.html),
// and one house's scorecard, camera, problem, daily log and last 7 days
// (house.html?h=A). Numbers and what is normal come from farm.js.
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
  // Where a number comes from: the attendant's log, a sensor, or the camera.
  const SOURCE = {
    log: ['Logged by hand', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2.5h9l3 3v12H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 8h6M7 11h6M7 14h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'],
    sensor: ['From the house sensor', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 3a2 2 0 0 1 4 0v8.3a4 4 0 1 1-4 0z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 7v7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'],
    camera: ['From the cameras', VIDEO],
  };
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

  function sourceMark(source) {
    const [label, svg] = SOURCE[source];
    const s = icon(svg, 'h-src');
    s.title = label;
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', label);
    return s;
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

  // Seven small bars, today last. Missing days are left as gaps.
  function bars(series, status) {
    const wrap = el('span', 'h-bars ' + (status || ''));
    wrap.setAttribute('aria-hidden', 'true');
    const vals = series.filter((v) => v != null);
    const max = Math.max(...vals);
    const min = Math.min(...vals, 0);
    series.forEach((v, i) => {
      const b = el('i', i === series.length - 1 ? 'today' : '');
      if (v == null) b.classList.add('gap');
      else b.style.height = `${Math.max(8, (100 * (v - min)) / (max - min || 1))}%`;
      wrap.append(b);
    });
    return wrap;
  }

  const sorted = () => [...cams.houses].sort((a, b) => ORDER[statusOf(a)] - ORDER[statusOf(b)]);

  // ---------- houses.html: one row per house ----------
  const SOURCE_OF = { birds: 'log', deaths: 'log', water: 'sensor', feed: 'log', heat: 'sensor', eggs: 'log', activity: 'camera' };
  const COLUMNS = [
    ['birds', 'Birds'],
    ['deaths', 'Deaths'],
    ['water', 'Water'],
    ['feed', 'Feed'],
    ['heat', 'Hottest'],
    ['eggs', 'Eggs'],
    ['activity', 'Moving'],
  ];

  function renderList(root) {
    const houses = cams.houses;
    const t = farm.totals(houses);
    const needs = houses.filter((h) => statusOf(h) === 'act').length;
    $('house-count').textContent = `${houses.length} houses, ${farm.fmt(t.alive)} birds`;
    $('updated').textContent = `Updated ${cams.clock()}`;
    const line = [`${needs ? `${needs} need${needs === 1 ? 's' : ''} action now` : 'Nothing needs action now'}`];
    if (t.notLogged.length) line.push(`${t.notLogged.map(letter).join(', ')} not logged today`);
    $('farm-line').textContent = line.join(' · ') + '.';

    const cols = COLUMNS.filter(([k]) => k !== 'eggs' || t.layers);
    const table = el('table', 'h-table');
    const head = el('thead');
    const hr = el('tr');
    hr.append(el('th', '', 'House'));
    cols.forEach(([k, label]) => {
      const th = el('th');
      th.append(el('span', '', label), sourceMark(SOURCE_OF[k]));
      th.scope = 'col';
      hr.append(th);
    });
    head.append(hr);
    const body = el('tbody');

    sorted().forEach((house) => {
      const s = statusOf(house);
      const m = farm.metrics(house);
      const tr = el('tr', 'h-row ' + s);
      const th = el('th', 'h-who');
      th.scope = 'row';
      const a = el('a', 'h-link');
      a.href = `house.html?h=${encodeURIComponent(letter(house))}`;
      const mark = el('span', 'h-mark', letter(house));
      mark.setAttribute('aria-hidden', 'true');
      const words = el('span', 'h-words');
      words.append(
        el('span', 'h-house-name', house),
        el('span', 'h-flock', `${farm.kindText(m.flock)}, ${farm.ageText(m.flock)}`),
        statusTag(s),
        el('span', 'h-problem', headline(house, s)),
      );
      a.append(mark, words, icon(CHEVRON, 'h-chev'));
      th.append(a);
      tr.append(th);

      cols.forEach(([k, label]) => {
        const x = m.get(k);
        const td = el('td', 'h-m ' + (x ? x.status : 'none'));
        td.dataset.label = label;
        if (!x) {
          td.append(el('span', 'h-v', '–'));
        } else {
          const v = el('span', 'h-v');
          if (x.status === 'act' || x.status === 'watch') v.append(icon(ICON[x.status], 'h-icon'));
          v.append(document.createTextNode(x.value));
          td.append(v, el('span', 'h-c', x.compare));
        }
        tr.append(td);
      });
      body.append(tr);
    });

    table.append(head, body);
    root.append(table);
  }

  // ---------- house.html: one house ----------
  function stepper(label, value, step, id) {
    const wrap = el('div', 'h-field');
    const lab = el('label', '', label);
    lab.htmlFor = id;
    const row = el('div', 'h-stepper');
    const input = el('input');
    Object.assign(input, { type: 'number', id, min: 0, step, value, inputMode: step < 1 ? 'decimal' : 'numeric' });
    const minus = el('button', '', '−');
    const plus = el('button', '', '+');
    minus.type = plus.type = 'button';
    minus.setAttribute('aria-label', `Less ${label.toLowerCase()}`);
    plus.setAttribute('aria-label', `More ${label.toLowerCase()}`);
    const nudge = (d) => {
      input.value = String(Math.max(0, Math.round(((Number(input.value) || 0) + d) * 10) / 10));
    };
    minus.addEventListener('click', () => nudge(-step));
    plus.addEventListener('click', () => nudge(step));
    row.append(minus, input, plus);
    wrap.append(lab, row);
    return { wrap, input };
  }

  function logSection(house, m, rerender) {
    const f = m.flock;
    const last = f.deaths.length - 1;
    const sec = el('section', 'h-log');
    sec.setAttribute('aria-labelledby', 'log-title');
    const h = el('h2', 'h-sec', 'Today’s log');
    h.id = 'log-title';
    const status = el('p', 'h-log-who', f.logged ? `Logged by ${f.logged.by} at ${f.logged.at}.` : 'Not logged yet today.');
    const form = el('form', 'h-form');
    form.noValidate = true; // logged values like 3.1 bags aren't on the half-bag steps
    form.hidden = Boolean(f.logged);
    const deaths = stepper('Dead birds', f.deaths[last] ?? 0, 1, 'log-deaths');
    const feed = stepper('Feed used (50 kg bags)', f.feed[last] ?? 0, 0.5, 'log-feed');
    form.append(deaths.wrap, feed.wrap);
    let crates;
    let loose;
    if (f.eggs) {
      const e = f.eggs[last] ?? 0;
      crates = stepper('Eggs: full crates', Math.floor(e / farm.CRATE), 1, 'log-crates');
      loose = stepper('Eggs: loose', e % farm.CRATE, 1, 'log-loose');
      form.append(crates.wrap, loose.wrap);
    }
    const save = el('button', 'btn main', 'Save today’s log');
    save.type = 'submit';
    form.append(save);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = (i) => Math.max(0, Number(i.value) || 0);
      farm.save(house, {
        deaths: Math.round(n(deaths.input)),
        feed: n(feed.input),
        eggs: f.eggs ? Math.round(n(crates.input)) * farm.CRATE + Math.round(n(loose.input)) : undefined,
      });
      toast(`${house}: today’s log saved.`);
      rerender();
    });
    sec.append(h, status);
    if (f.logged) {
      const edit = el('button', 'btn plain small', 'Change');
      edit.type = 'button';
      edit.addEventListener('click', () => {
        form.hidden = false;
        edit.hidden = true;
        deaths.input.focus();
      });
      status.append(' ', edit);
    }
    sec.append(form);
    return sec;
  }

  function weekTable(m) {
    const f = m.flock;
    const n = f.deaths.length;
    const sec = el('section', 'h-week');
    sec.setAttribute('aria-labelledby', 'week-title');
    const h = el('h2', 'h-sec', 'Last 7 days');
    h.id = 'week-title';
    const table = el('table', 'h-days');
    const cols = [['Day'], ['Dead', 'deaths'], ['Water L', 'water'], ['Feed bags', 'feed'], ['Max °C', 'tMax']];
    if (f.eggs) cols.push(['Eggs', 'eggs']);
    const hr = el('tr');
    cols.forEach(([label]) => {
      const th = el('th', '', label);
      th.scope = 'col';
      hr.append(th);
    });
    const head = el('thead');
    head.append(hr);
    const body = el('tbody');
    const day = (i) => {
      const back = n - 1 - i;
      if (back === 0) return 'Today';
      if (back === 1) return 'Yesterday';
      const d = new Date();
      d.setDate(d.getDate() - back);
      return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });
    };
    for (let i = n - 1; i >= 0; i--) {
      const tr = el('tr');
      const th = el('th', '', day(i));
      th.scope = 'row';
      tr.append(th);
      cols.slice(1).forEach(([, k]) => {
        const v = f[k][i];
        const shown = k === 'eggs' ? farm.eggText(v) : v % 1 ? v.toFixed(1) : farm.fmt(v);
        const td = el('td', v == null ? 'none' : '', v == null ? '–' : shown);
        if (v == null) td.title = 'Not logged';
        tr.append(td);
      });
      body.append(tr);
    }
    table.append(head, body);
    sec.append(h, table);
    if (f.deaths[n - 1] == null) sec.append(el('p', 'h-key', '– means not logged yet.'));
    return sec;
  }

  function scorecard(house, m) {
    const sec = el('section', 'h-score');
    sec.setAttribute('aria-labelledby', 'score-title');
    const h = el('h2', 'h-sec', `${house} today`);
    h.id = 'score-title';
    const grid = el('div', 'h-tiles');
    m.list.forEach((x) => {
      const tile = el('div', 'h-tile ' + x.status);
      const top = el('div', 'h-tile-top');
      top.append(el('span', 'h-tile-label', x.label), sourceMark(x.source));
      const v = el('div', 'h-v');
      if (x.status === 'act' || x.status === 'watch') v.append(icon(ICON[x.status], 'h-icon'));
      v.append(document.createTextNode(x.value));
      tile.append(top, v, el('div', 'h-c', x.compare));
      if (x.series) tile.append(bars(x.series, x.status));
      grid.append(tile);
    });
    const key = el('p', 'h-key');
    key.append('Bars: last 7 days, today on the right. ');
    Object.entries(SOURCE).forEach(([k, [label]]) => {
      const item = el('span');
      item.append(sourceMark(k), document.createTextNode(label.replace(/^From the /, '').replace(/^Logged by hand/, 'logged by hand')));
      key.append(item);
    });
    sec.append(h, grid, key);
    return sec;
  }

  function renderHouse(root) {
    const wanted = new URLSearchParams(window.location.search).get('h');
    const house = cams.houses.find((h) => letter(h) === wanted) || sorted()[0];
    const rerender = () => {
      root.textContent = '';
      renderHouse(root);
    };
    const s = statusOf(house);
    const i = info(house);
    const m = farm.metrics(house);
    document.title = `${house} | CoopHero`;

    const article = el('article', 'h-house ' + s);
    article.setAttribute('aria-labelledby', 'house-title');
    const b = board(house, s, 'h1');
    b.querySelector('h1').id = 'house-title';
    if (m) {
      const f = m.flock;
      b.querySelector('.h-name').append(el('p', 'h-flockline', `${farm.kindText(f)} (${f.breed}), ${farm.ageText(f)}. ${farm.fmt(m.alive)} of ${farm.fmt(f.placed)} birds alive.`));
    }

    // Camera view with a switch between the house's cameras.
    const camsHere = cams.camerasIn(house);
    let cur = (i.camera && cams.find(i.camera)) || live(camsHere[0].id)[0] || camsHere[0];
    const view = el('div', 'h-view');
    const holder = el('div');
    const watch = el('a', 'btn plain');
    watch.append(icon(VIDEO, 'btn-icon'), document.createTextNode('Watch live'));
    const switcher = el('div', 'h-switch');
    function showCam(cam) {
      cur = cam;
      holder.textContent = '';
      holder.append(picture(cam, { big: true, focusBird: cam.id === i.camera ? i.bird : null }));
      watch.href = `live.html?cam=${encodeURIComponent(cam.offline ? live(cam.id)[0]?.id || cam.id : cam.id)}`;
      switcher.querySelectorAll('button').forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.cam === cam.id)));
    }
    switcher.setAttribute('role', 'group');
    switcher.setAttribute('aria-label', 'Camera');
    camsHere.forEach((cam) => {
      const btn = el('button', '', cam.name);
      btn.type = 'button';
      btn.dataset.cam = cam.id;
      btn.addEventListener('click', () => showCam(cam));
      switcher.append(btn);
    });
    view.append(holder);
    if (camsHere.length > 1) view.append(switcher);

    // What's wrong and what to do (or "all good").
    const side = el('div', 'h-side');
    if (s === 'ok') {
      side.append(el('h2', 'h-sec', 'All good'), el('p', 'h-what', ALL_GOOD));
    } else {
      const wrong = el('section');
      const alertText = hasAlerts(house) ? i.detail || i.headline : '';
      const numberText = offNumbers(house).map((x) => x.says).filter((t) => t && !alertText.includes(t.slice(0, 20)));
      wrong.append(el('h2', 'h-sec', 'What’s wrong'));
      if (alertText) wrong.append(el('p', 'h-what', alertText));
      if (!alertText && numberText.length) wrong.append(el('p', 'h-what', numberText.join(' ')));
      if (hasAlerts(house) && i.since) wrong.append(el('p', 'h-since', `Started ${i.since} today.`));
      side.append(wrong);
      const steps = hasAlerts(house) && i.steps?.length ? i.steps : offNumbers(house).map((x) => STEP[x.key]).filter(Boolean);
      if (steps.length) {
        const todo = el('section', 'h-steps');
        const ol = el('ol', 'h-todo');
        steps.forEach((step) => ol.append(el('li', '', step)));
        todo.append(el('h2', 'h-sec', 'What to do'), ol);
        side.append(todo);
      }
    }
    const acts = el('div', 'h-acts');
    if (hasAlerts(house)) {
      const fix = el('button', s === 'act' ? 'btn urgent' : 'btn plain', 'Mark as fixed');
      fix.type = 'button';
      fix.addEventListener('click', () => {
        window.CoopAlerts.openIn(house).forEach((a) => window.CoopAlerts.fix(a.id));
        toast(`${house} marked as fixed.`);
        rerender();
      });
      acts.append(fix);
    }
    acts.append(watch);
    side.append(acts);

    const main = el('div', 'h-main');
    main.append(view, side);

    article.append(b, main);
    if (m) {
      const more = el('div', 'h-more');
      more.append(logSection(house, m, rerender), weekTable(m));
      article.append(scorecard(house, m), more);
    }
    root.append(article);
    showCam(cur);
  }

  // Shared with the Alerts pages.
  window.CoopHouseUI = { ICON, CHEVRON, VIDEO, icon, statusTag, board, letter, statusOf };

  if ($('house-table')) renderList($('house-table'));
  if ($('house')) renderHouse($('house'));
})();
