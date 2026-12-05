// Alert state shared by Overview, Houses and Alerts. An alert is New until
// someone marks it fixed. Fixes are kept in this browser and copied to the
// farm's database by sync.js. Exposes window.CoopAlerts.
(function () {
  const data = window.COOPHERO_DEMO;
  const KEY = window.CoopShell.key('fixed');

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  }

  let saved = load();
  const cameraOf = (a) => data.cameras.find((c) => c.id === a.camera);

  const fixedInfo = (a) => saved[a.id] || a.fixed || null;
  const isFixed = (a) => Boolean(fixedInfo(a));
  const all = () => data.alerts;
  const get = (id) => data.alerts.find((a) => a.id === id);
  const houseOf = (a) => cameraOf(a)?.house || '';
  const open = () => data.alerts.filter((a) => !isFixed(a));
  const fixed = () => data.alerts.filter(isFixed);
  const openIn = (house) => open().filter((a) => houseOf(a) === house);

  function fix(id, by) {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    saved = { ...load(), [id]: { by: by || window.CoopShell.who || 'you', at: now } };
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
      window.CoopSync?.changed();
    } catch {
      /* storage unavailable: the fix lasts until the page reloads */
    }
    return saved[id];
  }

  window.CoopAlerts = { all, get, open, fixed, openIn, isFixed, fixedInfo, houseOf, fix };
})();
