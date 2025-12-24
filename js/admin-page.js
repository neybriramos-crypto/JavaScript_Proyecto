import { db } from './storage.js';
import { listUsers, createUser, updateUser, deleteUser } from './admin.js';
import { logout } from './auth.js';

const session = db.getSession();
if (!session) {
  window.location.href = 'index.html';
} else if (session.role !== 'admin') {
  window.location.href = 'profile.html';
}

const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
  btnLogout.addEventListener('click', () => {
    logout();
    window.location.href = 'index.html';
  });
}

function renderUsers(filter = '') {
  const tbody = document.getElementById('users-table');
  if (!tbody) return;
  tbody.innerHTML = '';
  const users = listUsers(filter);
  users.forEach(u => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-gray-700/30';
    tr.innerHTML = `
      <td class="px-4 py-2">${u.username}</td>
      <td class="px-4 py-2">${u.email}</td>
      <td class="px-4 py-2">${u.firstName} ${u.lastName}</td>
      <td class="px-4 py-2"><span class="px-2 py-1 rounded text-xs ${u.role === 'admin' ? 'bg-purple-600' : 'bg-gray-600'}">${u.role}</span></td>
      <td class="px-4 py-2">${u.active ? 'Sí' : 'No'}</td>
      <td class="px-4 py-2">
        <button class="btn-edit px-2 py-1 bg-indigo-500 rounded mr-2" data-id="${u.id}">Editar</button>
        <button class="btn-delete px-2 py-1 bg-red-600 rounded" data-id="${u.id}">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}
renderUsers();

const searchInput = document.getElementById('search');
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    renderUsers(e.target.value);
  });
}

function openCrudModal({ mode, user = null }) {
  const dlg = document.getElementById('crud-modal');
  if (!dlg) return;
  document.getElementById('crud-error').textContent = '';
  document.getElementById('crud-title').textContent = mode === 'create' ? 'Crear usuario' : 'Editar usuario';
  document.getElementById('crud-username').value = user ? user.username : '';
  document.getElementById('crud-email').value = user ? user.email : '';
  document.getElementById('crud-password').value = '';
  document.getElementById('crud-firstname').value = user ? user.firstName : '';
  document.getElementById('crud-lastname').value = user ? user.lastName : '';
  document.getElementById('crud-role').value = user ? user.role : 'user';
  document.getElementById('crud-active').checked = user ? !!user.active : true;

  dlg.showModal();

  const saveBtn = document.getElementById('crud-save');
  if (!saveBtn) return;

  saveBtn.onclick = async (ev) => {
    ev.preventDefault();
    try {
      const payload = {
        username: document.getElementById('crud-username').value.trim(),
        email: document.getElementById('crud-email').value.trim(),
        password: document.getElementById('crud-password').value,
        firstName: document.getElementById('crud-firstname').value.trim(),
        lastName: document.getElementById('crud-lastname').value.trim(),
        role: document.getElementById('crud-role').value,
        active: document.getElementById('crud-active').checked
      };
      if (mode === 'create') {
        await createUser(payload);
        document.getElementById('admin-msg').textContent = 'Usuario creado.';
      } else {
        const updates = { ...payload };
        delete updates.password;
        updateUser(user.id, updates);
        document.getElementById('admin-msg').textContent = 'Usuario actualizado.';
      }
      setTimeout(() => (document.getElementById('admin-msg').textContent = ''), 1800);
      renderUsers(document.getElementById('search') ? document.getElementById('search').value : '');
      dlg.close();
    } catch (err) {
      document.getElementById('crud-error').textContent = err.message || 'Error al guardar.';
    }
  };
}

const btnCreate = document.getElementById('btn-create-user');
if (btnCreate) btnCreate.addEventListener('click', () => openCrudModal({ mode: 'create' }));

const usersTable = document.getElementById('users-table');
if (usersTable) {
  usersTable.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.btn-edit');
    const delBtn = e.target.closest('.btn-delete');
    if (editBtn) {
      const id = editBtn.dataset.id;
      const user = listUsers().find(u => u.id === id);
      openCrudModal({ mode: 'edit', user });
    }
    if (delBtn) {
      const id = delBtn.dataset.id;
      deleteUser(id);
      renderUsers(document.getElementById('search') ? document.getElementById('search').value : '');
      const msg = document.getElementById('admin-msg');
      if (msg) {
        msg.textContent = 'Usuario eliminado.';
        setTimeout(() => (msg.textContent = ''), 1800);
      }
    }
  });
}
