// URL server lấy từ biến công khai VITE_API_URL (không phải secret).
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * fetch JSON tới API. Truyền `signal` (AbortController) để huỷ khi component unmount
 * và `token` (Firebase ID token) cho route ghi. Lỗi HTTP ném ApiError kèm status,
 * ví dụ 409 khi endorse lần hai.
 * @param {string} path
 * @param {{ method?: string, body?: unknown, token?: string | null, signal?: AbortSignal }} [options]
 */
export async function apiFetch(path, { method = 'GET', body, token, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `HTTP ${res.status}`);
  return data;
}
