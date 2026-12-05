// Overview page: Live/Data switch, house + camera switcher, alerts, data view.
// Sign-in, account menu and toast live in shell.js; camera helpers in cameras.js.
(function () {
  const { $, el, ok } = window.CoopShell;
  const cams = window.CoopCams;
  const data = cams.data;
  if (!ok) return;

  // ---------- Header ----------
  const hour = new Date().getHours();
  $('greeting').textContent =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const store = window.CoopAlerts;
  const open = store.open();
  $('summary').textContent = open.length
    ? `${open.length} ${open.length === 1 ? 'thing needs' : 'things need'} a look. Everything else is normal.`
    : 'All clear. Every bird looks normal.';

  // ---------- Live / Data switch ----------
  const tabs = { live: $('tab-live'), data: $('tab-data') };
  const panels = { live: $('panel-live'), data: $('panel-data') };

  function setView(name, focus) {
    Object.keys(tabs).forEach((key) => {
      const on = key === name;
      tabs[key].setAttribute('aria-selected', String(on));
      tabs[key].tabIndex = on ? 0 : -1;
      panels[key].hidden = !on;
    });
    $('main-title').hidden = name !== 'live';
    $('data-title').hidden = name !== 'data';
    if (focus) tabs[name].focus();
    try {
      localStorage.setItem('coophero:view', name);
    } catch {
      /* storage unavailable: ignore */
    }
  }

  Object.entries(tabs).forEach(([name, tab]) => {
    tab.addEventListener('click', () => setView(name));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        setView(name === 'live' ? 'data' : 'live', true);
      }
    });
  });

  let savedView = 'live';
  try {
    savedView = localStorage.getItem('coophero:view') === 'data' ? 'data' : 'live';
  } catch {
    /* ignore */
  }
  setView(savedView);

  // ---------- Camera view ----------
  // Default to the camera with the most urgent open alert.
  const firstAlertCam = open.find((a) => a.severity === 'high')?.camera || open[0]?.camera;
  let focusBird = null;

  function showCamera(camId) {
    const cam = cams.find(camId);
    $('main-title').textContent = `${cam.house} · ${cam.name}`;
    $('stage-caption').textContent = `${cam.house} · ${cam.name} · ${cams.clock()}`;
    $('stage').setAttribute('aria-label', `${cam.house} ${cam.name}: ${cams.summary(camId)}`);
    $('open-live').href = 'live.html?cam=' + encodeURIComponent(camId);
    cams.drawBirds($('boxes'), camId, { focusBird });
  }

  const picker = cams.picker({
    houseEl: $('house-switch'),
    cameraEl: $('cam-switch'),
    current: cams.initialCamera(firstAlertCam),
    onChange: (camId) => {
      focusBird = null;
      renderAlerts();
      showCamera(camId);
    },
  });

  // ---------- Alerts ----------
  const icon = { high: '!', medium: '!', resolved: '✓' };
  const sevLabel = { high: 'High', medium: 'Medium', resolved: 'Fixed' };

  function renderAlerts(selectedId) {
    $('alert-count').textContent = open.length ? `${open.length} open` : 'All clear';
    const list = $('alert-list');
    list.textContent = '';
    data.alerts.forEach((a) => {
      const li = el('li');
      const sevKey = store.isFixed(a) ? 'resolved' : a.severity;
      const btn = el('button', 'alert-item' + (sevKey === 'resolved' ? ' resolved' : ''));
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(a.id === selectedId));
      if (sevKey === 'resolved') btn.disabled = true;

      const sev = el('span', 'sev ' + sevKey, icon[sevKey]);
      sev.setAttribute('aria-hidden', 'true');

      const body = el('span', 'alert-body');
      const top = el('span', 'alert-top');
      top.append(el('span', 'alert-title', a.title), el('span', 'alert-ago', a.ago));
      body.append(
        top,
        el('span', 'alert-meta', `${a.where} · ${a.detail}`),
        el('span', 'tag ' + sevKey, sevLabel[sevKey])
      );
      btn.append(sev, body);

      btn.addEventListener('click', () => {
        setView('live');
        focusBird = a.bird;
        picker.set(a.camera);
        showCamera(a.camera);
        renderAlerts(a.id);
        if (window.matchMedia('(width <= 1100px)').matches) {
          $('stage').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
      li.append(btn);
      list.append(li);
    });
  }

  // ---------- Farm today: the houses' numbers added up ----------
  function renderFarm() {
    const farm = window.CoopFarm;
    const t = farm.totals(cams.houses);
    const missing = t.notLogged.length ? `${t.notLogged.join(', ')} not logged yet` : 'All houses logged';
    const tiles = [
      ['Birds alive', farm.fmt(t.alive), `of ${farm.fmt(t.placed)} placed, ${t.houses} houses`, ''],
      ['Deaths today', farm.fmt(t.deaths), missing, t.notLogged.length ? 'bad' : ''],
      ['Water today', `${farm.fmt(t.water)} L`, 'From the house sensors', ''],
      ['Feed today', `${t.feed} bags`, missing, t.notLogged.length ? 'bad' : ''],
    ];
    if (t.layers) tiles.push(['Eggs today', farm.eggText(t.eggs), 'Crates of 30', '']);
    const wrap = $('farm-stats');
    wrap.textContent = '';
    tiles.forEach(([label, value, note, tone]) => {
      const card = el('div', 'stat');
      card.append(el('div', 'label', label), el('div', 'value', value), el('div', 'note ' + tone, note));
      wrap.append(card);
    });
  }

  // ---------- Data view ----------
  function renderStats() {
    const wrap = $('stats');
    wrap.textContent = '';
    data.stats.forEach((s) => {
      const card = el('div', 'stat');
      card.append(
        el('div', 'label', s.label),
        el('div', 'value', s.value),
        el('div', 'note ' + s.trend, s.note)
      );
      wrap.append(card);
    });
  }

  function renderChart() {
    const svg = $('activity-chart');
    const W = 480;
    const H = 140;
    const pad = 8;
    const pts = data.activity;
    const min = Math.min(...pts) - 5;
    const max = Math.max(...pts) + 5;
    const x = (i) => (i / (pts.length - 1)) * W;
    const y = (v) => pad + (1 - (v - min) / (max - min)) * (H - pad * 2);
    const line = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
    const ns = 'http://www.w3.org/2000/svg';
    svg.textContent = '';
    [0.25, 0.5, 0.75].forEach((f) => {
      const g = document.createElementNS(ns, 'line');
      g.setAttribute('x1', 0);
      g.setAttribute('x2', W);
      g.setAttribute('y1', H * f);
      g.setAttribute('y2', H * f);
      g.setAttribute('stroke', '#eef0ee');
      svg.append(g);
    });
    const area = document.createElementNS(ns, 'path');
    area.setAttribute('d', `${line} L${W} ${H} L0 ${H} Z`);
    area.setAttribute('fill', 'rgb(29 122 71 / 10%)');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', line);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#1d7a47');
    path.setAttribute('stroke-width', '2.5');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(area, path);
  }

  function renderHouses() {
    const colors = { high: '#f29900', medium: '#fbbc04', ok: '#1e8e3e' };
    const tags = { high: ['high', 'Needs a look'], medium: ['medium', 'Watch'], ok: ['resolved', 'Healthy'] };
    const list = $('houses');
    list.textContent = '';
    data.houses.forEach((h) => {
      const li = el('li');
      const top = el('div', 'house-top');
      top.append(el('span', '', h.name), el('span', 'tag ' + tags[h.status][0], tags[h.status][1]));
      const bar = el('div', 'bar');
      const fill = el('i');
      fill.style.width = h.activity + '%';
      fill.style.background = colors[h.status];
      bar.append(fill);
      li.append(top, bar, el('small', '', `Activity ${h.activity}% · ${h.note}`));
      list.append(li);
    });
  }

  showCamera(picker.get());
  renderAlerts();
  renderFarm();
  renderStats();
  renderChart();
  renderHouses();
  setInterval(() => {
    const cam = cams.find(picker.get());
    $('stage-caption').textContent = `${cam.house} · ${cam.name} · ${cams.clock()}`;
  }, 30000);
})();
