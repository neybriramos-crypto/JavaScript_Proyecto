import { db } from './storage.js';
import { getSessionUser, updateProfile, changePassword } from './profile.js';
import { logout } from './auth.js';

const session = db.getSession();
if (!session) {
  window.location.href = 'index.html';
} else {
  if (session.role === 'admin') {
    const linkAdmin = document.getElementById('link-admin');
    if (linkAdmin) linkAdmin.classList.remove('hidden');
  }
}

const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
  btnLogout.addEventListener('click', () => {
    logout();
    window.location.href = 'index.html';
  });
}

function loadProfile() {
  const s = getSessionUser();
  if (!s) return;
  const u = document.getElementById('profile-username');
  const e = document.getElementById('profile-email');
  const f = document.getElementById('profile-firstname');
  const l = document.getElementById('profile-lastname');
  if (u) u.value = s.username;
  if (e) e.value = s.email;
  if (f) f.value = s.firstName || '';
  if (l) l.value = s.lastName || '';
}
loadProfile();

const profileForm = document.getElementById('profile-form');
if (profileForm) {
  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = document.getElementById('profile-msg');
    if (msg) msg.textContent = '';
    try {
      const updates = {
        username: document.getElementById('profile-username').value.trim(),
        email: document.getElementById('profile-email').value.trim(),
        firstName: document.getElementById('profile-firstname').value.trim(),
        lastName: document.getElementById('profile-lastname').value.trim()
      };
      updateProfile(updates);
      if (msg) {
        msg.textContent = 'Perfil actualizado.';
        setTimeout(() => (msg.textContent = ''), 1800);
      }
    } catch (err) {
      if (msg) msg.textContent = err.message || 'Error al actualizar.';
    }
  });
}

const passwordForm = document.getElementById('password-form');
if (passwordForm) {
  passwordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('password-error');
    const okBox = document.getElementById('password-msg');
    if (errBox) errBox.textContent = '';
    if (okBox) okBox.textContent = '';
    try {
      const current = document.getElementById('current-password').value;
      const next = document.getElementById('new-password').value;
      await changePassword(current, next);
      if (okBox) {
        okBox.textContent = 'Contraseña actualizada.';
        setTimeout(() => (okBox.textContent = ''), 1800);
      }
      document.getElementById('current-password').value = '';
      document.getElementById('new-password').value = '';
    } catch (err) {
      if (errBox) errBox.textContent = err.message || 'Error al cambiar contraseña.';
    }
  });
}