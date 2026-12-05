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

  // severity: high | medium | resolved
  alerts: [
    { id: 'a1', severity: 'high', title: 'Bird #18 hasn’t moved', where: 'House A · Pen 3', detail: 'Still for 2h 10m', ago: '2m ago', camera: 'A2', bird: 18 },
    { id: 'a2', severity: 'medium', title: 'Bird #21 low feeding', where: 'House A · Pen 2', detail: '4 feeder visits today vs 11 avg', ago: '18m ago', camera: 'A2', bird: 21 },
    { id: 'a3', severity: 'medium', title: 'Huddling near wall', where: 'House B · Pen 1', detail: '3 birds grouped for 40m', ago: '41m ago', camera: 'B1', bird: 51 },
    { id: 'a4', severity: 'resolved', title: 'Bird #05 checked', where: 'House A · Pen 1', detail: 'False alarm', ago: '1h ago', camera: 'A1', bird: null },
  ],

  // Numbers for the Overview page. A sample farm at 11:10 on flock day 24.
  // Birds, deaths and feeding come from the cameras; temperature and water
  // from house sensors. Hourly arrays start at 00:00.
  overview: {
    updated: '11:10',
    hour: 11,
    placed: 1260,
    alive: 1248,
    aliveTrend: [1260, 1258, 1257, 1257, 1256, 1253, 1249, 1248],
    deathsToday: 1,
    deaths7: [2, 1, 0, 1, 3, 1, 1],
    deathLimit: 1, // % per week before it counts as a problem
    target: [22, 26], // °C for birds this age
    temp: [25.1, 24.8, 24.6, 24.4, 24.3, 24.2, 24.6, 25.3, 26.0, 26.7, 27.2, 27.6],
    tempHottest: [25.6, 25.3, 25.0, 24.9, 24.8, 24.8, 25.2, 26.1, 27.1, 27.9, 28.6, 29.1],
    hottest: 'House A',
    // % of birds at the feeders each hour, and what is normal for day 24.
    feed: [6, 5, 5, 4, 5, 8, 22, 34, 38, 33, 30, 28],
    feedNormal: [6, 5, 5, 5, 6, 9, 24, 36, 40, 37, 33, 30, 30, 31, 32, 33, 35, 38, 36, 30, 22, 14, 9, 7],
    feedPct: 92,
    water: [12, 10, 9, 8, 8, 10, 14, 17, 19, 20, 21, 20],
    waterExpected: 175,
    alertsByHour: [0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3],
    houses: {
      'House A': { deaths: 1, temp: 29.1, feed: 81, water: 39 },
      'House B': { deaths: 0, temp: 26.3, feed: 96, water: 42 },
      'House C': { deaths: 0, temp: 27.6, feed: 95, water: 41 },
      'House D': { deaths: 0, temp: 27.4, feed: 98, water: 46 },
    },
    resolved: [{ text: 'Bird #05 in House A, false alarm', time: '10:02' }],
  },

  // Per-house details for the Houses pages. The status itself is worked out
  // from the cameras (see houses.js); this holds the words around it.
  houseInfo: {
    'House A': {
      birds: 313,
      day: 24,
      days: 42,
      since: '08:30',
      spot: 'Pen 3',
      camera: 'A2',
      bird: 18,
      headline: 'One bird hasn’t moved for 2 hours, and the others are moving much less than normal.',
      detail: 'One bird hasn’t moved for 2 hours (marked in red on the camera). The other birds are moving much less than normal for this time of day.',
      steps: ['Check the drinkers have water.', 'Check it isn’t too hot. Open the curtains if it is.', 'Look at the bird marked in red. Remove it if it is dead.'],
      checking: 'Nobody is checking yet.',
      today: [
        { label: 'Moving', value: 'Much less than normal', status: 'act' },
        { label: 'Eating', value: 'A bit less at the back feeders', status: 'watch' },
        { label: 'Bunching together', value: 'None', status: 'ok' },
        { label: 'Dead birds seen by camera', value: '1 today', status: 'act' },
      ],
    },
    'House B': {
      birds: 298,
      day: 24,
      days: 42,
      since: '09:55',
      spot: 'Pen 1',
      camera: 'B1',
      bird: 51,
      headline: 'A few birds are bunched by the west wall.',
      note: 'Could be cold air. Keep an eye on it.',
      detail: 'Three birds have stayed bunched together by the west wall for 40 minutes (marked in yellow on the camera).',
      steps: ['Check for cold air coming in by the west wall.', 'Check the brooder or heater in that corner is working.'],
      today: [
        { label: 'Moving', value: 'Normal', status: 'ok' },
        { label: 'Eating', value: 'Normal', status: 'ok' },
        { label: 'Bunching together', value: 'By the west wall, 40 min', status: 'watch' },
        { label: 'Dead birds seen by camera', value: 'None', status: 'ok' },
      ],
    },
    'House C': {
      birds: 305,
      day: 24,
      days: 42,
      since: '07:55',
      spot: 'Camera 2',
      headline: 'Camera 2 stopped sending pictures.',
      note: 'Half of House C isn’t being watched since 07:55.',
      detail: 'Camera 2 hasn’t sent a picture since 07:55, so half of House C isn’t being watched. The birds Camera 1 can see look normal.',
      steps: ['Check the camera’s plug and power.', 'Check the Wi‑Fi box is switched on.'],
      today: [
        { label: 'Moving', value: 'Normal (Camera 1 only)', status: 'ok' },
        { label: 'Eating', value: 'Normal (Camera 1 only)', status: 'ok' },
        { label: 'Bunching together', value: 'None', status: 'ok' },
        { label: 'Dead birds seen by camera', value: 'None', status: 'ok' },
      ],
    },
    'House D': {
      birds: 332,
      day: 24,
      days: 42,
      headline: 'All good.',
      note: 'Birds are eating, drinking and moving normally.',
      today: [
        { label: 'Moving', value: 'Normal', status: 'ok' },
        { label: 'Eating', value: 'Normal', status: 'ok' },
        { label: 'Bunching together', value: 'None', status: 'ok' },
        { label: 'Dead birds seen by camera', value: 'None', status: 'ok' },
      ],
    },
  },
};
