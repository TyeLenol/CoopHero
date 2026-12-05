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
  const KEY = 'coophero:log';
  const BAG_KG = 50;
  const CRATE = 30;

  // Approximate feed guide, g per bird per day.
  const BROILER_FEED = [[0, 12], [7, 35], [14, 75], [21, 115], [28, 155], [35, 185], [42, 210]];
  const LAYER_FEED = 112; // in lay, about 105-120 g per hen
  const LAYER_LAY = 94; // hen-day % around week 25-35

  const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const fmt = (n) => Math.round(n).toLocaleString('en-GB');
  const pct = (n) => `${n < 0 ? '−' : '+'}${Math.abs(Math.round(n))}%`;
  const sum = (a) => a.reduce((t, v) => t + (v || 0), 0);
  const avg = (a) => {
    const v = a.filter((x) => x != null);
    return v.length ? sum(v) / v.length : null;
  };

  function guideFeed(f, dayOffset = 0) {
    if (f.type === 'layer') return LAYER_FEED;
    const d = f.day + dayOffset;
    const i = BROILER_FEED.findIndex(([day]) => day >= d);
    if (i <= 0) return BROILER_FEED[Math.max(i, 0)][1];
    const [d0, g0] = BROILER_FEED[i - 1];
    const [d1, g1] = BROILER_FEED[i];
    return g0 + ((g1 - g0) * (d - d0)) / (d1 - d0);
  }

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
    const f = { ...base, deaths: [...base.deaths], feed: [...base.feed], eggs: base.eggs && [...base.eggs] };
    const mine = loadLogs()[`${house}|${today()}`];
    if (mine) {
      const last = f.deaths.length - 1;
      f.deaths[last] = mine.deaths;
      f.feed[last] = mine.feed;
      if (f.eggs) f.eggs[last] = mine.eggs;
      f.logged = { by: mine.by, at: mine.at };
    }
    return f;
  }

  function save(house, entry) {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const logs = { ...loadLogs(), [`${house}|${today()}`]: { ...entry, by: 'you', at: now } };
    try {
      localStorage.setItem(KEY, JSON.stringify(logs));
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
    if (!f) return null;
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
    const w = f.water[last];
    const w3 = avg(f.water.slice(last - 3, last));
    const wOff = (100 * (w - w3)) / w3;
    const ws = wOff <= -20 ? 'act' : wOff <= -10 ? 'watch' : 'ok';
    out.push({
      key: 'water', label: 'Water today', source: 'sensor', series: f.water,
      value: `${fmt(w)}\u00a0L`, status: ws,
      compare: Math.abs(wOff) < 5 ? 'same as usual' : `${pct(wOff)} vs usual`,
      says: ws === 'ok' ? '' : `Birds drank ${Math.abs(Math.round(wOff))}% less water than usual.`,
    });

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
      const s = off <= -20 ? 'act' : off <= -10 ? 'watch' : 'ok';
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
    const ts = t >= 35 || hot >= 6 ? 'act' : t >= 32 || hot >= 3 ? 'watch' : 'ok';
    out.push({
      key: 'heat', label: 'Hottest today', source: 'sensor', series: f.tMax,
      value: `${t}\u00a0°C`, status: ts,
      compare: hot ? `${hot}\u00a0h over 30\u00a0°C` : 'not over 30\u00a0°C',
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
        const s = lay < LAYER_LAY - 10 ? 'act' : lay < LAYER_LAY - 5 ? 'watch' : 'ok';
        eggs = {
          ...eggs, value: eggText(e), status: s,
          compare: `${Math.round(lay)}% laid (guide ${LAYER_LAY}%)`,
          says: s === 'ok' ? '' : `Only ${Math.round(lay)}% of hens laid today.`,
        };
      }
      out.push(eggs);
    }

    // Activity: the camera's movement vs this house's usual for the hour.
    const a = f.activity;
    const as = a <= -30 ? 'act' : a <= -15 ? 'watch' : 'ok';
    out.push({
      key: 'activity', label: 'Birds moving', source: 'camera', series: null,
      value: Math.abs(a) < 10 ? 'Normal' : `${Math.abs(a)}%\u00a0${a < 0 ? 'less' : 'more'}`,
      status: as, compare: Math.abs(a) < 10 ? 'for the time of day' : 'than usual',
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

  window.CoopFarm = { flock, metrics, worst, notLogged, totals, save, ageText, kindText, eggText, fmt, aliveSeries, guideFeed, BAG_KG, CRATE };
})();
