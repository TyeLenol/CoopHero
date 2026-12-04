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

  window.CoopShell = { $, el, toast, ready: Promise.resolve(null), ok: false };

  if (!configured || !client) {
    window.location.replace('login.html');
    return;
  }
  window.CoopShell.ok = true;

  // ---------- Auth ----------
  let leaving = false;
  function toLogin() {
    if (leaving) return;
    leaving = true;
    window.location.replace('login.html');
  }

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
      await client.auth.signOut();
      toLogin();
    }
  });

  // ---------- Pages that don't exist yet ----------
  document.querySelectorAll('a[aria-disabled="true"]').forEach((link) => {
    link.addEventListener('click', () => toast(link.textContent.trim() + ' is coming soon.'));
  });
})();
