/**
 * Armazenamento de sessão no cliente. Usa localStorage por simplicidade nesta
 * primeira versão do frontend; quando o endpoint de refresh token for
 * implementado no backend, migrar para cookie httpOnly + refresh silencioso.
 */
const TOKEN_KEY = 'nexfleet_access_token';

export function saveToken(token: string) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}
