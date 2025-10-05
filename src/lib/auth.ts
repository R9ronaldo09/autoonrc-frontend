const AUTH_TOKEN_KEY = 'auth_token';

/**
 * Check if code is running in browser environment
 */
const isBrowser = (): boolean => {
  return typeof window !== 'undefined';
};

/**
 * Save authentication token to localStorage
 */
export const saveToken = (token: string): void => {
  if (isBrowser()) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  }
};

/**
 * Retrieve authentication token from localStorage
 */
export const getToken = (): string | null => {
  if (isBrowser()) {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  }
  return null;
};

/**
 * Remove authentication token from localStorage
 */
export const removeToken = (): void => {
  if (isBrowser()) {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
};

/**
 * Check if user is authenticated by verifying token existence
 */
export const isAuthenticated = (): boolean => {
  if (isBrowser()) {
    return !!localStorage.getItem(AUTH_TOKEN_KEY);
  }
  return false;
};

/**
 * Parse JWT token to get expiration date
 * @returns expiration date in milliseconds or null if invalid
 */
export const getTokenExpiration = (token: string): number | null => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000; // Convert to milliseconds
  } catch (_) {
    return null;
  }
};

/**
 * Check if token is expired
 */
export const isTokenExpired = (): boolean => {
  const token = getToken();
  if (!token) return true;
  
  const expiration = getTokenExpiration(token);
  if (!expiration) return true;
  
  return Date.now() >= expiration;
};