// Shared page shell for signed-in pages: sign-in guard, account menu,
// "coming soon" links and a toast. Exposes window.CoopShell.
(function () {
  const { client, configured, requireSession } = window.CoopAuth;

  const $ = (id) => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  // ---------- Toast ----------
  let toastTimer;
  function toast(message) {
    const t = $('toast');
    if (!t) return;
    t.textContent = message;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      t.hidden = true;
    }, 2400);
  }

  // ---------- Demo mode ----------
  // dashboard.html?demo opens the dashboard with sample data and no sign-in.
  // The choice is kept for this browser tab so Live and Houses stay in the demo.
  const DEMO_KEY = 'coophero-demo';
  if (new URLSearchParams(window.location.search).has('demo')) {
    sessionStorage.setItem(DEMO_KEY, '1');
  }
  const demo = sessionStorage.getItem(DEMO_KEY) === '1';

  // Storage key for farm data (settings, log, fixed). The demo keeps its own
  // copy so trying it never mixes sample logs into a real farm.
  const key = (name) => (demo ? `coophero:demo:${name}` : `coophero:${name}`);

  // who: the signed-in person's name for "Logged by" (email before the @).
  window.CoopShell = { $, el, toast, key, who: '', ready: Promise.resolve(null), ok: false, demo: false };

  let leaving = false;
  function toLogin() {
    if (leaving) return;
    leaving = true;
    window.location.replace('login.html');
  }

  function leaveDemo() {
    sessionStorage.removeItem(DEMO_KEY);
    window.location.assign('index.html');
  }

  if (demo) {
    window.CoopShell.ok = true;
    window.CoopShell.demo = true;
    $('account-button').textContent = 'D';
    $('account-button').setAttribute('aria-label', 'Demo account');

    const banner = el('div', 'demo-banner');
    banner.setAttribute('role', 'note');
    banner.append(el('span', '', 'Demo farm with sample data. Alerts and birds are not real.'));
    const exit = el('a', '', 'Back to CoopHero');
    exit.href = 'index.html';
    exit.addEventListener('click', (e) => {
      e.preventDefault();
      leaveDemo();
    });
    banner.append(exit);
    document.body.prepend(banner);
    document.body.hidden = false;
    window.CoopShell.ready = Promise.resolve({ user: { email: 'demo' }, demo: true });
  } else {
    if (!configured || !client) {
      window.location.replace('login.html');
      return;
    }
    window.CoopShell.ok = true;

    // ---------- Auth ----------
    client.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') toLogin();
    });

    window.CoopShell.ready = requireSession().then((session) => {
      if (!session) return null;
      const email = session.user.email || '';
      window.CoopShell.who = email.split('@')[0];
      $('account-button').textContent = email.charAt(0).toUpperCase() || '?';
      $('account-button').setAttribute('aria-label', 'Account: ' + email);
      document.body.hidden = false;
      return session;
    });
  }

  // ---------- Account menu ----------
  const menuButton = $('account-button');
  const menu = $('account-menu');
  const items = () => [...menu.querySelectorAll('[role="menuitem"]')];

  // Light / dark switch next to the account button (more choices in Settings > Look).
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const themeButton = el('button', 'theme-toggle');
  themeButton.type = 'button';
  function showTheme() {
    const dark = window.CoopTheme?.isDark();
    themeButton.innerHTML = dark ? SUN : MOON;
    themeButton.setAttribute('aria-label', dark ? 'Switch to light' : 'Switch to dark');
    themeButton.title = themeButton.getAttribute('aria-label');
  }
  themeButton.addEventListener('click', () => window.CoopTheme?.set(window.CoopTheme.isDark() ? 'light' : 'dark'));
  window.addEventListener('coop:theme', showTheme);
  showTheme();
  if (window.CoopTheme) menuButton.before(themeButton);

  function openMenu() {
    menu.hidden = false;
    menuButton.setAttribute('aria-expanded', 'true');
    items()[0].focus();
  }

  function closeMenu(returnFocus) {
    if (menu.hidden) return;
    menu.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    if (returnFocus) menuButton.focus();
  }

  menuButton.addEventListener('click', () => {
    if (phone.matches) {
      openDrawer(); // on phones the account options live in the sidebar
      return;
    }
    if (menu.hidden) openMenu();
    else closeMenu(true);
  });

  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && e.target !== menuButton) closeMenu(false);
  });

  menu.addEventListener('keydown', (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    if (e.key === 'Escape') closeMenu(true);
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      list[(i + 1) % list.length].focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      list[(i - 1 + list.length) % list.length].focus();
    } else if (e.key === 'Tab') closeMenu(false);
  });

  async function runAction(action) {
    if (action === 'settings') {
      window.location.assign('settings.html#account');
    } else if (action === 'sign-out') {
      if (demo) {
        leaveDemo();
        return;
      }
      await client.auth.signOut();
      toLogin();
    }
  }

  menu.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'settings') closeMenu(true);
    runAction(action);
  });

  // ---------- Phone menu: a sidebar from the left, opened with ☰ ----------
  // Built from the same links as the top bar, so the two never disagree.
  const phone = window.matchMedia('(width <= 700px)');
  const header = document.querySelector('header.nav');
  const toggle = el('button', 'nav-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Open menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'drawer');
  toggle.append(el('span', 'nav-toggle-bars'));
  header.prepend(toggle);

  const drawer = el('div', 'drawer');
  drawer.id = 'drawer';
  drawer.hidden = true;
  const scrim = el('div', 'drawer-scrim');
  const panel = el('nav', 'drawer-panel');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Menu');

  const top = el('div', 'drawer-head');
  const mark = el('span', 'brand-mark', 'CH');
  mark.setAttribute('aria-hidden', 'true');
  const close = el('button', 'drawer-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close menu');
  top.append(mark, el('span', 'brand-text', 'CoopHero'), close);

  const links = el('div', 'drawer-links');
  document.querySelectorAll('.nav-links a').forEach((a) => {
    const link = a.cloneNode(true);
    if (link.getAttribute('aria-disabled') === 'true') link.append(el('small', 'drawer-soon', 'Soon'));
    if (link.getAttribute('href') === 'alerts.html') link.append(el('small', 'drawer-count'));
    links.append(link);
  });

  const foot = el('div', 'drawer-foot');
  const who = el('div', 'drawer-who');
  const whoMark = el('span', 'drawer-avatar');
  const whoText = el('span', 'drawer-who-text');
  const whoName = el('b', '', demo ? 'Demo farm' : 'Signed in');
  const whoSub = el('span', '', demo ? 'Sample data' : '');
  whoText.append(whoName, whoSub);
  who.append(whoMark, whoText);
  const settings = el('button', 'drawer-action', 'Account settings');
  settings.type = 'button';
  settings.dataset.action = 'settings';
  const out = el('button', 'drawer-action danger', 'Sign out');
  out.type = 'button';
  out.dataset.action = 'sign-out';
  foot.append(who, settings, out);
  foot.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'settings') closeDrawer(true);
    runAction(action);
  });

  panel.append(top, el('p', 'drawer-label', 'Farm'), links, foot);
  drawer.append(scrim, panel);
  document.body.append(drawer);

  function openDrawer() {
    closeMenu(false);
    whoMark.textContent = menuButton.textContent;
    const email = (menuButton.getAttribute('aria-label') || '').replace(/^Account: /, '');
    if (!demo && email.includes('@')) whoSub.textContent = email;
    // New alerts, when this page has the alerts store loaded.
    const count = links.querySelector('.drawer-count');
    const open = window.CoopAlerts ? window.CoopAlerts.open().length : 0;
    if (count) {
      count.textContent = open ? `${open} new` : '';
      count.hidden = !open;
    }
    drawer.hidden = false;
    document.body.classList.add('drawer-open');
    toggle.setAttribute('aria-expanded', 'true');
    close.focus();
  }

  function closeDrawer(returnFocus) {
    if (drawer.hidden) return;
    drawer.hidden = true;
    document.body.classList.remove('drawer-open');
    toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggle.focus();
  }

  toggle.addEventListener('click', openDrawer);
  close.addEventListener('click', () => closeDrawer(true));
  scrim.addEventListener('click', () => closeDrawer(true));
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer(true);
    if (e.key !== 'Tab') return;
    // Keep Tab inside the open menu.
    const stops = [...panel.querySelectorAll('a[href], button')];
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  phone.addEventListener('change', () => {
    if (!phone.matches) closeDrawer(false);
  });

  // ---------- Pages that don't exist yet ----------
  document.querySelectorAll('a[aria-disabled="true"]').forEach((link) => {
    link.addEventListener('click', () => toast((link.dataset.name || link.textContent.trim()) + ' is coming soon.'));
  });
})();
