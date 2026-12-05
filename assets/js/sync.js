// Keeps this browser's farm data in step with the farm's Supabase tables
// (supabase/schema.sql): settings, daily logs and alerts marked fixed.
//
// Pages keep reading and writing the same localStorage keys as before, so
// they still work offline and open instantly. After a write they call
// CoopSync.changed(); this file then sends the difference to the server.
// When a page opens (and when the farmer comes back to it) it pulls what
// others saved, and reloads the page once if anything changed.
// Nothing here runs in the demo. Exposes window.CoopSync.
(function () {
  const shell = window.CoopShell;
  const { client } = window.CoopAuth;
  const KEYS = { settings: shell.key('settings'), logs: shell.key('log'), fixes: shell.key('fixed') };
  const BASE_KEY = 'coophero:synced'; // what the server held at the last sync
  const RELOAD_KEY = 'coophero:sync-reload';

  let status = shell.demo ? 'demo' : 'off'; // demo | off | syncing | synced | offline | setup | error
  let checked = null; // time of the last good sync
  let farmId = null;
  let userId = null;
  let busy = null;
  let again = false;
  let timer;

  const read = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
      return d;
    }
  };
  const write = (k, v) => {
    try {
      if (v === undefined) localStorage.removeItem(k);
      else localStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* storage full or blocked: the server copy is still there */
    }
  };
  const local = () => ({ settings: read(KEYS.settings, {}), logs: read(KEYS.logs, {}), fixes: read(KEYS.fixes, {}) });
  // Key order ignored: the database stores settings with its own key order.
  const stable = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.keys(x).sort().map((n) => [n, x[n]])) : x));
  const same = (a, b) => stable(a) === stable(b);

  function setStatus(s) {
    status = s;
    if (s === 'synced') checked = new Date();
    window.dispatchEvent(new CustomEvent('coop:sync', { detail: s }));
  }

  // ---------- Shapes: a local log entry <-> a daily_logs row ----------
  const num = (v) => (v == null || v === '' ? null : Number(v));
  function toRow(key, e) {
    const i = key.lastIndexOf('|');
    return {
      farm_id: farmId, house: key.slice(0, i), day: key.slice(i + 1),
      deaths: num(e.deaths) ?? 0, feed: num(e.feed) ?? 0, water: num(e.water), eggs: num(e.eggs),
      problems: e.problems || [], note: e.note || '', logged_by: e.by || '', logged_at: e.at || '',
    };
  }
  function toEntry(r) {
    const e = { deaths: r.deaths, feed: Number(r.feed) };
    if (r.water != null) e.water = r.water;
    if (r.eggs != null) e.eggs = r.eggs;
    return { ...e, problems: r.problems || [], note: r.note || '', by: r.logged_by, at: r.logged_at };
  }
  // Compare entries as the server would store them, so a round trip is no change.
  const logSame = (k, a, b) => same(toRow(k, a), toRow(k, b));
  const fixSame = (a, b) => (a.by || '') === (b.by || '') && (a.at || '') === (b.at || '');

  const offline = (error) => !navigator.onLine || /fetch|network|timed? ?out/i.test(error?.message || '');
  function fail(error) {
    if (offline(error)) return setStatus('offline');
    // Tables not created yet: keep working on this device only.
    if (/PGRST20[25]|42P01|does not exist|schema cache/i.test(`${error?.code} ${error?.message}`)) return setStatus('setup');
    console.warn('CoopHero sync:', error?.message || error);
    setStatus('error');
  }
  const must = ({ data, error }) => {
    if (error) throw error;
    return data;
  };

  // ---------- Send what changed here since the last sync ----------
  async function push() {
    const base = read(BASE_KEY, null);
    if (!base || !farmId) return;
    const now = local();

    if (!same(now.settings, base.settings)) {
      must(await client.from('farms').update({ settings: now.settings, name: now.settings.farm?.name || '' }).eq('id', farmId));
      base.settings = now.settings;
      write(BASE_KEY, base);
    }

    const up = Object.keys(now.logs).filter((k) => !base.logs[k] || !logSame(k, now.logs[k], base.logs[k]));
    if (up.length) {
      must(await client.from('daily_logs').upsert(up.map((k) => toRow(k, now.logs[k]))));
      up.forEach((k) => { base.logs[k] = now.logs[k]; });
      write(BASE_KEY, base);
    }
    for (const k of Object.keys(base.logs).filter((k) => !now.logs[k])) {
      const r = toRow(k, {});
      must(await client.from('daily_logs').delete().eq('farm_id', farmId).eq('house', r.house).eq('day', r.day));
      delete base.logs[k];
      write(BASE_KEY, base);
    }

    const fixUp = Object.keys(now.fixes).filter((id) => !base.fixes[id] || !fixSame(now.fixes[id], base.fixes[id]));
    if (fixUp.length) {
      must(await client.from('alert_fixes').upsert(fixUp.map((id) => (
        { farm_id: farmId, alert_id: id, fixed_by: now.fixes[id].by || '', fixed_at: now.fixes[id].at || '' }))));
      fixUp.forEach((id) => { base.fixes[id] = now.fixes[id]; });
      write(BASE_KEY, base);
    }
    const fixGone = Object.keys(base.fixes).filter((id) => !now.fixes[id]);
    if (fixGone.length) {
      must(await client.from('alert_fixes').delete().eq('farm_id', farmId).in('alert_id', fixGone));
      fixGone.forEach((id) => { delete base.fixes[id]; });
      write(BASE_KEY, base);
    }
  }

  // ---------- Fetch the farm's data ----------
  async function pull() {
    const [farm, logs, fixes] = await Promise.all([
      client.from('farms').select('settings').eq('id', farmId).single(),
      client.from('daily_logs').select('*').eq('farm_id', farmId).order('day', { ascending: false }).limit(5000),
      client.from('alert_fixes').select('alert_id, fixed_by, fixed_at').eq('farm_id', farmId),
    ]);
    return {
      settings: must(farm).settings || {},
      logs: Object.fromEntries(must(logs).map((r) => [`${r.house}|${r.day}`, toEntry(r)])),
      fixes: Object.fromEntries(must(fixes).map((r) => [r.alert_id, { by: r.fixed_by, at: r.fixed_at }])),
    };
  }

  // The signed-in person's farm, made on their first visit.
  async function findFarm(settings) {
    const rows = must(await client.from('farms').select('id').order('created_at').limit(1));
    if (rows.length) return { id: rows[0].id, made: false };
    const id = crypto.randomUUID();
    must(await client.from('farms').insert({ id, owner: userId, name: settings.farm?.name || '', settings }));
    return { id, made: true };
  }

  async function sync() {
    const before = local();
    let base = read(BASE_KEY, null);

    // Another account used this browser before: its data is not this farm's.
    if (base && base.user !== userId) {
      Object.values(KEYS).forEach((k) => write(k, undefined));
      base = null;
    }
    const start = local();
    if (!farmId) {
      const farm = await findFarm(start.settings);
      farmId = farm.id;
      // First sync of a brand-new farm: everything here goes up.
      if (farm.made) {
        base = { user: userId, farm: farmId, settings: start.settings, logs: {}, fixes: {} };
        write(BASE_KEY, base);
      }
    }
    if (base && base.farm !== farmId) base = null;

    if (base) await push();
    const remote = await pull();

    let next;
    if (base) {
      next = remote; // our changes are on the server now
    } else {
      // First sync on this device for an existing farm: the farm's data wins,
      // and logs or fixes only on this device are added to it.
      next = {
        settings: remote.settings,
        logs: { ...start.logs, ...remote.logs },
        fixes: { ...start.fixes, ...remote.fixes },
      };
    }
    // Someone saved on this page while we were busy: keep theirs, sync again.
    if (!same(local(), start)) {
      again = true;
      next = local();
    }
    write(KEYS.settings, Object.keys(next.settings).length ? next.settings : undefined);
    write(KEYS.logs, next.logs);
    write(KEYS.fixes, next.fixes);
    write(BASE_KEY, { user: userId, farm: farmId, ...remote });
    if (!same(next, remote)) await push();
    setStatus('synced');

    // Pages read the data when they load: reload once to show other people's changes.
    if (!same(local(), before)) {
      const last = Number(sessionStorage.getItem(RELOAD_KEY)) || 0;
      if (Date.now() - last > 10000) {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        window.location.reload();
      }
    }
  }

  // One sync at a time; a request during one runs straight after it.
  function run(job) {
    if (status === 'demo' || status === 'off' || status === 'setup') return Promise.resolve();
    if (busy) {
      again = true;
      return busy;
    }
    setStatus('syncing');
    busy = job()
      .then(() => { if (status === 'syncing') setStatus('synced'); })
      .catch(fail)
      .finally(() => {
        busy = null;
        if (again) {
          again = false;
          run(() => (farmId ? push() : sync()));
        }
      });
    return busy;
  }

  // Called by pages after they write farm data.
  function changed() {
    clearTimeout(timer);
    timer = setTimeout(() => run(() => (farmId ? push() : sync())), 300);
  }

  window.CoopSync = { changed, status: () => status, checked: () => checked, now: () => run(sync) };

  if (shell.demo || !client || !shell.ok) return;
  shell.ready.then((session) => {
    if (!session) return;
    userId = session.user.id;
    status = 'idle';
    run(sync);
  });
  window.addEventListener('online', () => run(sync));
  // A phone left on a page for a while: catch up when it comes back.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && checked && Date.now() - checked > 60000) run(sync);
  });
})();
