/**
 * Application global constants and enum definitions.
 */
export const APP_TITLE = import.meta.env.VITE_APP_TITLE || 'ConnectSphere';
export const APP_VERSION = '1.0.0-phase1';

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

export const NOTIFICATION_TYPES = {
  LIKE: 'LIKE',
  COMMENT: 'COMMENT',
  FOLLOW: 'FOLLOW',
  MENTION: 'MENTION',
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'cs_auth_token',
  USER_DATA: 'cs_user_data',
  THEME: 'cs_theme_preference',
};
