// Day-by-day history of every flock, from placement to today, and the last
// 24 hours hour by hour. Exposes window.CoopHistory for the Reports page.
//
// Demo only: demo-data.js holds just the last 7 days, so the days before
// those are made up here from the guide curves in farm.js, with a little
// fixed noise so every visit shows the same farm. The last 7 days and
// today's log are the real demo figures, so Reports always agree with the
// Houses pages. When the app has a backend, only this file changes.
(function () {
  const data = window.COOPHERO_DEMO;
  const farm = window.CoopFarm;
  const DAY = 86400000;

  // Fixed house colours, in a colour-blind-safe order (checked with the
  // dataviz palette validator). They never move when houses are filtered.
  const COLORS = ['var(--house-1)', 'var(--house-2)', 'var(--house-3)', 'var(--house-4)'];
  const houses = () => Object.keys(data.flocks);
  const color = (house) => COLORS[houses().indexOf(house) % COLORS.length];

  const iso = (d) => d.toLocaleDateString('en-CA');
  const todayDate = () => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    return d;
  };
  const addDays = (d, n) => new Date(d.getTime() + n * DAY);
  const dayLabel = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  // Small seeded random numbers, so the made-up days never change.
  function random(seedText) {
    let a = 0;
    for (const ch of seedText) a = (Math.imul(a ^ ch.charCodeAt(0), 2654435761) + 1) | 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const round1 = (n) => Math.round(n * 10) / 10;

  // Spread a number of deaths over days, more in the first days of life.
  function spreadDeaths(total, ages, rnd) {
    const w = ages.map((a) => Math.exp(-a / 5) + 0.12 + rnd() * 0.1);
    const sw = w.reduce((t, x) => t + x, 0);
    const out = w.map((x) => Math.floor((total * x) / sw));
    let left = total - out.reduce((t, x) => t + x, 0);
    const order = w.map((x, i) => [x * rnd(), i]).sort((p, q) => q[0] - p[0]);
    for (let k = 0; left > 0; k = (k + 1) % order.length, left--) out[order[k][1]]++;
    return out;
  }

  const cache = new Map();

  // Every day of one flock, oldest first. Each day: date (YYYY-MM-DD), label,
  // age (day of life), ageText, alive (end of day), deaths, feed (bags),
  // water (L), tMax, hot (hours over 30 deg C), eggs, activity (% vs usual),
  // logged ({by, at} or null) and status (ok, watch, act or null).
  function days(house) {
    const f = farm.flock(house);
    if (!f) return [];
    const key = `${house}|${JSON.stringify(f.logged)}|${f.deaths.at(-1)}|${f.feed.at(-1)}|${f.water.at(-1)}|${f.eggs && f.eggs.at(-1)}`;
    if (cache.has(key)) return cache.get(key);

    const rnd = random(house);
    const layer = f.type === 'layer';
    const ageNow = layer ? f.week * 7 : f.day;
    const recent = f.deaths.length; // the 7 real days
    const early = ageNow - recent; // made-up days before them
    const t0 = todayDate();
    const by = (f.logged && f.logged.by) || (layer ? 'Ama' : 'Kofi');

    const ages = Array.from({ length: ageNow }, (_, i) => i + 1);
    const earlyDeaths = spreadDeaths(f.deadBefore, ages.slice(0, early), rnd);

    // Guide values by age, scaled so the made-up days meet the real ones.
    const weekOf = (age) => Math.ceil(age / 7);
    const shape = (age) => (layer ? { type: 'layer', week: age / 7 } : { type: 'broiler', day: age });
    const gFeed = (age) => farm.guideFeed(shape(age));
    const gLay = (age) => (layer ? farm.guideLay(age / 7) : 0);

    let alive = f.placed;
    const aliveAt = [];
    ages.forEach((age, i) => {
      alive -= i < early ? earlyDeaths[i] : f.deaths[i - early] || 0;
      aliveAt.push(alive);
    });

    const join = early; // index of the first real day
    const feedModel = (i) => (gFeed(ages[i]) * aliveAt[i]) / (farm.BAG_KG * 1000);
    const feedScale = early ? f.feed[0] / feedModel(join) : 1;
    const waterScale = early ? f.water[0] / (feedModel(join) * farm.BAG_KG * 1.9) : 1;
    const layScale = early && layer ? f.eggs[0] / ((gLay(ages[join]) / 100) * aliveAt[join] || 1) : 1;

    const out = ages.map((age, i) => {
      const date = addDays(t0, i - (ageNow - 1));
      const real = i >= early ? i - early : -1;
      const n = () => 1 + (rnd() - 0.5) * 0.08;
      let d;
      if (real >= 0) {
        d = {
          deaths: f.deaths[real], feed: f.feed[real], water: f.water[real],
          tMax: f.tMax[real], hot: f.hot[real], eggs: f.eggs ? f.eggs[real] : null,
          activity: real === recent - 1 ? f.activity : Math.round((rnd() - 0.5) * 14),
        };
      } else {
        const feed = Math.round(feedModel(i) * feedScale * n() * 100) / 100;
        const tMax = Math.round(29 + rnd() * 2.8);
        d = {
          deaths: earlyDeaths[i], feed,
          water: Math.round(feedModel(i) * farm.BAG_KG * 1.9 * waterScale * n()),
          tMax, hot: Math.max(0, Math.round((tMax - 30) * 1.4 + (rnd() - 0.5) * 2)),
          eggs: layer ? Math.round(Math.min(0.97, (gLay(age) / 100) * layScale * n()) * aliveAt[i]) : null,
          activity: Math.round((rnd() - 0.5) * 14),
        };
      }
      // Who logged the day, and when. Most days before 10:00, some late.
      let logged = null;
      if (real === recent - 1) logged = f.logged;
      else if (d.deaths != null) {
        const late = rnd() < 0.1;
        const mins = late ? 615 + Math.floor(rnd() * 150) : 430 + Math.floor(rnd() * 150);
        logged = { by, at: `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}` };
      }
      return {
        date: iso(date), label: dayLabel(date), age,
        ageText: layer ? `Week ${weekOf(age)}` : `Day ${age}`,
        alive: aliveAt[i], ...d, logged, status: null,
      };
    });

    // Judge each day with the same rules as today, on the 7 days up to it.
    out.forEach((day, i) => {
      if (i < 3) return;
      const w = out.slice(Math.max(0, i - 6), i + 1);
      const first = w[0];
      const before = first.alive + (first.deaths || 0);
      const m = farm.judge({
        type: f.type, placed: f.placed, deadBefore: f.placed - before,
        day: day.age, week: day.age / 7, days: f.days,
        deaths: w.map((x) => x.deaths), feed: w.map((x) => x.feed), water: w.map((x) => x.water),
        tMax: w.map((x) => x.tMax), hot: w.map((x) => x.hot), eggs: layer ? w.map((x) => x.eggs) : null,
        activity: day.activity, logged: day.logged,
      });
      const rank = { act: 0, watch: 1, ok: 2, missing: 2 };
      day.status = m.list.reduce((s, x) => (rank[x.status] < rank[s] ? x.status : s), 'ok');
      day.why = m.list.filter((x) => x.status === 'act' || x.status === 'watch').map((x) => x.key);
    });

    // Per-bird figures, so houses of different sizes compare fairly, and
    // what was normal that day (the same bands farm.js uses).
    out.forEach((d, i) => {
      const before = d.alive + (d.deaths || 0);
      d.mortPct = d.deaths == null ? null : (100 * d.deaths) / before;
      d.feedG = d.feed == null ? null : (d.feed * farm.BAG_KG * 1000) / d.alive;
      d.waterK = d.water == null ? null : (d.water * 1000) / d.alive;
      d.lay = layer && d.eggs != null ? (100 * d.eggs) / d.alive : null;
      d.lostPct = (100 * (f.placed - d.alive)) / f.placed;
      d.deathHi = (before * (layer ? 0.08 : d.age <= 7 ? 0.3 : 0.1)) / 100;
      d.feedGuide = gFeed(d.age);
      const prev = out.slice(Math.max(0, i - 3), i).map((x) => x.water).filter((v) => v != null);
      d.waterAvg = prev.length ? prev.reduce((t, v) => t + v, 0) / prev.length : null;
      d.layGuide = layer ? gLay(d.age) : null;
    });

    cache.clear();
    cache.set(key, out);
    return out;
  }

  // The last 24 hours, one point per hour, oldest first: temp (deg C), water
  // (L that hour) and activity (% vs usual). Shaped to match today's maximum,
  // hours over 30 deg C, water and activity.
  function hours(house) {
    const f = farm.flock(house);
    if (!f) return [];
    const rnd = random(`${house}:h`);
    const now = new Date();
    now.setMinutes(0, 0, 0);
    const list = Array.from({ length: 24 }, (_, k) => new Date(now.getTime() - (23 - k) * 3600000));
    const tMax = f.tMax.at(-1);
    const hot = f.hot.at(-1);
    const minT = Math.min(25, tMax - 5);
    // How warm each hour of the day is, peaking at 14:00.
    const s = list.map((d) => Math.cos(((d.getHours() - 14) / 24) * 2 * Math.PI) + rnd() * 0.02);
    const order = s.map((v, k) => [v, k]).sort((p, q) => q[0] - p[0]);
    const temp = new Array(24);
    const hotSet = order.slice(0, hot);
    const cool = order.slice(hot);
    const sTop = order[0][0];
    const sHotLow = hot ? hotSet.at(-1)[0] : sTop;
    const sCoolTop = cool.length ? cool[0][0] : sTop;
    const sLow = order.at(-1)[0];
    hotSet.forEach(([v, k]) => {
      temp[k] = round1(30.4 + (tMax - 30.4) * ((v - sHotLow) / (sTop - sHotLow || 1)));
    });
    const coolTop = hot ? 29.8 : Math.min(tMax, 29.8);
    cool.forEach(([v, k]) => {
      temp[k] = round1(minT + (coolTop - minT) * ((v - sLow) / (sCoolTop - sLow || 1)));
    });
    if (hot) temp[order[0][1]] = tMax;

    // Birds drink with daylight, most in the morning and late afternoon.
    const drink = list.map((d) => {
      const h = d.getHours();
      if (h < 6 || h > 19) return 0.15;
      return 1 + 0.6 * Math.exp(-((h - 8) ** 2) / 4) + 0.5 * Math.exp(-((h - 17) ** 2) / 4);
    });
    const sumDrink = drink.reduce((t, x) => t + x, 0);
    const waterToday = f.water.at(-1);
    const alive = days(house).at(-1).alive;

    return list.map((d, k) => {
      const ramp = Math.max(0, (k - 20) / 3); // today's change shows in the last hours
      const water = Math.round((waterToday * drink[k]) / sumDrink);
      return {
        date: d.toISOString(),
        label: `${String(d.getHours()).padStart(2, '0')}:00`,
        temp: temp[k],
        water,
        waterK: (water * 1000) / alive,
        activity: Math.round(f.activity * ramp + (1 - ramp) * (rnd() - 0.5) * 10),
      };
    });
  }

  // Periods the page offers.
  const PERIODS = {
    '24h': { label: '24 hours', days: 1 },
    '7d': { label: '7 days', days: 7 },
    '30d': { label: '30 days', days: 30 },
    flock: { label: 'This flock', days: null },
  };

  // The x axis for a period: one key per day (YYYY-MM-DD), or per week when
  // a whole flock is longer than 60 days. Covers the longest flock shown.
  function axis(period, list) {
    const t0 = todayDate();
    if (period === '24h') {
      return { step: 'hour', keys: hours(list[0]).map((h) => h.date), labels: hours(list[0]).map((h) => h.label) };
    }
    let n = PERIODS[period].days;
    if (!n) n = Math.max(...list.map((h) => days(h).length));
    const keys = [];
    const labels = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = addDays(t0, -i);
      keys.push(iso(d));
      labels.push(dayLabel(d));
    }
    if (period === 'flock' && n > 60) {
      // Weeks ending today, oldest first.
      const wk = [];
      for (let end = keys.length; end > 0; end -= 7) wk.unshift({ keys: keys.slice(Math.max(0, end - 7), end), label: labels[end - 1] });
      return { step: 'week', keys: wk.map((w) => w.keys.at(-1)), labels: wk.map((w) => w.label), groups: wk.map((w) => w.keys) };
    }
    return { step: 'day', keys, labels };
  }

  // One house's values on an axis. how: 'sum' (deaths, feed, water, eggs),
  // 'mean' (tMax, activity) or 'last' (alive). Days before the flock was
  // placed are null.
  function values(house, ax, field, how = 'sum') {
    if (ax.step === 'hour') return hours(house).map((h) => (h[field] === undefined ? null : h[field]));
    const byDate = new Map(days(house).map((d) => [d.date, d]));
    const groups = ax.groups || ax.keys.map((k) => [k]);
    return groups.map((g) => {
      const v = g.map((k) => byDate.get(k)).filter(Boolean).map((d) => d[field]).filter((x) => x != null);
      if (!v.length) return null;
      if (how === 'last') return v.at(-1);
      if (how === 'max') return Math.max(...v);
      const s = v.reduce((t, x) => t + x, 0);
      return how === 'mean' ? s / v.length : s;
    });
  }

  // The days of one house between two dates (inclusive), or the last n days.
  function lastDays(house, n) {
    const list = days(house);
    return n ? list.slice(-n) : list;
  }

  window.CoopHistory = { houses, color, days, hours, axis, values, lastDays, PERIODS, iso, todayDate, addDays, dayLabel };
})();
