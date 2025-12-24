import { login } from './auth.js';
import { db } from './storage.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('admin-login-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('admin-email').value.trim().toLowerCase();
    const pw = document.getElementById('admin-password').value;
    const errorBox = document.getElementById('admin-login-error');
    if (errorBox) errorBox.textContent = '';

    try {
      const user = await login(email, pw, false);
      if (user.role === 'admin') {
        window.location.href = 'admin.html';
      } else {
        if (errorBox) errorBox.textContent = 'Este usuario no tiene rol de administrador.';
        db.clearSession();
      }
    } catch (err) {
      if (errorBox) errorBox.textContent = err.message || 'Error al iniciar sesión.';
      console.error('Admin login error:', err);
    }
  });
});
