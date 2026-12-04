// Live page: one large camera view with a house switcher and a camera list.
(function () {
  const { $, el, ok } = window.CoopShell;
  const cams = window.CoopCams;
  if (!ok) return;

  const stage = $('stage');

  // ---------- Detections on/off ----------
  const toggle = $('toggle-boxes');
  try {
    toggle.checked = localStorage.getItem('coophero:detections') !== 'off';
  } catch {
    /* storage unavailable */
  }
  function applyToggle() {
    document.body.classList.toggle('hide-boxes', !toggle.checked);
    try {
      localStorage.setItem('coophero:detections', toggle.checked ? 'on' : 'off');
    } catch {
      /* storage unavailable */
    }
  }
  toggle.addEventListener('change', applyToggle);
  applyToggle();

  // ---------- Full screen ----------
  const fsButton = $('fullscreen');
  if (!stage.requestFullscreen) fsButton.hidden = true;
  fsButton.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else stage.requestFullscreen().catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => {
    const on = document.fullscreenElement === stage;
    fsButton.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    fsButton.title = on ? 'Exit full screen' : 'Full screen';
  });

  // ---------- Camera view ----------
  function caption(camId) {
    const cam = cams.find(camId);
    $('stage-caption').textContent = `${cam.house} · ${cam.name} · ${cams.clock()}`;
  }

  function show(camId) {
    const cam = cams.find(camId);
    $('cam-title').textContent = `${cam.house} · ${cam.name}`;
    $('cam-summary').textContent = cams.summary(camId);
    stage.setAttribute('aria-label', `${cam.house} ${cam.name}: ${cams.summary(camId)}`);
    caption(camId);
    cams.drawBirds($('boxes'), camId);
    renderList(camId);
    const url = new URL(window.location.href);
    url.searchParams.set('cam', camId);
    window.history.replaceState(null, '', url);
  }

  // Thumbnails of every camera in the current house: this is the camera switcher.
  function renderList(camId) {
    const house = cams.find(camId).house;
    $('cam-list-title').textContent = `Cameras in ${house}`;
    const list = $('cam-list');
    list.textContent = '';
    cams.camerasIn(house).forEach((cam) => {
      const li = el('li');
      const btn = el('button', 'cam-thumb');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(cam.id === camId));

      const mini = el('div', 'stage mini');
      mini.setAttribute('aria-hidden', 'true');
      const floor = el('div', 'stage-floor');
      const boxes = el('div');
      cams.drawBirds(boxes, cam.id, { labels: false });
      mini.append(floor, boxes);

      const text = el('span', 'thumb-text');
      const name = el('span', 'thumb-name');
      name.append(cams.pip(cams.cameraStatus(cam.id)), document.createTextNode(cam.name));
      text.append(name, el('span', 'thumb-meta', cams.summary(cam.id)));

      btn.append(mini, text);
      btn.addEventListener('click', () => {
        if (cam.id !== picker.get()) picker.select(cam.id);
      });
      li.append(btn);
      list.append(li);
    });
  }

  const picker = cams.picker({
    houseEl: $('house-switch'),
    current: cams.initialCamera(),
    onChange: show,
  });

  show(picker.get());
  setInterval(() => caption(picker.get()), 30000);
})();
