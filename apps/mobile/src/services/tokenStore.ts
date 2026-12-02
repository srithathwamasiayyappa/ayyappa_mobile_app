import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEYS = {
  ACCESS_TOKEN: 'ayyappa_access_token',
  REFRESH_TOKEN: 'ayyappa_refresh_token',
  ACTIVE_ROLE: 'ayyappa_active_role',
  ROLES: 'ayyappa_user_roles',
  DK_STATUS: 'ayyappa_dk_status',
};

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    } catch {}
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(key);
    } catch {}
    return null;
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch {}
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const TokenStore = {
  async saveTokens(params: {
    accessToken?: string | null;
    refreshToken?: string | null;
    activeRole?: string | null;
    roles?: string[] | null;
    dharmaKarthaStatus?: string | null;
  }): Promise<void> {
    if (params.accessToken) await setItem(KEYS.ACCESS_TOKEN, params.accessToken);
    if (params.refreshToken) await setItem(KEYS.REFRESH_TOKEN, params.refreshToken);
    if (params.activeRole) await setItem(KEYS.ACTIVE_ROLE, params.activeRole);
    if (params.roles) await setItem(KEYS.ROLES, JSON.stringify(params.roles));
    if (params.dharmaKarthaStatus) await setItem(KEYS.DK_STATUS, params.dharmaKarthaStatus);
  },

  async getAccessToken(): Promise<string | null> {
    return getItem(KEYS.ACCESS_TOKEN);
  },

  async getRefreshToken(): Promise<string | null> {
    return getItem(KEYS.REFRESH_TOKEN);
  },

  async getActiveRole(): Promise<string | null> {
    return getItem(KEYS.ACTIVE_ROLE);
  },

  async setActiveRole(role: string): Promise<void> {
    await setItem(KEYS.ACTIVE_ROLE, role);
  },

  async getRoles(): Promise<string[]> {
    const raw = await getItem(KEYS.ROLES);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  async getDharmaKarthaStatus(): Promise<string> {
    return (await getItem(KEYS.DK_STATUS)) || 'NONE';
  },

  async clear(): Promise<void> {
    await Promise.all([
      deleteItem(KEYS.ACCESS_TOKEN),
      deleteItem(KEYS.REFRESH_TOKEN),
      deleteItem(KEYS.ACTIVE_ROLE),
      deleteItem(KEYS.ROLES),
      deleteItem(KEYS.DK_STATUS),
    ]);
  },
};
