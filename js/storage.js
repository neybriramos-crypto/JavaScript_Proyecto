export const db = {
  getUsers: () => JSON.parse(localStorage.getItem('users') || '[]'),
  setUsers: (users) => localStorage.setItem('users', JSON.stringify(users)),
  getSession: () => JSON.parse(localStorage.getItem('session') || 'null'),
  setSession: (session) => localStorage.setItem('session', JSON.stringify(session)),
  clearSession: () => localStorage.removeItem('session'),
  getRemember: () => localStorage.getItem('rememberMe') || '',
  setRemember: (email) => localStorage.setItem('rememberMe', email),
  clearRemember: () => localStorage.removeItem('rememberMe')
}