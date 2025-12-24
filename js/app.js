import { seedIfEmpty, login, register, getRememberedEmail } from './auth.js';
import { db } from './storage.js';

document.addEventListener('DOMContentLoaded', async () => {
  await seedIfEmpty();

  const remembered = getRememberedEmail();
  if (remembered) {
    const emailInput = document.querySelector('#login-email');
    if (emailInput) emailInput.value = remembered;
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailRaw = document.getElementById('login-email').value;
      const email = emailRaw.trim().toLowerCase();
      const pw = document.getElementById('login-password').value;
      const remember = document.getElementById('login-remember')?.checked || false;
      const errorBox = document.getElementById('login-error');
      if (errorBox) errorBox.textContent = '';

      try {
        const user = await login(email, pw, remember);
        if (user.role === 'admin') {
          window.location.href = 'admin.html';
        } else {
          window.location.href = 'profile.html';
        }
      } catch (err) {
        if (errorBox) errorBox.textContent = err.message || 'Error al iniciar sesión.';
        console.error('Login error:', err);
      }
    });
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('reg-username').value.trim();
      const emailRaw = document.getElementById('reg-email').value;
      const email = emailRaw.trim().toLowerCase();
      const password = document.getElementById('reg-password').value;
      const firstName = document.getElementById('reg-firstname').value.trim();
      const lastName = document.getElementById('reg-lastname').value.trim();
      const errorBox = document.getElementById('register-error');
      if (errorBox) errorBox.textContent = '';

      try {
        await register({ username, email, password, firstName, lastName, role: 'user' });
        window.location.href = 'profile.html';
      } catch (err) {
        if (errorBox) errorBox.textContent = err.message || 'Error al registrar.';
        console.error('Register error:', err);
      }
    });
  }

  const registerAdminBtn = document.getElementById('register-admin');
  if (registerAdminBtn) {
    registerAdminBtn.addEventListener('click', async () => {
      const username = document.getElementById('reg-username').value.trim();
      const emailRaw = document.getElementById('reg-email').value;
      const email = emailRaw.trim().toLowerCase();
      const password = document.getElementById('reg-password').value;
      const firstName = document.getElementById('reg-firstname').value.trim();
      const lastName = document.getElementById('reg-lastname').value.trim();
      const errorBox = document.getElementById('register-error');
      if (errorBox) errorBox.textContent = '';

      try {
        await register({ username, email, password, firstName, lastName, role: 'admin' });
        window.location.href = 'admin.html';
      } catch (err) {
        if (errorBox) errorBox.textContent = err.message || 'Error al registrar.';
        console.error('Register admin error:', err);
      }
    });
  }
});