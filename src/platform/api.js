const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export const TOKEN_KEYS = {
  admin: 'gujappa_admin_access_token',
  customer: 'gujappa_customer_access_token',
};

export function getToken(scope = 'admin') {
  try {
    return localStorage.getItem(TOKEN_KEYS[scope]) || '';
  } catch {
    return '';
  }
}

export function setToken(scope, token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEYS[scope], token);
    else localStorage.removeItem(TOKEN_KEYS[scope]);
  } catch {
    // ignore storage quota/privacy errors
  }
}

async function tryRefresh(scope) {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.accessToken && data.actorType?.toLowerCase() === scope) {
      setToken(scope, data.accessToken);
      return data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest(path, { method = 'GET', body, scope = 'admin', retry = true, headers = {} } = {}) {
  const token = scope === 'public' ? '' : getToken(scope);
  const reqHeaders = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: reqHeaders,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the GUJAPPA API server. Make sure the backend server is running and VITE_API_BASE_URL is configured.',
      0,
      'NETWORK_ERROR'
    );
  }

  if (res.status === 401 && retry && scope !== 'public' && !path.includes('/auth/')) {
    const newToken = await tryRefresh(scope);
    if (newToken) {
      return apiRequest(path, { method, body, scope, retry: false, headers });
    }
  }

  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message =
      (typeof payload === 'object' && payload?.message) ||
      `Request failed (${res.status})`;
    throw new ApiError(message, res.status, payload?.code, payload?.details);
  }

  return payload;
}

export async function downloadAuthenticatedFile(path, filename, scope = 'customer') {
  const token = getToken(scope);
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!res.ok) {
    let msg = `Download failed (${res.status})`;
    try {
      const json = await res.json();
      if (json?.message) msg = json.message;
    } catch {
      // ignore
    }
    throw new ApiError(msg, res.status);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function printAuthenticatedPdf(path, scope = 'admin') {
  const token = getToken(scope);
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    let msg = `Print preview failed (${res.status})`;
    try {
      const json = await res.json();
      if (json?.message) msg = json.message;
    } catch {
      // ignore
    }
    throw new ApiError(msg, res.status);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (win) {
    win.addEventListener('load', () => {
      try {
        win.print();
      } catch {
        // user can still print directly from opened PDF tab
      }
    });
  } else {
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = url;
    document.body.appendChild(iframe);
    iframe.onload = () => {
      iframe.contentWindow?.print();
      setTimeout(() => {
        iframe.remove();
        URL.revokeObjectURL(url);
      }, 60000);
    };
  }
}
