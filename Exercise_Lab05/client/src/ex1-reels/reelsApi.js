// Gọi API Ex 1.2. URL server lấy từ biến công khai VITE_API_URL (không phải secret).
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

async function readJson(res) {
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** @param {AbortSignal} signal */
export async function fetchReels(signal) {
  return readJson(await fetch(`${API_URL}/api/v2/reels`, { signal }));
}

/** @param {string} id */
export async function endorseReel(id) {
  return readJson(await fetch(`${API_URL}/api/v2/reels/${id}/endorse`, { method: 'PATCH' }));
}
