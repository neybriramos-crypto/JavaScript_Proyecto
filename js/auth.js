import { db } from './storage.js';
import { sha256, validators, uuid } from './utils.js';

export async function seedIfEmpty() {
  const users = db.getUsers();
  if (users.length === 0) {
    const passwordHash = await sha256('Admin1234!');
    const admin = {
      id: uuid(),
      email: 'admin@example.com',
      username: 'admin',
      passwordHash,
      firstName: 'Admin',
      lastName: 'Principal',
      role: 'admin',
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    users.push(admin);
    db.setUsers(users);
  }
}

export async function login(email, password, remember) {
  if (typeof email === 'string') email = email.trim().toLowerCase();
  if (!validators.email(email)) throw new Error('Email inválido.');
  if (!validators.password(password)) throw new Error('Contraseña inválida (mín 8, mayúsc/minúsc/número).');

  const users = db.getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !user.active) throw new Error('Usuario no encontrado o inactivo.');

  const hash = await sha256(password);
  if (hash !== user.passwordHash) throw new Error('Credenciales incorrectas.');

  db.setSession(user);
  if (remember) db.setRemember(email); else db.clearRemember();
  return user;
}

export async function register({ username, email, password, firstName, lastName, role = 'user' }) {
  if (typeof email === 'string') email = email.trim().toLowerCase();
  username = (username || '').trim();
  firstName = (firstName || '').trim();
  lastName = (lastName || '').trim();

  if (!validators.username(username)) throw new Error('Usuario inválido (3-20, letras/números ._-).');
  if (!validators.email(email)) throw new Error('Email inválido.');
  if (!validators.password(password)) throw new Error('Contraseña inválida (mín 8, mayúsc/minúsc/número).');
  if (!validators.name(firstName) || !validators.name(lastName)) throw new Error('Nombres/Apellidos inválidos.');

  const users = db.getUsers();
  const exists = users.some(u =>
    u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase()
  );
  if (exists) throw new Error('Usuario o email ya registrado.');

  const passwordHash = await sha256(password);
  const newUser = {
    id: uuid(),
    email,
    username,
    passwordHash,
    firstName,
    lastName,
    role,
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  users.push(newUser);
  db.setUsers(users);
  db.setSession(newUser);
  return newUser;
}

export function logout() {
  db.clearSession();
}

export function getRememberedEmail() {
  return db.getRemember();
}