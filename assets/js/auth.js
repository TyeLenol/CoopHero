// Shared auth helpers used by every page that needs Supabase.
// Exposes window.CoopAuth.
(function () {
  const cfg = window.COOPHERO_CONFIG || {};
  const configured =
    typeof cfg.supabaseUrl === 'string' &&
    cfg.supabaseUrl.startsWith('https://') &&
    typeof cfg.supabaseAnonKey === 'string' &&
    !cfg.supabaseAnonKey.startsWith('YOUR_');

  let client = null;
  if (configured && window.supabase) {
    client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  }

  function pageUrl(file) {
    return new URL(file, window.location.href).href;
  }

  async function getSession() {
    if (!client) return null;
    const { data } = await client.auth.getSession();
    return data.session;
  }

  // Call on protected pages: sends visitors who are not signed in to the login page.
  async function requireSession() {
    const session = await getSession();
    if (!session) {
      window.location.replace('login.html');
      return null;
    }
    return session;
  }

  function friendlyError(error) {
    const msg = (error && error.message) || '';
    if (/invalid login credentials/i.test(msg)) return 'Wrong email or password. Try again.';
    if (/email not confirmed/i.test(msg)) return 'Confirm your email address first, then sign in.';
    if (/rate limit|too many/i.test(msg)) return 'Too many attempts. Wait a minute and try again.';
    if (/password should be at least/i.test(msg)) return 'Password must be at least 8 characters.';
    if (/failed to fetch|network/i.test(msg)) return 'Can’t reach the server. Check your connection.';
    return msg || 'Something went wrong. Try again.';
  }

  window.CoopAuth = { client, configured, getSession, requireSession, friendlyError, pageUrl };
})();
