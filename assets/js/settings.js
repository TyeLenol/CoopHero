// Settings page: farm details, flocks, daily log, alerts, normal ranges,
// account and the farm's data. Settings are kept in this browser under
// CoopFarm.SETTINGS_KEY (farm.js reads them on every page) and copied to the
// farm's account by sync.js.
(function () {
  const { $, el, toast, ready, ok, demo } = window.CoopShell;
  if (!ok) return;
  const F = window.CoopFarm;
  const data = window.COOPHERO_DEMO;

  const REGIONS = [
    'Ahafo', 'Ashanti', 'Bono', 'Bono East', 'Central', 'Eastern', 'Greater Accra', 'North East',
    'Northern', 'Oti', 'Savannah', 'Upper East', 'Upper West', 'Volta', 'Western', 'Western North',
  ];
  const BREEDS = {
    broiler: ['Cobb 500', 'Ross 308', 'Arbor Acres', 'Hubbard'],
    layer: ['Hy-Line Brown', 'Lohmann Brown', 'ISA Brown', 'Bovans Brown'],
  };
  const ALERTS = [
    ['deaths', 'More birds die than usual'],
    ['water', 'Birds drink less water'],
    ['feed', 'Birds eat less than the guide'],
    ['heat', 'A house gets too hot'],
    ['moving', 'Birds move less than usual'],
    ['offline', 'A camera goes offline'],
    ['notLogged', 'A house is not logged by the reminder time'],
  ];
  // key, label, unit, watch key, act key, min, max
  const LIMITS = [
    ['Water below usual', '%', 'waterWatch', 'waterAct', 1, 90],
    ['Feed below guide', '%', 'feedWatch', 'feedAct', 1, 90],
    ['Hottest in the day', '°C', 'heatWatch', 'heatAct', 25, 45],
    ['Hours over 30\u00a0°C', 'h', 'hotWatch', 'hotAct', 1, 24],
    ['Birds moving less', '%', 'moveWatch', 'moveAct', 1, 90],
  ];

  function load() {
    return F.settings();
  }

  function store(part, value) {
    const all = load();
    all[part] = value;
    try {
      localStorage.setItem(F.SETTINGS_KEY, JSON.stringify(all));
      window.CoopSync?.changed();
      return true;
    } catch {
      toast('Could not save: this browser is blocking storage.');
      return false;
    }
  }

  const saved = (what) => toast(`${what} saved. Other pages use it from now on.`);

  // ---------- Farm ----------
  function fillFarm() {
    const s = load().farm;
    const region = $('farm-region');
    region.replaceChildren(new Option('Choose a region', ''), ...REGIONS.map((r) => new Option(r, r)));
    $('farm-name').value = s.name;
    $('farm-town').value = s.town;
    region.value = s.region;
  }
  $('form-farm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('farm-name').value.trim();
    const town = $('farm-town').value.trim();
    if (store('farm', { name, town, region: $('farm-region').value })) saved('Farm');
  });

  // ---------- Houses and flocks ----------
  function field(id, label, input) {
    const row = el('div', 'st-row');
    const l = el('label', '', label);
    l.htmlFor = id;
    input.id = id;
    row.append(l, input);
    return row;
  }

  // Each row keeps the house's settings id: its first name, or new-… if added here.
  const idOf = (name, own) => Object.keys(own).find((k) => own[k].name === name) || name;
  const ALL_BREEDS = [...BREEDS.broiler, ...BREEDS.layer];
  let added = 0;

  function input(name, attrs, value) {
    const i = el('input');
    Object.assign(i, { name, required: true, ...attrs });
    i.value = value ?? '';
    return i;
  }

  function flockBox(id, name, f) {
    const n = ++added;
    const box = el('fieldset', 'st-flock');
    box.dataset.id = id;
    box.dataset.dead = (f.deadBefore || 0) + (f.deaths || []).reduce((t, d) => t + (d || 0), 0);
    const legend = el('legend', '', name || 'New house');
    const type = el('select');
    type.name = 'type';
    type.append(new Option('Broilers (meat)', 'broiler'), new Option('Layers (eggs)', 'layer'));
    type.value = f.type || 'broiler';
    const breed = input('breed', { type: 'text', maxLength: 40 }, f.breed || BREEDS[type.value][0]);
    breed.setAttribute('list', 'breed-list');
    const age = input('age', { type: 'number', min: 1, max: 100, step: 1, inputMode: 'numeric' }, f.type === 'layer' ? f.week : f.day);
    const days = input('days', { type: 'number', min: 28, max: 70, step: 1, inputMode: 'numeric' }, f.days || 42);
    const rows = [
      field(`fl-name-${n}`, 'Name', input('name', { type: 'text', maxLength: 30 }, name)),
      field(`fl-type-${n}`, 'Birds', type),
      field(`fl-breed-${n}`, 'Breed', breed),
      field(`fl-placed-${n}`, 'Birds placed', input('placed', { type: 'number', min: 1, max: 100000, step: 1, inputMode: 'numeric' }, f.placed)),
      field(`fl-age-${n}`, 'Age today', age),
      field(`fl-days-${n}`, 'Sell at day', days),
    ];
    const ageLabel = rows[4].querySelector('label');
    const sync = () => {
      const layer = type.value === 'layer';
      ageLabel.textContent = layer ? 'Age today, in weeks' : 'Age today, in days';
      rows[5].hidden = layer;
      days.disabled = layer;
    };
    type.addEventListener('change', () => {
      if (ALL_BREEDS.includes(breed.value) && !BREEDS[type.value].includes(breed.value)) breed.value = BREEDS[type.value][0];
      sync();
    });
    const remove = el('button', 'btn st-remove', 'Remove house');
    remove.type = 'button';
    remove.addEventListener('click', () => {
      if (!confirm(`Remove ${name || 'this house'}? Its cameras and alerts go with it.`)) return;
      if (id.startsWith('new-') && !load().flocks[id]) {
        box.remove();
        return;
      }
      box.dataset.removed = '1';
      box.replaceChildren(legend, el('p', 'st-hint', 'Removed when you save.'));
    });
    sync();
    box.append(legend, ...rows, remove);
    return box;
  }

  function fillFlocks() {
    const own = load().flocks;
    const list = $('flock-list');
    list.replaceChildren(...Object.entries(data.flocks).map(([name, f]) => flockBox(idOf(name, own), name, f)));
  }

  $('add-house').addEventListener('click', () => {
    const box = flockBox(`new-${Date.now().toString(36)}`, '', {});
    $('flock-list').append(box);
    box.querySelector('[name="name"]').focus();
  });

  $('form-flocks').addEventListener('submit', (e) => {
    e.preventDefault();
    const own = load().flocks;
    const out = { ...own };
    const names = new Set();
    let bad = null;
    const fail = (input, msg) => {
      input.setAttribute('aria-invalid', 'true');
      if (!bad) bad = [input, msg];
    };
    const renames = [];
    $('flock-list').querySelectorAll('.st-flock').forEach((box) => {
      const id = box.dataset.id;
      if (box.dataset.removed) {
        out[id] = { removed: true };
        return;
      }
      const get = (n) => box.querySelector(`[name="${n}"]`);
      box.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
      const name = get('name').value.trim();
      const type = get('type').value;
      const num = (n) => Math.round(Number(get(n).value));
      const entry = { name, type, breed: get('breed').value.trim(), placed: num('placed'), age: num('age') };
      if (type === 'broiler') entry.days = num('days');
      if (!name) fail(get('name'), 'Give every house a name.');
      else if (names.has(name.toLowerCase())) fail(get('name'), `Two houses are called ${name}.`);
      names.add(name.toLowerCase());
      if (!entry.breed) fail(get('breed'), `${name}: choose a breed.`);
      const dead = Number(box.dataset.dead);
      if (!(entry.placed > dead && entry.placed <= 100000)) fail(get('placed'), `${name}: birds placed must be more than the ${dead} that have died, up to 100,000.`);
      const maxAge = type === 'layer' ? 100 : 70;
      if (!(entry.age > 0 && entry.age <= maxAge)) fail(get('age'), `${name}: age must be 1 to ${maxAge}.`);
      if (type === 'broiler' && !(entry.days >= Math.max(28, entry.age) && entry.days <= 70)) fail(get('days'), `${name}: sell at a day from ${Math.max(28, entry.age)} to 70.`);
      const before = own[id]?.name || (id.startsWith('new-') ? '' : id);
      if (before && before !== name) renames.push([before, name]);
      out[id] = entry;
    });
    if (bad) {
      bad[0].focus();
      toast(bad[1]);
      return;
    }
    if (!store('flocks', out)) return;
    // Keep today's logs with the house when it is renamed.
    try {
      const logs = JSON.parse(localStorage.getItem(F.LOG_KEY)) || {};
      const moved = Object.fromEntries(Object.entries(logs).map(([k, v]) => {
        const r = renames.find(([from]) => k.startsWith(`${from}|`));
        return [r ? r[1] + k.slice(r[0].length) : k, v];
      }));
      localStorage.setItem(F.LOG_KEY, JSON.stringify(moved));
      window.CoopSync?.changed();
    } catch {
      /* no logs to move */
    }
    // Every page reads the houses when it loads, so reload to show the change.
    sessionStorage.setItem('coophero:toast', 'Houses saved.');
    window.location.reload();
  });

  // ---------- Daily log ----------
  function fillLog() {
    const s = load().log;
    $('log-bag').value = String(s.bagKg);
    $('log-crate').value = s.crate;
    $('log-remind').value = s.remind;
    $('log-people').value = s.people;
  }
  $('form-log').addEventListener('submit', (e) => {
    e.preventDefault();
    const crate = Math.round(Number($('log-crate').value));
    const crateOk = crate >= 1 && crate <= 60;
    $('log-crate').setAttribute('aria-invalid', String(!crateOk));
    if (!crateOk) {
      $('log-crate').focus();
      toast('Eggs in a crate must be from 1 to 60.');
      return;
    }
    const people = $('log-people').value.split(',').map((p) => p.trim()).filter(Boolean).join(', ');
    $('log-people').value = people;
    if (store('log', { bagKg: Number($('log-bag').value), crate, remind: $('log-remind').value, people })) saved('Daily log');
  });

  // ---------- Alerts ----------
  function fillAlerts() {
    const s = load().alerts;
    const list = $('alert-list');
    list.replaceChildren();
    ALERTS.forEach(([key, text]) => {
      const label = el('label', 'switch');
      const input = el('input');
      Object.assign(input, { type: 'checkbox', name: key, checked: Boolean(s[key]) });
      input.setAttribute('role', 'switch');
      label.append(input, el('span', 'switch-track'), el('span', '', text));
      list.append(label);
    });
    $('quiet-from').value = s.quietFrom;
    $('quiet-to').value = s.quietTo;
  }
  $('form-alerts').addEventListener('submit', (e) => {
    e.preventDefault();
    const out = { quietFrom: $('quiet-from').value, quietTo: $('quiet-to').value };
    if (Boolean(out.quietFrom) !== Boolean(out.quietTo)) {
      (out.quietFrom ? $('quiet-to') : $('quiet-from')).focus();
      toast('Set both times for quiet hours, or neither.');
      return;
    }
    ALERTS.forEach(([key]) => {
      out[key] = $('alert-list').querySelector(`[name="${key}"]`).checked;
    });
    if (store('alerts', out)) saved('Alerts');
  });

  // ---------- Normal ranges ----------
  function numberInput(name, value, min, max, label) {
    const input = el('input');
    Object.assign(input, { type: 'number', name, value, min, max, step: 1, inputMode: 'numeric' });
    input.setAttribute('aria-label', label);
    return input;
  }

  function fillLimits(values) {
    const rows = $('limit-rows');
    rows.replaceChildren();
    LIMITS.forEach(([label, unit, w, a, min, max]) => {
      const tr = el('tr');
      const th = el('th', '', label);
      th.scope = 'row';
      const cell = (name, word) => {
        const td = el('td');
        const wrap = el('span', 'st-unit');
        wrap.append(numberInput(name, values[name], min, max, `${label}, ${word}`), el('span', '', unit));
        td.append(wrap);
        return td;
      };
      tr.append(th, cell(w, 'watch at'), cell(a, 'needs action at'));
      rows.append(tr);
    });
  }

  $('form-limits').addEventListener('submit', (e) => {
    e.preventDefault();
    const out = {};
    const err = $('limits-error');
    let bad = null;
    $('limit-rows').querySelectorAll('input').forEach((i) => i.removeAttribute('aria-invalid'));
    LIMITS.forEach(([label, unit, w, a, min, max]) => {
      const wi = $('limit-rows').querySelector(`[name="${w}"]`);
      const ai = $('limit-rows').querySelector(`[name="${a}"]`);
      const wv = Number(wi.value);
      const av = Number(ai.value);
      out[w] = wv;
      out[a] = av;
      if (bad) return;
      for (const [input, v] of [[wi, wv], [ai, av]]) {
        if (!Number.isFinite(v) || input.value === '' || v < min || v > max) {
          bad = [input, `${label}: use a number from ${min} to ${max}\u00a0${unit}.`];
          return;
        }
      }
      if (av <= wv) bad = [ai, `${label}: Needs action must be higher than Watch.`];
    });
    if (bad) {
      bad[0].setAttribute('aria-invalid', 'true');
      err.textContent = bad[1];
      err.hidden = false;
      bad[0].focus();
      return;
    }
    err.hidden = true;
    if (store('limits', out)) saved('Normal ranges');
  });

  $('limits-reset').addEventListener('click', () => {
    fillLimits(F.DEFAULTS.limits);
    $('limits-error').hidden = true;
    toast('Defaults filled in. Save ranges to keep them.');
  });

  // ---------- Account ----------
  ready.then((session) => {
    if (demo) {
      $('acct-email').textContent = 'Demo farm (sample data)';
      ['pw-new', 'pw-again', 'pw-save'].forEach((id) => {
        $(id).disabled = true;
      });
      $('pw-hint').textContent = 'Passwords can be changed when you sign in to your own farm.';
      $('sign-out').textContent = 'Leave the demo';
      return;
    }
    $('acct-email').textContent = session?.user?.email || '–';
  });

  $('form-password').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (demo) return;
    const pw = $('pw-new').value;
    const again = $('pw-again').value;
    const err = $('pw-error');
    const fail = (msg, input) => {
      err.textContent = msg;
      err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
    };
    $('pw-new').removeAttribute('aria-invalid');
    $('pw-again').removeAttribute('aria-invalid');
    if (pw.length < 8) return fail('The new password needs at least 8 characters.', $('pw-new'));
    if (pw !== again) return fail('The two passwords are not the same.', $('pw-again'));
    err.hidden = true;
    const button = $('pw-save');
    button.disabled = true;
    button.textContent = 'Changing…';
    const { error } = await window.CoopAuth.client.auth.updateUser({ password: pw });
    button.disabled = false;
    button.textContent = 'Change password';
    if (error) {
      fail(`Password not changed: ${error.message}`, $('pw-new'));
      return;
    }
    $('form-password').reset();
    toast('Password changed.');
  });

  $('sign-out').addEventListener('click', () => {
    document.querySelector('#account-menu [data-action="sign-out"]').click();
  });

  // ---------- Your data ----------
  function readLogs() {
    try {
      return JSON.parse(localStorage.getItem(F.LOG_KEY)) || {};
    } catch {
      return {};
    }
  }

  // Where the data lives: the farm's account (sync.js) or only this browser.
  const SYNC = {
    synced: 'Saved to your farm account, so every phone signed in to this farm sees the same logs. Last checked {t}.',
    syncing: 'Saving to your farm account…',
    offline: 'Offline. Changes are kept on this phone and sent when it is back online.',
    error: 'Could not reach your farm account. Changes are kept on this phone and sent later.',
    setup: 'Saved on this device only: the farm database is not set up yet.',
    demo: 'Demo: changes stay in this browser.',
  };
  const shared = () => window.CoopSync && ['synced', 'syncing', 'offline', 'error'].includes(window.CoopSync.status());
  function fillData() {
    const n = Object.keys(readLogs()).length;
    const where = shared() ? 'for this farm' : 'on this device';
    $('data-count').textContent = n ? `${n} daily ${n === 1 ? 'log' : 'logs'} saved ${where}.` : `No logs saved ${where} yet.`;
    $('data-clear-note').textContent = `Removes daily logs and alerts marked fixed ${where}.`;
    $('data-csv').disabled = !n;
    const s = window.CoopSync?.status();
    const t = window.CoopSync?.checked()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    if (SYNC[s]) $('sync-status').textContent = SYNC[s].replace('{t}', t || 'just now');
  }
  window.addEventListener('coop:sync', fillData);

  const cell = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  $('data-csv').addEventListener('click', () => {
    const logs = readLogs();
    const rows = [['house', 'date', 'deaths', 'feed_bags', 'eggs', 'logged_by', 'logged_at']];
    Object.keys(logs).sort().forEach((key) => {
      const [house, date] = key.split('|');
      const l = logs[key];
      rows.push([house, date, l.deaths, l.feed, l.eggs, l.by, l.at]);
    });
    const blob = new Blob([rows.map((r) => r.map(cell).join(',')).join('\n') + '\n'], { type: 'text/csv' });
    const a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = `coophero-logs-${new Date().toLocaleDateString('en-CA')}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $('data-clear').addEventListener('click', () => {
    if (!window.confirm(`Clear all daily logs and fixes ${shared() ? 'for the whole farm, on every phone' : 'saved on this device'}? This cannot be undone.`)) return;
    localStorage.removeItem(F.LOG_KEY);
    localStorage.removeItem(window.CoopShell.key('fixed'));
    window.CoopSync?.changed();
    fillData();
    toast(shared() ? 'Logs and fixes cleared for the farm.' : 'Logs and fixes cleared from this device.');
  });

  $('data-reset').addEventListener('click', () => {
    if (!window.confirm('Put every setting back to its default?')) return;
    localStorage.removeItem(F.SETTINGS_KEY);
    window.CoopSync?.changed();
    fillAll();
    toast('Settings reset to the defaults.');
  });

  // Look: applies straight away through CoopTheme (theme.js).
  const themeRadios = [...document.querySelectorAll('input[name="theme"]')];
  function fillTheme() {
    const now = window.CoopTheme ? window.CoopTheme.choice() : 'auto';
    themeRadios.forEach((r) => { r.checked = r.value === now; });
  }
  window.addEventListener('coop:theme', fillTheme);
  themeRadios.forEach((r) => r.addEventListener('change', () => {
    if (!r.checked || !window.CoopTheme) return;
    window.CoopTheme.set(r.value);
    toast(r.value === 'auto' ? 'Colours now match this device.' : `${r.value === 'dark' ? 'Dark' : 'Light'} colours on.`);
  }));

  function fillAll() {
    fillTheme();
    fillFarm();
    fillFlocks();
    fillLog();
    fillAlerts();
    fillLimits(load().limits);
    fillData();
  }
  fillAll();
  const note = sessionStorage.getItem('coophero:toast');
  if (note) {
    sessionStorage.removeItem('coophero:toast');
    toast(note);
  }
})();
