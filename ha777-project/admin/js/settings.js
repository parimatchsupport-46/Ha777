/* =========================================================
   HA777 Admin — Settings  |  settings.js
   ========================================================= */

import { requireAuth } from './auth.js';

document.addEventListener('DOMContentLoaded', function () {

  document.body.classList.add('auth-pending');
  requireAuth(function (session) {
    document.body.classList.remove('auth-pending');
    initSettings(session);
  });
});

function initSettings(session) {

  var userEl = document.getElementById('adminUser');
  if (userEl && session && session.email) userEl.textContent = session.email;

  var btn = document.getElementById('saveSettingsBtn');

  if (btn) {
    btn.addEventListener('click', function () {
      btn.textContent = 'Settings Saved ✓';
      btn.classList.add('saved');

      setTimeout(function () {
        btn.textContent = 'Save Settings';
        btn.classList.remove('saved');
      }, 1800);
    });
  }

}
