// Alerts pages: New and Fixed alerts (alerts.html), and one alert's problem,
// steps and history (alert.html?id=a1). Drawing helpers come from houses.js.
(function () {
  const { $, el, ok, toast } = window.CoopShell;
  const cams = window.CoopCams;
  const store = window.CoopAlerts;
  const ui = window.CoopHouseUI;
  if (!ok || !ui) return;

  const ORDER = { act: 0, nodata: 1, watch: 2 };
  const WORD = { act: 'Act now', nodata: 'No data', watch: 'Watch' };
  const where = (a) => {
    const cam = cams.find(a.camera);
    return cam ? `${cam.house}, ${cam.name}` : a.where;
  };

  function thumb(a) {
    const stage = el('div', 'stage mini');
    stage.setAttribute('aria-hidden', 'true');
    const floor = el('div', 'stage-floor');
    const boxes = el('div');
    cams.drawBirds(boxes, a.camera, { labels: false });
    stage.append(floor, boxes);
    return stage;
  }

  // One alert as a clickable row: house letter in the status colour, what
  // happened, where and when, and the camera picture.
  function row(a) {
    const fixed = store.fixedInfo(a);
    const kind = fixed ? 'ok' : a.kind;
    const link = el('a', 'a-row ' + kind);
    link.href = `alert.html?id=${encodeURIComponent(a.id)}`;

    const mark = el('span', 'a-mark', ui.letter(store.houseOf(a)));
    mark.setAttribute('aria-hidden', 'true');

    const text = el('span', 'a-text');
    text.append(
      ui.statusTag(kind, fixed ? 'Fixed' : WORD[a.kind]),
      el('span', 'a-head', a.headline),
      el('span', 'a-meta', fixed ? `${where(a)}. Fixed by ${fixed.by} at ${fixed.at}.` : `${where(a)}. Started ${a.started}, ${a.ago}.`)
    );

    const pic = el('span', 'a-pic');
    pic.append(thumb(a));
    link.append(mark, text, pic, ui.icon(ui.CHEVRON, 'h-chev'));
    const li = el('li');
    li.append(link);
    return li;
  }

  // ---------- alerts.html ----------
  function renderList() {
    let house = 'all';
    const filter = $('alert-filter');
    const options = ['all', ...cams.houses];
    options.forEach((h) => {
      const btn = el('button', '', h === 'all' ? 'All houses' : h);
      btn.type = 'button';
      btn.dataset.house = h;
      btn.addEventListener('click', () => {
        house = h;
        draw();
      });
      filter.append(btn);
    });

    function draw() {
      filter.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.house === house)));
      const inHouse = (a) => house === 'all' || store.houseOf(a) === house;
      const fresh = store.open().filter(inHouse).sort((x, y) => ORDER[x.kind] - ORDER[y.kind]);
      const done = store.fixed().filter(inHouse);

      $('new-count').textContent = String(fresh.length);
      $('fixed-count').textContent = String(done.length);
      $('alert-total').textContent = store.open().length ? `${store.open().length} new` : 'Nothing new';

      const newList = $('new-list');
      newList.textContent = '';
      fresh.forEach((a) => newList.append(row(a)));
      $('new-empty').hidden = fresh.length > 0;

      const fixedList = $('fixed-list');
      fixedList.textContent = '';
      done.forEach((a) => fixedList.append(row(a)));
      $('fixed-empty').hidden = done.length > 0;
    }
    draw();
  }

  // ---------- alert.html ----------
  function renderAlert(root) {
    const a = store.get(new URLSearchParams(window.location.search).get('id')) || store.open()[0] || store.all()[0];
    const house = store.houseOf(a);
    const fixed = store.fixedInfo(a);
    const kind = fixed ? 'ok' : a.kind;
    document.title = `${a.title} | CoopHero`;

    const article = el('article', 'h-house ' + kind);
    const b = ui.board(house, kind, 'p', fixed ? 'Fixed' : WORD[a.kind]);
    b.querySelector('.h-name p').className = 'a-board-house';

    // Camera picture with the bird marked.
    const view = el('div', 'h-view');
    const stage = el('div', 'stage');
    stage.setAttribute('role', 'img');
    stage.setAttribute('aria-label', `${where(a)}: ${cams.summary(a.camera)}`);
    const floor = el('div', 'stage-floor');
    floor.setAttribute('aria-hidden', 'true');
    const boxes = el('div');
    cams.drawBirds(boxes, a.camera, { focusBird: a.bird });
    stage.append(floor, boxes, el('span', 'stage-caption', `${where(a)}, ${cams.clock()}`));
    view.append(stage);

    const side = el('div', 'h-side');
    const h1 = el('h1', 'a-title', a.headline);
    const wrong = el('section');
    wrong.append(el('h2', 'h-sec', 'What’s wrong'), el('p', 'h-what', a.explain));
    side.append(h1, wrong);
    if (!fixed && a.steps?.length) {
      const todo = el('section', 'h-steps');
      const ol = el('ol', 'h-todo');
      a.steps.forEach((step) => ol.append(el('li', '', step)));
      todo.append(el('h2', 'h-sec', 'What to do'), ol);
      side.append(todo);
    }

    const acts = el('div', 'h-acts');
    if (!fixed) {
      const fix = el('button', a.kind === 'act' ? 'btn urgent' : 'btn main', 'Mark as fixed');
      fix.type = 'button';
      fix.addEventListener('click', () => {
        store.fix(a.id);
        toast('Marked as fixed.');
        root.textContent = '';
        renderAlert(root);
      });
      acts.append(fix);
    }
    const live = el('a', 'btn plain');
    live.href = `live.html?cam=${encodeURIComponent(a.camera)}`;
    live.append(ui.icon(ui.VIDEO, 'btn-icon'), document.createTextNode('Watch live'));
    const open = el('a', 'btn plain', `Open ${house}`);
    open.href = `house.html?h=${encodeURIComponent(ui.letter(house))}`;
    acts.append(live, open);
    side.append(acts);

    const main = el('div', 'h-main');
    main.append(view, side);

    // What happened, in order.
    const hist = el('section', 'h-today');
    hist.setAttribute('aria-labelledby', 'hist-title');
    const h = el('h2', 'h-sec', 'What happened');
    h.id = 'hist-title';
    const ol = el('ol', 'a-timeline');
    const step = (time, text, cls) => {
      const li = el('li', cls || '');
      li.append(el('span', 'a-time', time), el('span', '', text));
      ol.append(li);
    };
    step(a.started, `CoopHero noticed it on ${where(a)}.`);
    step(a.started, `Alert sent: ${a.title}.`);
    if (fixed) step(fixed.at, `Marked as fixed by ${fixed.by}.`, 'done');
    else step('Now', 'Waiting for someone to fix it.', 'wait');
    hist.append(h, ol);

    article.append(b, main, hist);
    root.append(article);
  }

  if ($('new-list')) renderList();
  if ($('alert')) renderAlert($('alert'));
})();
