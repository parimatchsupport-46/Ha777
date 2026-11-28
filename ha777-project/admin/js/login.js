/* =========================================================
   HA777 — Admin Login  |  login.js
   ========================================================= */

import { auth, isFirebaseConfigured, enablePersistentLogin } from '../firebase/config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.3.0/firebase-auth.js';
import { loginAdmin, authErrorMessage } from './auth.js';

var form     = document.getElementById('loginForm');
var emailEl  = document.getElementById('email');
var passEl   = document.getElementById('password');
var remember = document.getElementById('remember');
var errEl    = document.getElementById('loginError');
var btn      = document.getElementById('loginBtn');
var btnLabel = btn ? btn.querySelector('.btn-label') : null;
var toggle   = document.getElementById('togglePass');
var noteEl   = document.getElementById('configNote');

/* Firebase configure nahi hai to note dikhao */
if (!isFirebaseConfigured) {
  if (noteEl) {
    noteEl.textContent = 'Firebase not configured — add your details in the .env file.';
    noteEl.classList.add('show');
  }
}

/* Agar pehle se logged in hai → seedha dashboard */
if (auth) {
  enablePersistentLogin();
  onAuthStateChanged(auth, function (user) {
    if (user) window.location.replace('index.html');
  });
}

/* Password show/hide */
if (toggle && passEl) {
  toggle.addEventListener('click', function () {
    var isPass = passEl.type === 'password';
    passEl.type = isPass ? 'text' : 'password';
    toggle.classList.toggle('active', isPass);
  });
}

/* Login submit */
if (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (btn.classList.contains('loading')) return;

    errEl.textContent = '';
    errEl.classList.remove('show');

    var email = (emailEl.value || '').trim();
    var password = passEl.value || '';

    if (!email) {
      showError('Please enter your email address.');
      emailEl.focus();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      showError('Please enter a valid email address.');
      emailEl.focus();
      return;
    }

    if (!password) {
      showError('Please enter your password.');
      passEl.focus();
      return;
    }

    btn.classList.add('loading');
    btn.disabled = true;
    if (btnLabel) btnLabel.textContent = 'Logging in...';

    loginAdmin(email, password, remember.checked)
      .then(function () {
        if (btnLabel) btnLabel.textContent = 'Success';
        window.location.replace('index.html');
      })
      .catch(function (err) {
        btn.classList.remove('loading');
        btn.disabled = false;
        if (btnLabel) btnLabel.textContent = 'Login';
        showError(authErrorMessage(err.code || ''));
      });
  });
}

function showError(msg) {
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.classList.add('show');
}
