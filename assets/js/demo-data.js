// Demo data for the dashboard. Replace with real detection output later
// (same shape), e.g. a JSON file written by the YOLO tracking script.
window.COOPHERO_DEMO = {
  cameras: [
    { id: 'A1', house: 'House A', name: 'Camera 1' },
    { id: 'A2', house: 'House A', name: 'Camera 2' },
    { id: 'B1', house: 'House B', name: 'Camera 1' },
    { id: 'B2', house: 'House B', name: 'Camera 2' },
    { id: 'C1', house: 'House C', name: 'Camera 1' },
    { id: 'C2', house: 'House C', name: 'Camera 2', offline: '07:55' },
    { id: 'D1', house: 'House D', name: 'Camera 1' },
    { id: 'D2', house: 'House D', name: 'Camera 2' },
  ],

  // Birds currently visible per camera. x, y, w, h are % of the frame.
  // status: ok | watch | alert
  birds: {
    A2: [
      { id: 12, x: 12, y: 30, w: 9, h: 16, status: 'ok', label: 'active' },
      { id: 7, x: 30, y: 55, w: 10, h: 17, status: 'ok', label: 'active' },
      { id: 21, x: 52, y: 28, w: 9, h: 15, status: 'watch', label: 'low feeding' },
      { id: 3, x: 66, y: 60, w: 10, h: 17, status: 'ok', label: 'active' },
      { id: 18, x: 82, y: 38, w: 9, h: 16, status: 'alert', label: 'still 2h 10m' },
      { id: 9, x: 44, y: 72, w: 9, h: 15, status: 'ok', label: 'active' },
    ],
    A1: [
      { id: 31, x: 20, y: 40, w: 10, h: 17, status: 'ok', label: 'active' },
      { id: 34, x: 48, y: 52, w: 10, h: 17, status: 'ok', label: 'active' },
      { id: 40, x: 70, y: 30, w: 9, h: 16, status: 'ok', label: 'active' },
    ],
    B1: [
      { id: 51, x: 10, y: 50, w: 9, h: 15, status: 'watch', label: 'huddling' },
      { id: 52, x: 17, y: 56, w: 9, h: 15, status: 'watch', label: 'huddling' },
      { id: 53, x: 12, y: 66, w: 9, h: 15, status: 'watch', label: 'huddling' },
      { id: 60, x: 62, y: 40, w: 10, h: 17, status: 'ok', label: 'active' },
    ],
    B2: [
      { id: 71, x: 35, y: 35, w: 10, h: 17, status: 'ok', label: 'active' },
      { id: 75, x: 60, y: 58, w: 10, h: 17, status: 'ok', label: 'active' },
    ],
    C1: [
      { id: 81, x: 16, y: 34, w: 9, h: 16, status: 'ok', label: 'active' },
      { id: 84, x: 40, y: 60, w: 10, h: 17, status: 'ok', label: 'feeding' },
      { id: 88, x: 64, y: 36, w: 9, h: 16, status: 'ok', label: 'active' },
    ],
    C2: [
      { id: 92, x: 26, y: 48, w: 10, h: 17, status: 'ok', label: 'active' },
      { id: 95, x: 55, y: 30, w: 9, h: 16, status: 'ok', label: 'drinking' },
    ],
    D1: [
      { id: 102, x: 22, y: 56, w: 10, h: 17, status: 'ok', label: 'active' },
      { id: 104, x: 50, y: 40, w: 9, h: 16, status: 'ok', label: 'active' },
      { id: 109, x: 74, y: 58, w: 10, h: 17, status: 'ok', label: 'feeding' },
    ],
    D2: [
      { id: 111, x: 38, y: 42, w: 10, h: 17, status: 'ok', label: 'active' },
    ],
  },

  // severity: high | medium | resolved. kind: act | watch | nodata (what the
  // farmer sees). fixed: who marked it fixed and when; fixes made in the app
  // are kept in the browser by alerts-store.js.
  alerts: [
    {
      id: 'a1', severity: 'high', kind: 'act', title: 'Bird #18 hasn’t moved', where: 'House A · Pen 3', detail: 'Still for 2h 10m', ago: '2m ago', camera: 'A2', bird: 18, started: '08:30',
      headline: 'One bird hasn’t moved for 2 hours.',
      explain: 'Bird #18 (marked in red on the camera) hasn’t moved since 08:30. The other birds in House A are moving less than normal too.',
      steps: ['Check the drinkers have water.', 'Check it isn’t too hot. Open the curtains if it is.', 'Look at bird #18. Remove it if it is dead.'],
    },
    {
      id: 'a5', severity: 'medium', kind: 'nodata', title: 'Camera 2 stopped sending pictures', where: 'House C', detail: 'No picture since 07:55', ago: '2h ago', camera: 'C2', bird: null, started: '07:55',
      headline: 'Camera 2 in House C stopped sending pictures.',
      explain: 'Camera 2 hasn’t sent a picture since 07:55, so half of House C isn’t being watched.',
      steps: ['Check the camera’s plug and power.', 'Check the Wi‑Fi box is switched on.'],
    },
    {
      id: 'a2', severity: 'medium', kind: 'watch', title: 'Bird #21 low feeding', where: 'House A · Pen 2', detail: '4 feeder visits today vs 11 avg', ago: '18m ago', camera: 'A2', bird: 21, started: '09:10',
      headline: 'One bird is eating much less than the others.',
      explain: 'Bird #21 (marked in yellow on the camera) has been to the feeder 4 times today. Birds here usually go about 11 times by now.',
      steps: ['Check the feeders in Pen 2 have feed.', 'Look at bird #21 for closed eyes, droopy wings or runny droppings.', 'If it looks sick, move it to a separate pen.'],
    },
    {
      id: 'a3', severity: 'medium', kind: 'watch', title: 'Huddling near wall', where: 'House B · Pen 1', detail: '3 birds grouped for 40m', ago: '41m ago', camera: 'B1', bird: 51, started: '09:55',
      headline: 'Three birds are bunched by the west wall.',
      explain: 'Three birds (marked in yellow on the camera) have stayed bunched together by the west wall for 40 minutes. Birds bunch up when they are cold.',
      steps: ['Check for cold air coming in by the west wall.', 'Check the heater in that corner is working.'],
    },
    {
      id: 'a4', severity: 'resolved', kind: 'watch', title: 'Bird #05 checked', where: 'House A · Pen 1', detail: 'False alarm', ago: '1h ago', camera: 'A1', bird: null, started: '07:20',
      headline: 'One bird looked still for 30 minutes.',
      explain: 'Bird #05 looked still for 30 minutes. It was resting.',
      steps: ['Look at bird #05.'],
      fixed: { by: 'Owner', at: '07:45' },
    },
  ],

  // Today, hour by hour, for the Overview charts (00:00 to 11:00; the demo
  // farm is "now" at 11:10). Temperatures come from the house sensors and
  // match flocks.tMax / hot below; feeding is the share of birds the
  // cameras see at the feeders, and what is normal for the hour.
  overview: {
    updated: '11:10',
    hour: 11,
    hotLine: 30, // °C: above this, birds start to suffer (farm.js counts hours over it)
    tempAvg: [26.6, 26.3, 26.1, 25.9, 25.8, 26.0, 27.0, 28.0, 29.0, 30.0, 30.9, 31.5],
    tempHottest: [27.8, 27.4, 27.1, 26.9, 26.8, 27.0, 30.4, 31.2, 32.1, 33.0, 33.6, 34.0],
    hottest: 'House A',
    feed: [6, 5, 5, 4, 5, 8, 22, 34, 38, 33, 30, 28],
    feedNormal: [6, 5, 5, 5, 6, 9, 24, 36, 40, 37, 33, 30, 30, 31, 32, 33, 35, 38, 36, 30, 22, 14, 9, 7],
    alertsByHour: [0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 4],
  },

  // Each house's flock and its last 7 days, oldest first (the last entry is
  // today). deaths, feed (50 kg bags) and eggs come from the attendant's
  // daily log: null = not logged yet. water (litres), tMax (deg C) and hot
  // (hours above 30 deg C) come from the house sensor. activity is the
  // camera's movement today vs this house's normal for the hour, in %.
  // deadBefore: deaths before these 7 days. See farm.js for what is normal.
  flocks: {
    'House A': {
      type: 'broiler', breed: 'Cobb 500', placed: 1500, deadBefore: 12, day: 24, days: 42,
      deaths: [1, 0, 1, 1, 0, 1, 4],
      feed: [3.5, 3.6, 3.7, 3.8, 3.9, 4, 3.1],
      water: [292, 300, 306, 314, 318, 324, 228],
      tMax: [31, 30, 32, 31, 31, 32, 34],
      hot: [2, 0, 3, 2, 2, 3, 6],
      activity: -35,
      logged: { by: 'Kofi', at: '07:40' },
    },
    'House B': {
      type: 'broiler', breed: 'Cobb 500', placed: 1500, deadBefore: 15, day: 24, days: 42,
      deaths: [1, 1, 0, 1, 0, 1, 1],
      feed: [3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.9],
      water: [288, 296, 302, 310, 316, 320, 326],
      tMax: [30, 30, 31, 30, 31, 31, 31],
      hot: [0, 0, 1, 0, 1, 1, 1],
      activity: -6,
      logged: { by: 'Kofi', at: '07:55' },
    },
    'House C': {
      type: 'broiler', breed: 'Cobb 500', placed: 1500, deadBefore: 9, day: 10, days: 42,
      deaths: [3, 2, 1, 1, 0, 1, null],
      feed: [0.9, 1, 1.1, 1.2, 1.3, 1.4, null],
      water: [96, 104, 112, 120, 128, 136, 141],
      tMax: [31, 31, 32, 31, 30, 31, 31],
      hot: [1, 1, 2, 1, 0, 1, 1],
      activity: 2,
      logged: null,
    },
    'House D': {
      type: 'layer', breed: 'Hy-Line Brown', placed: 1200, deadBefore: 9, week: 31,
      deaths: [0, 0, 1, 0, 0, 0, 0],
      feed: [2.8, 2.8, 2.8, 2.7, 2.8, 2.8, 2.8],
      eggs: [1118, 1124, 1121, 1115, 1126, 1120, 1124],
      water: [262, 258, 266, 260, 264, 262, 268],
      tMax: [30, 30, 31, 30, 30, 31, 30],
      hot: [0, 0, 1, 0, 0, 1, 0],
      activity: 1,
      logged: { by: 'Ama', at: '08:10' },
    },
  },

  // Per-house details for the Houses pages. The status itself is worked out
  // from the cameras (see houses.js); this holds the words around it.
  houseInfo: {
    'House A': {
      since: '08:30',
      camera: 'A2',
      bird: 18,
      headline: 'Birds are drinking and moving much less than normal, and 4 died today.',
      detail: 'The birds drank 30% less water than usual and are moving much less than normal for this time of day. 4 birds died today, and one bird hasn’t moved for 2 hours (marked in red on the camera). It reached 34 °C. This often means the drinkers aren’t working or the house is too hot.',
      steps: ['Check the drinkers have water.', 'Check it isn’t too hot. Open the curtains if it is.', 'Look at the bird marked in red. Remove it if it is dead.'],
    },
    'House B': {
      since: '09:55',
      camera: 'B1',
      bird: 51,
      headline: 'A few birds are bunched by the west wall.',
      note: 'Could be cold air. Keep an eye on it.',
      detail: 'Three birds have stayed bunched together by the west wall for 40 minutes (marked in yellow on the camera).',
      steps: ['Check for cold air coming in by the west wall.', 'Check the brooder or heater in that corner is working.'],
    },
    'House C': {
      since: '07:55',
      headline: 'Camera 2 stopped sending pictures.',
      note: 'Half of House C isn’t being watched since 07:55.',
      detail: 'Camera 2 hasn’t sent a picture since 07:55, so half of House C isn’t being watched. The birds Camera 1 can see look normal.',
      steps: ['Check the camera’s plug and power.', 'Check the Wi‑Fi box is switched on.'],
    },
    'House D': {
      headline: 'All good.',
      note: 'Birds are eating, drinking and moving normally.',
    },
  },
};

// The farmer's own houses from Settings (settings.html > Houses and flocks),
// applied before any page reads the data: renamed, removed, added, or
// switched between broilers and layers. Saved as settings.flocks, keyed by
// the house's first name ("House A") or "new-…" for a house added there.
(function () {
  let own;
  try {
    own = (JSON.parse(localStorage.getItem(window.CoopShell.key('settings'))) || {}).flocks || {};
  } catch {
    return;
  }
  let d = window.COOPHERO_DEMO;
  const empty = () => Array(7).fill(null);
  Object.entries(own).forEach(([id, s]) => {
    if (s.removed) {
      const cams = d.cameras.filter((c) => c.house === id).map((c) => c.id);
      d.cameras = d.cameras.filter((c) => c.house !== id);
      d.alerts = d.alerts.filter((a) => !cams.includes(a.camera));
      delete d.flocks[id];
      delete d.houseInfo[id];
      return;
    }
    // A new house has no cameras or sensors yet: only what gets logged.
    const f = d.flocks[id] || (d.flocks[id] = {
      type: 'broiler', deadBefore: 0, days: 42, deaths: empty(), feed: empty(), water: empty(),
      tMax: empty(), hot: empty(), activity: null, logged: null, added: true,
    });
    if (s.type) f.type = s.type;
    if (s.breed) f.breed = s.breed;
    if (Number(s.placed) > 0) f.placed = Number(s.placed);
    if (Number(s.days) > 0) f.days = Number(s.days);
    const age = Number(s.age) > 0 ? Number(s.age) : null;
    if (f.type === 'layer') {
      f.week = age || f.week || 20;
      f.eggs = f.eggs || empty();
      delete f.day;
    } else {
      f.day = age || f.day || 1;
      delete f.eggs;
      delete f.week;
    }
  });
  // Renames last: swap the old name for the new one everywhere it is written.
  Object.entries(own).forEach(([id, s]) => {
    const name = (s.name || '').trim();
    if (s.removed || !name || name === id || !d.flocks[id]) return;
    d = JSON.parse(JSON.stringify(d).split(JSON.stringify(id).slice(1, -1)).join(JSON.stringify(name).slice(1, -1)));
  });
  window.COOPHERO_DEMO = d;
})();
