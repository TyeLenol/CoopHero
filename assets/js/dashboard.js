// Placeholder dashboard: only checks the owner is signed in.
(function () {
  const { client, configured, requireSession } = window.CoopAuth;

  if (!configured || !client) {
    window.location.replace('login.html');
    return;
  }

  requireSession().then((session) => {
    if (!session) return;
    document.getElementById('user-email').textContent = session.user.email;
    document.getElementById('avatar').textContent = session.user.email.charAt(0).toUpperCase();
    document.body.hidden = false;
  });

  let leaving = false;
  function toLogin() {
    if (leaving) return;
    leaving = true;
    window.location.replace('login.html');
  }

  // Signed out (here, in another tab, or session expired): go back to sign-in.
  client.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') toLogin();
  });

  document.getElementById('sign-out').addEventListener('click', async () => {
    await client.auth.signOut();
    toLogin();
  });
})();
