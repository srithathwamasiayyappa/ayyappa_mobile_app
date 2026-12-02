const DEFAULT_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'https://backendapis.saranamayyappa.in/api/v1';

let refreshPromise: Promise<string | null> | null = null;

function clearAdminStorage() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('ayyappa_admin_token');
  localStorage.removeItem('ayyappa_admin_refresh_token');
  localStorage.removeItem('ayyappa_admin_profile');
  window.dispatchEvent(new Event('ayyappa-admin-session-expired'));
}

async function refreshAdminTokenSingleFlight(baseUrl: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const refreshToken = localStorage.getItem('ayyappa_admin_refresh_token');
      if (!refreshToken) {
        clearAdminStorage();
        return null;
      }

      const res = await fetch(`${baseUrl}/admin/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        clearAdminStorage();
        return null;
      }
      const data = await res.json();
      const newAccess = data?.accessToken || data?.token;
      if (!newAccess) {
        clearAdminStorage();
        return null;
      }
      localStorage.setItem('ayyappa_admin_token', newAccess);
      if (data?.refreshToken) {
        localStorage.setItem('ayyappa_admin_refresh_token', data.refreshToken);
      }
      return newAccess as string;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function adminFetch(
  input: string | URL,
  init: RequestInit = {},
): Promise<Response> {
  const url = typeof input === 'string' ? input : input.toString();
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('ayyappa_admin_token') : null;

  const headers = new Headers(init.headers || {});
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res = await fetch(url, { ...init, headers });

  if (res.status === 401 && !url.includes('/admin/auth/login') && !url.includes('/admin/auth/refresh')) {
    const idx = url.indexOf('/admin/');
    const baseUrl = idx > 0 ? url.slice(0, idx) : DEFAULT_API_BASE_URL;
    const newToken = await refreshAdminTokenSingleFlight(baseUrl);
    if (newToken) {
      headers.set('Authorization', `Bearer ${newToken}`);
      res = await fetch(url, { ...init, headers });
    }
  }

  return res;
}
