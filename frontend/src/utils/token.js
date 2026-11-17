/**
 * JWT Token Utilities
 * Handles payload decoding, expiration verification, and session lifecycle events.
 */

/**
 * Safely decodes base64url-encoded JWT payload without external dependencies.
 * @param {string} token 
 * @returns {object|null} Decoded JSON payload or null if invalid
 */
export const decodeJwtPayload = (token) => {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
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
};

/**
 * Checks whether a given JWT access token is expired or close to expiring.
 * Uses a 5-second grace window to prevent in-flight race conditions.
 * @param {string} token 
 * @param {number} graceWindowSeconds 
 * @returns {boolean} True if expired or invalid, false if still valid
 */
export const isTokenExpired = (token, graceWindowSeconds = 5) => {
  if (!token) return true;
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.exp) return true;

  // exp is in seconds since epoch
  const currentTimestamp = Math.floor(Date.now() / 1000);
  return payload.exp <= currentTimestamp + graceWindowSeconds;
};

/**
 * Clears authentication keys from localStorage.
 */
export const clearAuthStorage = () => {
  localStorage.removeItem('zepto_token');
  localStorage.removeItem('zepto_user');
};

/**
 * Dispatches a centralized session expiry event and purges stale auth data.
 * @param {string} message 
 */
export const triggerSessionExpired = (message = 'Your session has expired. Please sign in again.') => {
  clearAuthStorage();
  window.dispatchEvent(
    new CustomEvent('zepto_auth_expired', {
      detail: { message },
    })
  );
};
