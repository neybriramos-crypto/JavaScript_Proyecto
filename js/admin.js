import { db } from './storage.js';
import { sha256, validators, uuid } from './utils.js';

export function requireAdmin() {
  const s = db.getSession();
  return !!(s && s.role === 'admin');
}

export function listUsers(filter = '') {
  const q = (filter || '').trim().toLowerCase();
  return db.getUsers()
    .filter(u => !q || u.email.toLowerCase().includes(q) || u.username.toLowerCase().includes(q))
    .sort((a, b) => a.username.localeCompare(b.username));
}

export function emailExists(email, exceptId = null) {
  return db.getUsers().some(u => u.email.toLowerCase() === email.toLowerCase() && u.id !== exceptId);
}
export function usernameExists(username, exceptId = null) {
  return db.getUsers().some(u => u.username.toLowerCase() === username.toLowerCase() && u.id !== exceptId);
}

export async function createUser({ username, email, password, firstName, lastName, role = 'user', active = true }) {
  username = (username || '').trim();
  email = (typeof email === 'string') ? email.trim().toLowerCase() : '';
  firstName = (firstName || '').trim();
  lastName = (lastName || '').trim();

  if (!validators.username(username)) throw new Error('Usuario inválido.');
  if (!validators.email(email)) throw new Error('Email inválido.');
  if (!validators.password(password)) throw new Error('Contraseña inválida.');
  if (!validators.name(firstName) || !validators.name(lastName)) throw new Error('Nombres/Apellidos inválidos.');
  if (emailExists(email) || usernameExists(username)) throw new Error('Email/Usuario ya existe.');

  const users = db.getUsers();
  users.push({
    id: uuid(),
    email,
    username,
    passwordHash: await sha256(password),
    firstName,
    lastName,
    role,
    active,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
  db.setUsers(users);
}

export function updateUser(id, { username, email, firstName, lastName, role, active }) {
  const users = db.getUsers();

  if (email) {
    email = email.trim().toLowerCase();
    if (!validators.email(email) || emailExists(email, id)) throw new Error('Email inválido o ya en uso.');
  }
  if (username) {
    username = username.trim();
    if (!validators.username(username) || usernameExists(username, id)) throw new Error('Usuario inválido o ya en uso.');
  }
  if (firstName && !validators.name(firstName)) throw new Error('Nombre inválido.');
  if (lastName && !validators.name(lastName)) throw new Error('Apellido inválido.');

  const updated = users.map(u => {
    if (u.id === id) {
      if (username) u.username = username;
      if (email) u.email = email;
      if (firstName) u.firstName = firstName;
      if (lastName) u.lastName = lastName;
      if (role) u.role = role;
      if (typeof active === 'boolean') u.active = active;
      u.updatedAt = new Date().toISOString();
    }
    return u;
  });

  db.setUsers(updated);

  const s = db.getSession();
  if (s && s.id === id) {
    const me = updated.find(u => u.id === id);
    db.setSession(me);
  }
}

export function deleteUser(id) {
  const users = db.getUsers();
  const filtered = users.filter(u => u.id !== id);
  db.setUsers(filtered);

  const s = db.getSession();
  if (s && s.id === id) db.clearSession();
}