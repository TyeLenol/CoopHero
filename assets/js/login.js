// Sign-in and "forgot password" behaviour for login.html.
(function () {
  const { client, configured, getSession, friendlyError, pageUrl } = window.CoopAuth;

  const views = {
    signin: document.getElementById('view-signin'),
    forgot: document.getElementById('view-forgot'),
  };
  const notice = document.getElementById('config-notice');

  function show(name) {
    Object.entries(views).forEach(([key, el]) => {
      el.hidden = key !== name;
    });
    const first = views[name].querySelector('input');
    if (first) first.focus();
  }

  function setStatus(el, text, kind) {
    el.textContent = text;
    el.dataset.kind = kind || '';
    el.hidden = !text;
  }

  function setBusy(button, busy, label) {
    button.disabled = busy;
    button.textContent = busy ? 'Please wait…' : label;
  }

  if (!configured || !client) {
    notice.hidden = false;
    document.querySelectorAll('form button[type="submit"]').forEach((b) => {
      b.disabled = true;
    });
  } else {
    // Already signed in? Go straight to the dashboard.
    getSession().then((session) => {
      if (session) window.location.replace('dashboard.html');
    });
  }

  // --- Sign in ---
  const signinForm = document.getElementById('signin-form');
  const signinStatus = document.getElementById('signin-status');
  const signinBtn = signinForm.querySelector('button[type="submit"]');
  const passwordInput = document.getElementById('password');

  document.getElementById('show-password').addEventListener('change', (e) => {
    passwordInput.type = e.target.checked ? 'text' : 'password';
  });

  signinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!signinForm.reportValidity()) return;
    setStatus(signinStatus, '');
    setBusy(signinBtn, true, 'Sign in');

    sessionStorage.removeItem('coophero-demo');
    const { error } = await client.auth.signInWithPassword({
      email: signinForm.email.value.trim(),
      password: passwordInput.value,
    });

    if (error) {
      setBusy(signinBtn, false, 'Sign in');
      setStatus(signinStatus, friendlyError(error), 'error');
      passwordInput.focus();
      return;
    }
    window.location.replace('dashboard.html');
  });

  // --- Forgot password ---
  const forgotForm = document.getElementById('forgot-form');
  const forgotStatus = document.getElementById('forgot-status');
  const forgotBtn = forgotForm.querySelector('button[type="submit"]');

  document.getElementById('to-forgot').addEventListener('click', () => {
    forgotForm.email.value = signinForm.email.value;
    setStatus(forgotStatus, '');
    show('forgot');
  });
  document.getElementById('to-signin').addEventListener('click', () => show('signin'));

  forgotForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!forgotForm.reportValidity()) return;
    setBusy(forgotBtn, true, 'Send reset link');

    const { error } = await client.auth.resetPasswordForEmail(forgotForm.email.value.trim(), {
      redirectTo: pageUrl('reset-password.html'),
    });

    setBusy(forgotBtn, false, 'Send reset link');
    if (error) {
      setStatus(forgotStatus, friendlyError(error), 'error');
      return;
    }
    // Same message whether or not the account exists, so emails can't be probed.
    setStatus(
      forgotStatus,
      'If that email has an account, a reset link is on its way. Check your inbox.',
      'success'
    );
  });
})();
