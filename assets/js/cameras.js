// Shared camera helpers: statuses, drawing bird boxes, and the house +
// camera switcher used on Overview and Live. Exposes window.CoopCams.
(function () {
  const data = window.COOPHERO_DEMO;
  const { el } = window.CoopShell;

  // A dead camera outranks 'watch' (same order as the Houses page: act, no data, watch).
  const rank = { ok: 0, watch: 1, off: 2, alert: 3 };
  const worst = (statuses) => statuses.reduce((w, s) => (rank[s] > rank[w] ? s : w), 'ok');

  // An offline camera sends no picture, so it has no birds to show.
  const birdsOf = (camId) => (data.cameras.find((c) => c.id === camId)?.offline ? [] : data.birds[camId] || []);
  const find = (camId) => data.cameras.find((c) => c.id === camId);
  const houses = Object.keys(data.flocks); // a new house may have no cameras yet
  const camerasIn = (house) => data.cameras.filter((c) => c.house === house);
  const cameraStatus = (camId) => (find(camId)?.offline ? 'off' : worst(birdsOf(camId).map((b) => b.status)));
  const houseStatus = (house) => worst(camerasIn(house).map((c) => cameraStatus(c.id)));
  const statusWord = { ok: 'all normal', watch: 'something to watch', off: 'a camera is offline', alert: 'needs a look' };

  const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  function summary(camId) {
    const cam = find(camId);
    if (cam?.offline) return `No picture since ${cam.offline}`;
    const birds = birdsOf(camId);
    const alerts = birds.filter((b) => b.status === 'alert').length;
    const watch = birds.filter((b) => b.status === 'watch').length;
    const parts = [`${birds.length} ${birds.length === 1 ? 'bird' : 'birds'}`];
    if (alerts) parts.push(`${alerts} alert`);
    if (watch) parts.push(`${watch} to watch`);
    return parts.join(' · ');
  }

  // Draw a camera's bird boxes into `container` (positions are % of the frame).
  function drawBirds(container, camId, { focusBird = null, labels = true } = {}) {
    container.textContent = '';
    const cam = find(camId);
    if (cam?.offline) {
      const off = el('div', 'cam-offline');
      off.append(el('strong', '', 'No picture'), el('span', '', `${cam.name} hasn’t sent a picture since ${cam.offline}.`));
      if (labels) off.append(el('span', '', 'Check its power and the Wi‑Fi box.'));
      container.append(off);
      return;
    }
    birdsOf(camId).forEach((b) => {
      const box = el('div', 'bird ' + b.status);
      box.style.left = b.x + '%';
      box.style.top = b.y + '%';
      box.style.width = b.w + '%';
      box.style.height = b.h + '%';
      if (labels) box.append(el('span', '', `#${String(b.id).padStart(2, '0')} · ${b.label}`));
      if (b.x + b.w > 70) box.classList.add('edge-right'); // keep the label inside the frame
      if (b.id === focusBird) box.classList.add('focus');
      container.append(box);
    });
  }

  function pip(status) {
    const dot = el('span', 'pip ' + status);
    dot.setAttribute('aria-hidden', 'true');
    return dot;
  }

  // Which camera to open: ?cam= in the URL, then the last one viewed, then the fallback.
  const KEY = 'coophero:camera';
  function initialCamera(fallback) {
    const fromUrl = new URLSearchParams(window.location.search).get('cam');
    if (fromUrl && find(fromUrl)) return fromUrl;
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && find(saved)) return saved;
    } catch {
      /* storage unavailable */
    }
    return fallback && find(fallback) ? fallback : data.cameras[0].id;
  }

  function remember(camId) {
    try {
      localStorage.setItem(KEY, camId);
    } catch {
      /* storage unavailable */
    }
  }

  // House switcher (segmented buttons) + optional camera chips.
  // onChange(camId) runs whenever the user picks a house or a camera.
  function picker({ houseEl, cameraEl, current, onChange }) {
    let cur = current;

    function select(camId) {
      cur = camId;
      remember(camId);
      render();
      onChange(camId);
    }

    function render() {
      const curHouse = find(cur).house;

      houseEl.textContent = '';
      houses.forEach((house) => {
        const btn = el('button', 'seg-btn');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(house === curHouse));
        btn.title = `${house}: ${statusWord[houseStatus(house)]}`;
        btn.append(pip(houseStatus(house)), document.createTextNode(house));
        btn.addEventListener('click', () => {
          if (house !== curHouse) select(camerasIn(house)[0].id);
        });
        houseEl.append(btn);
      });

      if (!cameraEl) return;
      cameraEl.textContent = '';
      camerasIn(curHouse).forEach((cam) => {
        const chip = el('button', 'chip');
        chip.type = 'button';
        chip.setAttribute('aria-pressed', String(cam.id === cur));
        chip.title = `${cam.house} · ${cam.name}: ${summary(cam.id)}`;
        chip.append(pip(cameraStatus(cam.id)), document.createTextNode(cam.name));
        chip.addEventListener('click', () => {
          if (cam.id !== cur) select(cam.id);
        });
        cameraEl.append(chip);
      });
    }

    remember(cur);
    render();
    return {
      set(camId) {
        cur = camId;
        remember(camId);
        render();
      },
      get: () => cur,
      select,
    };
  }

  window.CoopCams = {
    data,
    houses,
    find,
    birdsOf,
    camerasIn,
    cameraStatus,
    houseStatus,
    summary,
    clock,
    drawBirds,
    pip,
    initialCamera,
    remember,
    picker,
  };
})();
