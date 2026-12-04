// Demo data for the dashboard. Replace with real detection output later
// (same shape), e.g. a JSON file written by the YOLO tracking script.
window.COOPHERO_DEMO = {
  cameras: [
    { id: 'A1', house: 'House A', name: 'Camera 1' },
    { id: 'A2', house: 'House A', name: 'Camera 2' },
    { id: 'B1', house: 'House B', name: 'Camera 1' },
    { id: 'B2', house: 'House B', name: 'Camera 2' },
    { id: 'C1', house: 'House C', name: 'Camera 1' },
    { id: 'C2', house: 'House C', name: 'Camera 2' },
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

  stats: [
    { label: 'Birds tracked', value: '1,248', note: 'Across 8 cameras', trend: 'good' },
    { label: 'Open alerts', value: '3', note: '1 high since 14:30', trend: 'bad' },
    { label: 'Flock activity', value: '86%', note: '+2% vs yesterday', trend: 'good' },
    { label: 'Avg response time', value: '12m', note: '4m faster than last week', trend: 'good' },
  ],

  // Flock activity % over the last 24h, one point per hour.
  activity: [72, 70, 68, 66, 65, 67, 74, 82, 88, 90, 89, 87, 85, 86, 88, 87, 84, 83, 85, 86, 84, 80, 76, 74],

  houses: [
    { name: 'House A', activity: 78, status: 'high', note: '2 open alerts' },
    { name: 'House B', activity: 84, status: 'medium', note: '1 open alert' },
    { name: 'House C', activity: 93, status: 'ok', note: 'No alerts' },
    { name: 'House D', activity: 91, status: 'ok', note: 'No alerts' },
  ],
};
