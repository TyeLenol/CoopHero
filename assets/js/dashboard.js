// Dashboard: sign-in guard, account menu, Live/Data switch, cameras and alerts.
(function () {
  const { client, configured, requireSession } = window.CoopAuth;
  const data = window.COOPHERO_DEMO;

  if (!configured || !client) {
    window.location.replace('login.html');
    return;
  }

  const $ = (id) => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  // ---------- Auth ----------
  let leaving = false;
  function toLogin() {
    if (leaving) return;
    leaving = true;
    window.location.replace('login.html');
  }

  client.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') toLogin();
  });

  requireSession().then((session) => {
    if (!session) return;
    const email = session.user.email || '';
    $('account-button').textContent = email.charAt(0).toUpperCase() || '?';
    $('account-button').setAttribute('aria-label', 'Account: ' + email);
    $('menu-email').textContent = email;
    document.body.hidden = false;
  });

  // ---------- Toast ----------
  let toastTimer;
  function toast(message) {
    const t = $('toast');
    t.textContent = message;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      t.hidden = true;
    }, 2400);
  }

  // ---------- Account menu ----------
  const menuButton = $('account-button');
  const menu = $('account-menu');
  const items = () => [...menu.querySelectorAll('[role="menuitem"]')];

  function openMenu() {
    menu.hidden = false;
    menuButton.setAttribute('aria-expanded', 'true');
    items()[0].focus();
  }

  function closeMenu(returnFocus) {
    if (menu.hidden) return;
    menu.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    if (returnFocus) menuButton.focus();
  }

  menuButton.addEventListener('click', () => {
    if (menu.hidden) openMenu();
    else closeMenu(true);
  });

  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && e.target !== menuButton) closeMenu(false);
  });

  menu.addEventListener('keydown', (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    if (e.key === 'Escape') closeMenu(true);
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      list[(i + 1) % list.length].focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      list[(i - 1 + list.length) % list.length].focus();
    } else if (e.key === 'Tab') closeMenu(false);
  });

  menu.addEventListener('click', async (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'settings') {
      closeMenu(true);
      toast('Account settings are coming soon.');
    } else if (action === 'sign-out') {
      await client.auth.signOut();
      toLogin();
    }
  });

  document.querySelectorAll('[aria-disabled="true"]').forEach((link) => {
    link.addEventListener('click', () => toast(link.textContent.trim() + ' is coming soon.'));
  });

  // ---------- Header ----------
  const hour = new Date().getHours();
  $('greeting').textContent =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const open = data.alerts.filter((a) => a.severity !== 'resolved');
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

  // ---------- Cameras ----------
  const rank = { ok: 0, watch: 1, alert: 2 };
  const worst = (birds) =>
    birds.reduce((w, b) => (rank[b.status] > rank[w] ? b.status : w), 'ok');
  let currentCam = data.cameras[0].id;

  function clock() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function renderCameraChips() {
    const wrap = $('cam-switch');
    wrap.textContent = '';
    data.cameras.forEach((cam) => {
      const chip = el('button', 'chip');
      chip.type = 'button';
      chip.setAttribute('aria-pressed', String(cam.id === currentCam));
      const pip = el('span', 'pip ' + worst(data.birds[cam.id] || []));
      pip.setAttribute('aria-hidden', 'true');
      chip.append(pip, document.createTextNode(`${cam.house.replace('House ', '')} · ${cam.name.replace('Camera ', 'Cam ')}`));
      chip.title = `${cam.house} · ${cam.name}`;
      chip.addEventListener('click', () => showCamera(cam.id));
      wrap.append(chip);
    });
  }

  function showCamera(camId, focusBird) {
    currentCam = camId;
    const cam = data.cameras.find((c) => c.id === camId);
    const birds = data.birds[camId] || [];
    $('main-title').textContent = `${cam.house} · ${cam.name}`;
    $('stage-caption').textContent = `${cam.house} · ${cam.name} · ${clock()}`;
    $('stage').setAttribute(
      'aria-label',
      `${cam.house} ${cam.name}: ${birds.length} birds detected, ` +
        `${birds.filter((b) => b.status !== 'ok').length} flagged`
    );

    const boxes = $('boxes');
    boxes.textContent = '';
    birds.forEach((b) => {
      const box = el('div', 'bird ' + b.status);
      box.style.left = b.x + '%';
      box.style.top = b.y + '%';
      box.style.width = b.w + '%';
      box.style.height = b.h + '%';
      box.append(el('span', '', `#${String(b.id).padStart(2, '0')} · ${b.label}`));
      if (b.x + b.w > 70) box.classList.add('edge-right'); // keep the label inside the frame
      if (b.id === focusBird) box.classList.add('focus');
      boxes.append(box);
    });
    renderCameraChips();
  }

  // ---------- Alerts ----------
  const icon = { high: '!', medium: '!', resolved: '✓' };
  const sevLabel = { high: 'High', medium: 'Medium', resolved: 'Resolved' };

  function renderAlerts(selectedId) {
    $('alert-count').textContent = open.length ? `${open.length} open` : 'All clear';
    const list = $('alert-list');
    list.textContent = '';
    data.alerts.forEach((a) => {
      const li = el('li');
      const btn = el('button', 'alert-item' + (a.severity === 'resolved' ? ' resolved' : ''));
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(a.id === selectedId));
      if (a.severity === 'resolved') btn.disabled = true;

      const sev = el('span', 'sev ' + a.severity, icon[a.severity]);
      sev.setAttribute('aria-hidden', 'true');

      const body = el('span', 'alert-body');
      const top = el('span', 'alert-top');
      top.append(el('span', 'alert-title', a.title), el('span', 'alert-ago', a.ago));
      body.append(
        top,
        el('span', 'alert-meta', `${a.where} · ${a.detail}`),
        el('span', 'tag ' + a.severity, sevLabel[a.severity])
      );
      btn.append(sev, body);

      btn.addEventListener('click', () => {
        setView('live');
        showCamera(a.camera, a.bird);
        renderAlerts(a.id);
        if (window.matchMedia('(width <= 1100px)').matches) {
          $('stage').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
      li.append(btn);
      list.append(li);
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

  showCamera(currentCam);
  renderAlerts();
  renderStats();
  renderChart();
  renderHouses();
  setInterval(() => {
    const cam = data.cameras.find((c) => c.id === currentCam);
    $('stage-caption').textContent = `${cam.house} · ${cam.name} · ${clock()}`;
  }, 30000);
})();
