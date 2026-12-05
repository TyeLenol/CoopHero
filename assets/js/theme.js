/* Light or dark look for the signed-in pages.
   Loaded in <head> before the page draws, so there is no white flash.
   Choice is 'auto' (match the device), 'light' or 'dark', kept in this browser. */
(function () {
  const KEY = 'coophero:theme';
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  let printing = false;

  function choice() {
    try {
      const v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : 'auto';
    } catch {
      return 'auto';
    }
  }

  function apply() {
    const c = choice();
    const dark = !printing && (c === 'dark' || (c === 'auto' && media.matches));
    root.dataset.theme = dark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#161a16' : '#f4efe4';
  }

  function set(value) {
    try {
      if (value === 'light' || value === 'dark') localStorage.setItem(KEY, value);
      else localStorage.removeItem(KEY);
    } catch {
      /* private mode: the choice lasts for this page only */
    }
    apply();
    window.dispatchEvent(new CustomEvent('coop:theme', { detail: root.dataset.theme }));
  }

  media.addEventListener('change', () => {
    apply();
    window.dispatchEvent(new CustomEvent('coop:theme', { detail: root.dataset.theme }));
  });
  // Paper is white: always print the light look.
  window.addEventListener('beforeprint', () => { printing = true; apply(); });
  window.addEventListener('afterprint', () => { printing = false; apply(); });
  window.addEventListener('storage', (e) => { if (e.key === KEY) apply(); });

  apply();
  window.CoopTheme = { KEY, choice, set, isDark: () => root.dataset.theme === 'dark' };
})();
