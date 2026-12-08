/**
 * Utilidades de manejo de sesión y decodificación de JWT en localStorage.
 *
 * Extrae los claims personalizados emitidos por el backend Django
 * ('username', 'email', 'is_staff', 'exp') sin dependencias externas.
 */

const ACCESS_KEY = 'concesionaria_access_token';
const REFRESH_KEY = 'concesionaria_refresh_token';

/** Guarda el par de tokens JWT en localStorage. */
export function saveTokens(access, refresh) {
  if (access) localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

/** Obtiene el Access Token vigente desde localStorage. */
export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

/** Obtiene el Refresh Token desde localStorage. */
export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

/** Elimina los tokens JWT al cerrar sesión o expirar credenciales. */
export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

/**
 * Decodifica el payload Base64Url de un JWT para leer datos del usuario.
 * Retorna null si el token no existe o tiene formato inválido.
 */
export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

/** Construye el objeto de usuario actual a partir del Access Token guardado. */
export function getCurrentUserFromStorage() {
  const token = getAccessToken();
  const payload = decodeJwtPayload(token);
  if (!payload) return null;

  return {
    id: payload.user_id,
    username: payload.username || 'usuario',
    email: payload.email || '',
    isStaff: Boolean(payload.is_staff),
  };
}
