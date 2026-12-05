// Each house's numbers for today and whether they are normal, from the flock
// data in demo-data.js plus anything logged in this browser ("Log today").
// Exposes window.CoopFarm.
//
// "Normal" follows reports/Poultry house daily metrics.md: deaths against
// age bands and the house's own recent days, feed against the breed guide
// for the flock's age, water against the house's last 3 days, heat as the
// day's maximum and hours above 30 deg C, and camera activity against the
// house's usual for the hour. The bands are starting points to tune with
// real farms, and the guide figures are approximate: copy the official
// Cobb 500 / Hy-Line Brown tables in before relying on them.
(function () {
  const data = window.COOPHERO_DEMO;
  const KEY = window.CoopShell.key('log');

  // Farm settings from settings.html, kept in this browser. Anything not
  // saved there uses these defaults.
  const SETTINGS_KEY = window.CoopShell.key('settings');
  const DEFAULTS = {
    farm: { name: '', town: '', region: '' },
    flocks: {}, // house -> { name, type, breed, placed, age, days, removed }; applied in demo-data.js
    log: { bagKg: 50, crate: 30, remind: '08:00', people: '' },
    alerts: {
      deaths: true, water: true, feed: true, heat: true, moving: true, offline: true, notLogged: true,
      quietFrom: '', quietTo: '',
    },
    limits: {
      waterWatch: 10, waterAct: 20, feedWatch: 10, feedAct: 20,
      heatWatch: 32, heatAct: 35, hotWatch: 3, hotAct: 6, moveWatch: 15, moveAct: 30,
    },
  };
  function settings() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
    } catch {
      /* unreadable: use the defaults */
    }
    const out = {};
    for (const k of Object.keys(DEFAULTS)) out[k] = { ...DEFAULTS[k], ...(saved[k] || {}) };
    return out;
  }
  const SET = settings();
  const LIM = SET.limits;
  const BAG_KG = Number(SET.log.bagKg) || 50;
  const CRATE = Number(SET.log.crate) || 30;

  // Approximate feed guide, g per bird per day.
  const BROILER_FEED = [[0, 12], [7, 35], [14, 75], [21, 115], [28, 155], [35, 185], [42, 210]];
  // Layers by week of age: feed (g per hen) while growing and in lay, about
  // 105-120 g in lay, and hen-day % laying, about 94% around weeks 25-35.
  const LAYER_FEED = [[0, 10], [4, 32], [8, 55], [12, 70], [16, 80], [18, 90], [22, 108], [25, 112], [80, 112]];
  const LAYER_LAY = [[0, 0], [18, 0], [19, 12], [20, 50], [21, 75], [22, 87], [24, 93], [26, 95], [40, 93], [80, 80]];

  const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const fmt = (n) => Math.round(n).toLocaleString('en-GB');
  const pct = (n) => `${n < 0 ? '−' : '+'}${Math.abs(Math.round(n))}%`;
  const sum = (a) => a.reduce((t, v) => t + (v || 0), 0);
  const avg = (a) => {
    const v = a.filter((x) => x != null);
    return v.length ? sum(v) / v.length : null;
  };

  // Straight-line reading of a [[x, y], ...] table, held flat past its ends.
  function interp(table, x) {
    const i = table.findIndex(([t]) => t >= x);
    if (i === 0) return table[0][1];
    if (i < 0) return table[table.length - 1][1];
    const [x0, y0] = table[i - 1];
    const [x1, y1] = table[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }

  // Guide feed in g per bird per day for the flock's age.
  function guideFeed(f, dayOffset = 0) {
    if (f.type === 'layer') return interp(LAYER_FEED, f.week + dayOffset / 7);
    return interp(BROILER_FEED, f.day + dayOffset);
  }

  // Guide hen-day % for a layer flock's age in weeks.
  const guideLay = (week) => interp(LAYER_LAY, week);

  function loadLogs() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  }

  // The flock with today's entry from this browser's log, if there is one.
  function flock(house) {
    const base = data.flocks[house];
    if (!base) return null;
    // Settings (rename, type, breed, birds, age) are already applied by demo-data.js.
    const f = { ...base, deaths: [...base.deaths], feed: [...base.feed], eggs: base.eggs && [...base.eggs] };
    const mine = loadLogs()[`${house}|${today()}`];
    if (mine) {
      const last = f.deaths.length - 1;
      f.deaths[last] = mine.deaths;
      f.feed[last] = mine.feed;
      if (f.eggs) f.eggs[last] = mine.eggs;
      if (mine.water != null) {
        f.water = [...f.water];
        f.water[last] = mine.water;
        f.waterLogged = true;
      }
      f.logged = { by: mine.by, at: mine.at, problems: mine.problems || [], note: mine.note || '' };
    }
    return f;
  }

  function save(house, entry) {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const logs = { ...loadLogs(), [`${house}|${today()}`]: { ...entry, by: entry.by || window.CoopShell.who || 'you', at: now } };
    try {
      localStorage.setItem(KEY, JSON.stringify(logs));
      window.CoopSync?.changed();
    } catch {
      /* storage unavailable: nothing is kept */
    }
  }

  const ageText = (f) => (f.type === 'layer' ? `week ${f.week}` : `day ${f.day} of ${f.days}`);
  const kindText = (f) => (f.type === 'layer' ? 'Layers' : 'Broilers');

  // Birds alive at the end of each of the 7 days.
  function aliveSeries(f) {
    let alive = f.placed - f.deadBefore;
    return f.deaths.map((d) => (alive -= d || 0));
  }

  const eggText = (n) => {
    const crates = Math.floor(n / CRATE);
    const loose = n % CRATE;
    return loose ? `${crates} crates + ${loose}` : `${crates} crates`;
  };

  // Today's numbers for one house. Each metric: label, source (log, sensor or
  // camera), value, compare (what normal is), status (ok, watch, act or
  // missing), says (one sentence when it is off) and series (last 7 days).
  function metrics(house) {
    const f = flock(house);
    return f ? judge(f) : null;
  }

  // The same, for any flock-shaped window of days (history.js uses it to
  // judge past days with the same rules).
  function judge(f) {
    const last = f.deaths.length - 1;
    const alive = aliveSeries(f);
    const aliveNow = alive[last];
    const aliveBefore = alive[last - 1] || aliveNow;
    const out = [];

    out.push({
      key: 'birds', label: 'Birds alive', source: 'log',
      value: fmt(aliveNow), compare: `of ${fmt(f.placed)}, ${((100 * (f.placed - aliveNow)) / f.placed).toFixed(1)}% lost`,
      status: 'ok', series: null, // changes too little to chart
    });

    // Deaths: age bands (% of birds alive), or 3x the house's usual.
    const d = f.deaths[last];
    const usual = f.deaths.slice(0, last);
    const usualMax = Math.max(...usual.filter((x) => x != null));
    const band = f.type === 'layer' ? [0.08, 0.15] : f.day <= 7 ? [0.3, 0.5] : [0.1, 0.2];
    let deaths = { key: 'deaths', label: 'Deaths today', source: 'log', series: f.deaths };
    if (d == null) {
      deaths = { ...deaths, value: '–', compare: 'Not logged yet', status: 'missing' };
    } else {
      const p = (100 * d) / aliveBefore;
      const spike = d >= 3 && d >= 3 * (avg(usual) || 0);
      const s = p > band[1] || spike ? 'act' : p > band[0] ? 'watch' : 'ok';
      deaths = {
        ...deaths, value: String(d), status: s,
        compare: `usually ${Math.min(...usual.filter((x) => x != null))}–${usualMax}`,
        says: s === 'ok' ? '' : `${d} birds died today. Usually ${usualMax} or fewer.`,
      };
    }
    out.push(deaths);

    // Water: litres from the sensor, against the house's last 3 days.
    // A house with no water meter (e.g. one added in Settings) only has what is logged.
    const w = f.water[last];
    const w3 = avg(f.water.slice(last - 3, last));
    if (w == null || w3 == null) {
      out.push({
        key: 'water', label: 'Water today', source: f.waterLogged ? 'log' : 'sensor', series: f.water,
        value: w == null ? '–' : `${fmt(w)}\u00a0L`, status: w == null ? 'missing' : 'ok', compare: w == null ? 'Not logged yet' : 'no usual yet',
      });
    } else {
      const wOff = (100 * (w - w3)) / w3;
      const ws = wOff <= -LIM.waterAct ? 'act' : wOff <= -LIM.waterWatch ? 'watch' : 'ok';
      out.push({
        key: 'water', label: 'Water today', source: f.waterLogged ? 'log' : 'sensor', series: f.water,
        value: `${fmt(w)}\u00a0L`, status: ws,
        compare: Math.abs(wOff) < 5 ? 'same as usual' : `${pct(wOff)} vs usual`,
        says: ws === 'ok' ? '' : `Birds drank ${Math.abs(Math.round(wOff))}% less water than usual.`,
      });
    }

    // Feed: bags logged, as g per bird against the guide for the age.
    const bags = f.feed[last];
    const guide = guideFeed(f);
    let feed = {
      key: 'feed', label: 'Feed today', source: 'log',
      series: f.feed.map((b, i) => (b == null ? null : (b * BAG_KG * 1000) / alive[i])),
    };
    if (bags == null) {
      feed = { ...feed, value: '–', compare: 'Not logged yet', status: 'missing' };
    } else {
      const g = (bags * BAG_KG * 1000) / aliveNow;
      const off = (100 * (g - guide)) / guide;
      const s = off <= -LIM.feedAct ? 'act' : off <= -LIM.feedWatch ? 'watch' : 'ok';
      feed = {
        ...feed, value: `${bags}\u00a0bags`, status: s,
        compare: `${fmt(g)} g a bird (guide ${fmt(guide)})`,
        says: s === 'ok' ? '' : `Birds ate ${Math.abs(Math.round(off))}% less feed than the guide for their age.`,
      };
    }
    out.push(feed);

    // Heat: the day's maximum and hours above 30 deg C.
    const t = f.tMax[last];
    const hot = f.hot[last];
    const ts = t == null ? 'missing' : t >= LIM.heatAct || hot >= LIM.hotAct ? 'act' : t >= LIM.heatWatch || hot >= LIM.hotWatch ? 'watch' : 'ok';
    out.push({
      key: 'heat', label: 'Hottest today', source: 'sensor', series: f.tMax,
      value: t == null ? '–' : `${t}\u00a0°C`, status: ts,
      compare: t == null ? 'No sensor yet' : hot ? `${hot}\u00a0h over 30\u00a0°C` : 'not over 30\u00a0°C',
      says: ts === 'ok' ? '' : `It reached ${t} °C and was above 30 °C for ${hot} hours.`,
    });

    // Eggs (layers): crates, and the share of hens that laid.
    if (f.eggs) {
      const e = f.eggs[last];
      let eggs = { key: 'eggs', label: 'Eggs today', source: 'log', series: f.eggs };
      if (e == null) {
        eggs = { ...eggs, value: '–', compare: 'Not logged yet', status: 'missing' };
      } else {
        const lay = (100 * e) / aliveNow;
        const g = guideLay(f.week);
        // Hens only start laying around week 19; until the guide passes 50%
        // the timing varies too much to judge.
        const s = g < 50 ? 'ok' : lay < g - 10 ? 'act' : lay < g - 5 ? 'watch' : 'ok';
        eggs = {
          ...eggs, value: eggText(e), status: s,
          compare: `${Math.round(lay)}% laid (guide ${Math.round(g)}%)`,
          says: s === 'ok' ? '' : `Only ${Math.round(lay)}% of hens laid today.`,
        };
      }
      out.push(eggs);
    }

    // Activity: the camera's movement vs this house's usual for the hour.
    const a = f.activity;
    const as = a == null ? 'missing' : a <= -LIM.moveAct ? 'act' : a <= -LIM.moveWatch ? 'watch' : 'ok';
    out.push({
      key: 'activity', label: 'Birds moving', source: 'camera', series: null,
      value: a == null ? '–' : Math.abs(a) < 10 ? 'Normal' : `${Math.abs(a)}%\u00a0${a < 0 ? 'less' : 'more'}`,
      status: as, compare: a == null ? 'No camera yet' : Math.abs(a) < 10 ? 'for the time of day' : 'than usual',
      says: as === 'ok' ? '' : `Birds are moving ${Math.abs(a)}% less than usual.`,
    });

    return { flock: f, alive: aliveNow, list: out, get: (k) => out.find((m) => m.key === k) };
  }

  const RANK = { act: 0, watch: 2, ok: 3, missing: 3 };
  const worst = (house) => {
    const m = metrics(house);
    return m ? m.list.reduce((w, x) => (RANK[x.status] < RANK[w] ? x.status : w), 'ok') : 'ok';
  };
  const notLogged = (house) => {
    const f = flock(house);
    return Boolean(f) && f.deaths[f.deaths.length - 1] == null;
  };

  // Farm totals for today (logged houses only for log figures).
  function totals(houses) {
    const all = houses.map(metrics).filter(Boolean);
    const lastOf = (m, k) => m.flock[k] && m.flock[k][m.flock[k].length - 1];
    return {
      houses: all.length,
      alive: sum(all.map((m) => m.alive)),
      placed: sum(all.map((m) => m.flock.placed)),
      deaths: sum(all.map((m) => lastOf(m, 'deaths'))),
      feed: sum(all.map((m) => lastOf(m, 'feed'))),
      water: sum(all.map((m) => lastOf(m, 'water'))),
      eggs: sum(all.map((m) => lastOf(m, 'eggs'))),
      layers: all.some((m) => m.flock.eggs),
      notLogged: houses.filter(notLogged),
    };
  }

  window.CoopFarm = {
    flock, metrics, judge, worst, notLogged, totals, save, ageText, kindText, eggText, fmt,
    aliveSeries, guideFeed, guideLay, BAG_KG, CRATE,
    settings, DEFAULTS, SETTINGS_KEY, LOG_KEY: KEY, SET,
  };
})();
