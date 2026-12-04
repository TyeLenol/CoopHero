// Houses pages: every house as a clickable card (houses.html), and one
// house's problem, steps and today's facts (house.html?h=A).
(function () {
  const { $, el, ok, toast } = window.CoopShell;
  const cams = window.CoopCams;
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

  const letter = (house) => house.replace(/^House\s+/, '');
  const live = (camId) => cams.camerasIn(cams.find(camId).house).filter((c) => !c.offline);

  // Worst first: a bird alert, then a dead camera, then something to watch.
  function statusOf(house) {
    const s = cams.houseStatus(house);
    if (s === 'alert') return 'act';
    if (cams.camerasIn(house).some((c) => c.offline)) return 'nodata';
    return s === 'watch' ? 'watch' : 'ok';
  }

  function icon(markup, className) {
    const span = el('span', className);
    span.innerHTML = markup; // constant SVG strings defined above
    return span;
  }

  function statusTag(s) {
    const tag = el('span', 'h-status');
    tag.append(icon(ICON[s], 'h-icon'), document.createTextNode(WORD[s]));
    return tag;
  }

  // The painted signboard: status colour, house letter, name and status.
  function board(house, s, headingTag) {
    const b = el('div', 'h-board');
    const l = el('span', 'h-letter', letter(house));
    l.setAttribute('aria-hidden', 'true');
    const name = el('div', 'h-name');
    name.append(el(headingTag, '', house), statusTag(s));
    b.append(l, name);
    if (s === 'act' && info(house).checking) b.append(el('span', 'h-who', info(house).checking));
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

  // ---------- houses.html: one card per house ----------
  function renderList(list) {
    $('house-count').textContent = `${cams.houses.length} houses, ${data.cameras.length} cameras`;
    $('updated').textContent = `Pictures updated ${cams.clock()}`;

    sorted().forEach((house) => {
      const s = statusOf(house);
      const i = info(house);
      const li = el('li');
      const card = el('a', 'h-card ' + s);
      card.href = `house.html?h=${encodeURIComponent(letter(house))}`;

      const body = el('div', 'h-body');
      const pics = el('div', 'h-pics');
      cams.camerasIn(house).slice(0, 2).forEach((cam) => {
        const fig = el('div', 'h-pic');
        fig.append(picture(cam));
        if (!cam.offline) fig.append(el('span', 'h-cam-name', cam.name)); // the offline panel names it already
        pics.append(fig);
      });

      const text = el('p', 'h-problem', i.headline || 'All good.');
      const sub = i.note || (s === 'act' && i.since ? `Since ${i.since}.` : '');
      if (sub) text.append(el('span', '', sub));

      const label = { act: 'See the problem and what to do', nodata: 'See what to do' }[s] || `Open ${house}`;
      const open = el('span', 'h-open', label);
      open.append(icon(CHEVRON, 'h-chev'));

      body.append(pics, text, open);
      card.append(board(house, s, 'h2'), body);
      li.append(card);
      list.append(li);
    });
  }

  // ---------- house.html: one house ----------
  function renderHouse(root) {
    const wanted = new URLSearchParams(window.location.search).get('h');
    const house = cams.houses.find((h) => letter(h) === wanted) || sorted()[0];
    const s = statusOf(house);
    const i = info(house);
    document.title = `${house} | CoopHero`;

    const article = el('article', 'h-house ' + s);
    article.setAttribute('aria-labelledby', 'house-title');
    const b = board(house, s, 'h1');
    b.querySelector('h1').id = 'house-title';

    // Camera view with a switch between the house's cameras.
    const camsHere = cams.camerasIn(house);
    let cur = (i.camera && cams.find(i.camera)) || live(camsHere[0].id)[0] || camsHere[0];
    const view = el('div', 'h-view');
    const holder = el('div');
    const watch = el('a', 'btn plain');
    watch.append(icon(VIDEO, 'btn-icon'), document.createTextNode('Watch live'));
    function showCam(cam) {
      cur = cam;
      holder.textContent = '';
      holder.append(picture(cam, { big: true, focusBird: cam.id === i.camera ? i.bird : null }));
      watch.href = `live.html?cam=${encodeURIComponent(cam.offline ? live(cam.id)[0]?.id || cam.id : cam.id)}`;
      switcher.querySelectorAll('button').forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.cam === cam.id)));
    }
    const switcher = el('div', 'h-switch');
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
      side.append(el('h2', 'h-sec', 'All good'), el('p', 'h-what', i.note || 'Birds are eating, drinking and moving normally.'));
    } else {
      const wrong = el('section');
      wrong.append(el('h2', 'h-sec', 'What’s wrong'), el('p', 'h-what', i.detail || i.headline));
      if (i.since) wrong.append(el('p', 'h-since', `Started ${i.since} today.`));
      side.append(wrong);
      if (i.steps?.length) {
        const todo = el('section', 'h-steps');
        const ol = el('ol', 'h-todo');
        i.steps.forEach((step) => ol.append(el('li', '', step)));
        todo.append(el('h2', 'h-sec', 'What to do'), ol);
        side.append(todo);
      }
    }
    const acts = el('div', 'h-acts');
    if (s !== 'ok') {
      const check = el('button', s === 'act' ? 'btn urgent' : 'btn plain', 'I’m going to check');
      check.type = 'button';
      let state = 'open';
      check.addEventListener('click', () => {
        if (state === 'open') {
          state = 'checking';
          check.textContent = 'It’s fixed';
          check.className = 'btn main';
          toast(`You’re checking ${house}.`);
        } else if (state === 'checking') {
          state = 'fixed';
          check.textContent = 'Fixed';
          check.disabled = true;
          toast(`${house} marked as fixed.`);
        }
      });
      acts.append(check);
    }
    acts.append(watch);
    side.append(acts);

    const main = el('div', 'h-main');
    main.append(view, side);

    // Today in this house: plain facts, the off ones marked.
    const today = el('section', 'h-today');
    today.setAttribute('aria-labelledby', 'today-title');
    const h = el('h2', 'h-sec', `${house} today`);
    h.id = 'today-title';
    const dl = el('dl', 'h-facts');
    const fact = (label, value, status, extra) => {
      const row = el('div', status || '');
      const dd = el('dd');
      if (status) dd.append(icon(ICON[status], 'h-icon'));
      dd.append(el('span', '', value));
      if (extra) dd.append(extra);
      row.append(el('dt', '', label), dd);
      dl.append(row);
    };
    (i.today || []).forEach((f) => fact(f.label, f.value, f.status));
    if (i.birds) fact('Birds', `${i.birds}, day ${i.day} of ${i.days}`);
    const log = el('button', 'btn main small', 'Log today');
    log.type = 'button';
    log.addEventListener('click', () => toast('Logging water and feed is coming soon.'));
    fact('Water and feed', 'Not logged today', null, log);
    today.append(h, dl);

    article.append(b, main, today);
    root.append(article);
    showCam(cur);
  }

  if ($('house-list')) renderList($('house-list'));
  if ($('house')) renderHouse($('house'));
})();
