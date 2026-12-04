// Lets the owner choose a new password after clicking the emailed reset link.
(function () {
  const { client, configured, friendlyError } = window.CoopAuth;
  const form = document.getElementById('reset-form');
  const status = document.getElementById('reset-status');
  const button = form.querySelector('button[type="submit"]');
  const notice = document.getElementById('config-notice');

  function setStatus(text, kind) {
    status.textContent = text;
    status.dataset.kind = kind || '';
    status.hidden = !text;
  }

  if (!configured || !client) {
    notice.hidden = false;
    button.disabled = true;
    return;
  }

  // The reset link signs the user in with a short-lived recovery session.
  client.auth.getSession().then(({ data }) => {
    if (!data.session) {
      setStatus('This reset link is invalid or has expired. Request a new one from the sign-in page.', 'error');
      button.disabled = true;
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const password = form.password.value;
    if (password !== form.confirm.value) {
      setStatus('Passwords don’t match.', 'error');
      form.confirm.focus();
      return;
    }

    button.disabled = true;
    const { error } = await client.auth.updateUser({ password });
    button.disabled = false;

    if (error) {
      setStatus(friendlyError(error), 'error');
      return;
    }
    setStatus('Password updated. Taking you to your dashboard…', 'success');
    setTimeout(() => window.location.replace('dashboard.html'), 1200);
  });
})();
