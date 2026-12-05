// Settings page: farm details, flocks, daily log, alerts, normal ranges,
// account and this device's data. Settings are kept in this browser under
// CoopFarm.SETTINGS_KEY; farm.js reads them on every page.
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

  const houses = Object.keys(data.flocks);

  function load() {
    return F.settings();
  }

  function store(part, value) {
    const all = load();
    all[part] = value;
    try {
      localStorage.setItem(F.SETTINGS_KEY, JSON.stringify(all));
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

  function fillFlocks() {
    const own = load().flocks;
    const list = $('flock-list');
    list.replaceChildren();
    houses.forEach((house, i) => {
      const base = data.flocks[house];
      const mine = own[house] || {};
      const box = el('fieldset', 'st-flock');
      box.dataset.house = house;
      const legend = el('legend');
      legend.append(el('b', '', house), el('span', '', ` ${F.kindText(base)}, ${F.ageText(base)}`));
      box.append(legend);

      const breed = el('select');
      breed.name = 'breed';
      const options = BREEDS[base.type].includes(base.breed) ? BREEDS[base.type] : [base.breed, ...BREEDS[base.type]];
      options.forEach((b) => breed.append(new Option(b, b)));
      breed.value = mine.breed || base.breed;
      box.append(field(`fl-breed-${i}`, 'Breed', breed));

      const placed = el('input');
      Object.assign(placed, { type: 'number', name: 'placed', min: 1, max: 100000, step: 1, inputMode: 'numeric', required: true });
      placed.value = mine.placed || base.placed;
      box.append(field(`fl-placed-${i}`, 'Birds placed', placed));

      if (base.type !== 'layer') {
        const days = el('input');
        Object.assign(days, { type: 'number', name: 'days', min: 28, max: 70, step: 1, inputMode: 'numeric', required: true });
        days.value = mine.days || base.days;
        box.append(field(`fl-days-${i}`, 'Sell at day', days));
      }
      list.append(box);
    });
  }

  $('form-flocks').addEventListener('submit', (e) => {
    e.preventDefault();
    const out = {};
    let bad = null;
    $('flock-list').querySelectorAll('.st-flock').forEach((box) => {
      const house = box.dataset.house;
      const base = data.flocks[house];
      const get = (n) => box.querySelector(`[name="${n}"]`);
      const placed = get('placed');
      const deadSoFar = base.deadBefore + base.deaths.reduce((t, d) => t + (d || 0), 0);
      const p = Math.round(Number(placed.value));
      const placedOk = p > deadSoFar && p <= 100000;
      placed.setAttribute('aria-invalid', String(!placedOk));
      if (!placedOk && !bad) bad = [placed, `${house}: birds placed must be more than the ${deadSoFar} that have died.`];
      const entry = { breed: get('breed').value, placed: p };
      const days = get('days');
      if (days) {
        const d = Math.round(Number(days.value));
        const daysOk = d >= Math.max(28, base.day) && d <= 70;
        days.setAttribute('aria-invalid', String(!daysOk));
        if (!daysOk && !bad) bad = [days, `${house}: sell at a day from ${Math.max(28, base.day)} to 70.`];
        entry.days = d;
      }
      out[house] = entry;
    });
    if (bad) {
      bad[0].focus();
      toast(bad[1]);
      return;
    }
    if (store('flocks', out)) saved('Flocks');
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

  function fillData() {
    const n = Object.keys(readLogs()).length;
    $('data-count').textContent = n
      ? `${n} daily ${n === 1 ? 'log' : 'logs'} saved on this device.`
      : 'No logs saved on this device yet.';
    $('data-csv').disabled = !n;
  }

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
    if (!window.confirm('Clear all daily logs and fixes saved on this device? This cannot be undone.')) return;
    localStorage.removeItem(F.LOG_KEY);
    localStorage.removeItem('coophero:fixed');
    fillData();
    toast('Logs and fixes cleared from this device.');
  });

  $('data-reset').addEventListener('click', () => {
    if (!window.confirm('Put every setting back to its default?')) return;
    localStorage.removeItem(F.SETTINGS_KEY);
    fillAll();
    toast('Settings reset to the defaults.');
  });

  // Look: applies straight away through CoopTheme (theme.js).
  const themeRadios = [...document.querySelectorAll('input[name="theme"]')];
  function fillTheme() {
    const now = window.CoopTheme ? window.CoopTheme.choice() : 'auto';
    themeRadios.forEach((r) => { r.checked = r.value === now; });
  }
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
})();
