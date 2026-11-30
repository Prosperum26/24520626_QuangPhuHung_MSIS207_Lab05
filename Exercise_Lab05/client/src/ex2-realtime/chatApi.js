// Gọi API Ex 2.1. Ghi tin phải kèm Firebase ID token; server lấy người gửi từ token.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

async function readJson(res) {
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** 50 tin gần nhất của phòng, cũ trước mới sau. */
export async function fetchMessages(roomId, signal) {
  return readJson(await fetch(`${API_URL}/api/v2/rooms/${roomId}/messages`, { signal }));
}

/** role 'agent' khi tin do tool WebMCP gửi (Ex 3.2), sau khi người dùng đã xác nhận. */
export async function postMessage(roomId, text, idToken, role = 'human') {
  const res = await fetch(`${API_URL}/api/v2/rooms/${roomId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
    body: JSON.stringify(role === 'human' ? { text } : { text, role }),
  });
  return readJson(res);
}
