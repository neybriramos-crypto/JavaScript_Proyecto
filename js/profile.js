import { db } from './storage.js';
import { validators, sha256 } from './utils.js';

export function getSessionUser() {
  return db.getSession();
}

export function updateProfile({ username, email, firstName, lastName }) {
  const session = db.getSession();
  if (!session) throw new Error('No hay sesión activa.');

  username = (username || '').trim();
  email = (typeof email === 'string') ? email.trim().toLowerCase() : '';
  firstName = (firstName || '').trim();
  lastName = (lastName || '').trim();

  if (!validators.username(username)) throw new Error('Usuario inválido.');
  if (!validators.email(email)) throw new Error('Email inválido.');
  if (!validators.name(firstName) || !validators.name(lastName)) throw new Error('Nombres/Apellidos inválidos.');

  const users = db.getUsers();
  const emailTaken = users.some(u => u.email.toLowerCase() === email.toLowerCase() && u.id !== session.id);
  const usernameTaken = users.some(u => u.username.toLowerCase() === username.toLowerCase() && u.id !== session.id);
  if (emailTaken) throw new Error('Email ya en uso.');
  if (usernameTaken) throw new Error('Usuario ya en uso.');

  const updatedUsers = users.map(u => {
    if (u.id === session.id) {
      u.username = username;
      u.email = email;
      u.firstName = firstName;
      u.lastName = lastName;
      u.updatedAt = new Date().toISOString();
    }
    return u;
  });

  db.setUsers(updatedUsers);
  const updated = updatedUsers.find(u => u.id === session.id);
  db.setSession(updated);
  return updated;
}

export async function changePassword(current, next) {
  const session = db.getSession();
  if (!session) throw new Error('No hay sesión activa.');

  if (!validators.password(current) || !validators.password(next)) {
    throw new Error('Contraseñas deben cumplir políticas (mín 8, mayúsc/minúsc/número).');
  }

  const curHash = await sha256(current);
  if (curHash !== session.passwordHash) throw new Error('La contraseña actual no coincide.');

  const users = db.getUsers();
  const updatedUsers = await Promise.all(users.map(async u => {
    if (u.id === session.id) {
      u.passwordHash = await sha256(next);
      u.updatedAt = new Date().toISOString();
    }
    return u;
  }));

  db.setUsers(updatedUsers);
  const updated = updatedUsers.find(u => u.id === session.id);
  db.setSession(updated);
  return true;
}