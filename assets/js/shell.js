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

  window.CoopShell = { $, el, toast, ready: Promise.resolve(null), ok: false, demo: false };

  // ---------- Demo mode ----------
  // dashboard.html?demo opens the dashboard with sample data and no sign-in.
  // The choice is kept for this browser tab so Live and Houses stay in the demo.
  const DEMO_KEY = 'coophero-demo';
  if (new URLSearchParams(window.location.search).has('demo')) {
    sessionStorage.setItem(DEMO_KEY, '1');
  }
  const demo = sessionStorage.getItem(DEMO_KEY) === '1';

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
    $('menu-email').textContent = 'Demo farm, sample data';
    const signOut = document.querySelector('[data-action="sign-out"]');
    if (signOut) signOut.textContent = 'Leave demo';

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
      $('account-button').textContent = email.charAt(0).toUpperCase() || '?';
      $('account-button').setAttribute('aria-label', 'Account: ' + email);
      $('menu-email').textContent = email;
      document.body.hidden = false;
      return session;
    });
  }

  // ---------- Account menu ----------
  const menuButton = $('account-button');
  const menu = $('account-menu');
  const items = () => [...menu.querySelectorAll('[role="menuitem"]')];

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

  menu.addEventListener('click', async (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'settings') {
      closeMenu(true);
      toast('Account settings are coming soon.');
    } else if (action === 'sign-out') {
      if (demo) {
        leaveDemo();
        return;
      }
      await client.auth.signOut();
      toLogin();
    }
  });

  // ---------- Pages that don't exist yet ----------
  document.querySelectorAll('a[aria-disabled="true"]').forEach((link) => {
    link.addEventListener('click', () => toast((link.dataset.name || link.textContent.trim()) + ' is coming soon.'));
  });
})();
