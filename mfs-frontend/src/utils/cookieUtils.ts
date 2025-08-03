import Cookies from 'js-cookie';
import { SECURITY_CONFIG } from '../config/security';

// Cookie configuration
const COOKIE_CONFIG = {
  expires: SECURITY_CONFIG.COOKIES.MAX_AGE / (24 * 60 * 60 * 1000), // Convert to days
  secure: SECURITY_CONFIG.COOKIES.SECURE,
  sameSite: SECURITY_CONFIG.COOKIES.SAME_SITE,
  path: SECURITY_CONFIG.COOKIES.PATH,
};

// Cookie keys
export const COOKIE_KEYS = {
  TOKEN: 'token',
  REFRESH_TOKEN: 'refreshToken',
  USER: 'user',
  USER_ROLE: 'userRole',
  USER_NAME: 'userName',
  IS_AUTHENTICATED: 'isAuthenticated',
} as const;

// Token management
export const setToken = (token: string) => {
  Cookies.set(COOKIE_KEYS.TOKEN, token, COOKIE_CONFIG);
};

export const getToken = (): string | undefined => {
  return Cookies.get(COOKIE_KEYS.TOKEN);
};

export const setRefreshToken = (refreshToken: string) => {
  Cookies.set(COOKIE_KEYS.REFRESH_TOKEN, refreshToken, COOKIE_CONFIG);
};

export const getRefreshToken = (): string | undefined => {
  return Cookies.get(COOKIE_KEYS.REFRESH_TOKEN);
};

// User data management
export const setUser = (user: any) => {
  Cookies.set(COOKIE_KEYS.USER, JSON.stringify(user), COOKIE_CONFIG);
};

export const getUser = (): any => {
  const user = Cookies.get(COOKIE_KEYS.USER);
  return user ? JSON.parse(user) : null;
};

export const setUserRole = (role: string) => {
  Cookies.set(COOKIE_KEYS.USER_ROLE, role, COOKIE_CONFIG);
};

export const getUserRole = (): string => {
  return Cookies.get(COOKIE_KEYS.USER_ROLE) || 'admin';
};

export const setUserName = (name: string) => {
  Cookies.set(COOKIE_KEYS.USER_NAME, name, COOKIE_CONFIG);
};

export const getUserName = (): string => {
  return Cookies.get(COOKIE_KEYS.USER_NAME) || '';
};

// Authentication state
export const setIsAuthenticated = (isAuthenticated: boolean) => {
  Cookies.set(COOKIE_KEYS.IS_AUTHENTICATED, isAuthenticated.toString(), COOKIE_CONFIG);
};

export const getIsAuthenticated = (): boolean => {
  return Cookies.get(COOKIE_KEYS.IS_AUTHENTICATED) === 'true';
};

// Clear all authentication data
export const clearAuthData = () => {
  Object.values(COOKIE_KEYS).forEach(key => {
    Cookies.remove(key);
  });
};

// Initialize authentication data (for migration from localStorage)
export const initializeFromLocalStorage = () => {
  const token = localStorage.getItem('token');
  const refreshToken = localStorage.getItem('refreshToken');
  const user = localStorage.getItem('user');
  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');
  const isAuthenticated = localStorage.getItem('isAuthenticated');

  if (token) setToken(token);
  if (refreshToken) setRefreshToken(refreshToken);
  if (user) setUser(JSON.parse(user));
  if (userRole) setUserRole(userRole);
  if (userName) setUserName(userName);
  if (isAuthenticated) setIsAuthenticated(isAuthenticated === 'true');

  // Clear localStorage after migration
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userName');
  localStorage.removeItem('isAuthenticated');
}; 