// API requests are proxied by Vite during development to the local SQLite service
export const api = {
  baseUrl: import.meta.env.VITE_API_URL ?? '/api',
  async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(localStorage.getItem('gs:token') ? { Authorization: `Bearer ${localStorage.getItem('gs:token')}` } : {}),
        ...init?.headers,
      },
    });
    // A rejected token means the session expired: sign out locally and tell the app
    if (response.status === 401 && localStorage.getItem('gs:token') && !path.startsWith('/auth/')) {
      localStorage.removeItem('gs:token');
      window.dispatchEvent(new Event('nexli:signed-out'));
      throw new Error('Your session has expired. Sign in again.');
    }
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { error?: string } | null;
      throw new Error(body?.error || `Request failed (${response.status})`);
    }
    return response.json() as Promise<T>;
  },
};
