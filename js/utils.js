export const uuid = () => crypto.randomUUID();

export async function sha256(text) {
  const enc = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export const validators = {
  email: (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e),
  username: (u) => /^[a-zA-Z0-9._-]{3,20}$/.test(u),
  password: (p) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(p),
  name: (n) => /^[A-Za-zÁÉÍÓÚÑáéíóúñ' -]{2,}$/.test((n || '').trim())
};