import { apiFetch } from '../../lib/api.js';

// HW3: ghi tin phải kèm Firebase ID token; server lấy người gửi từ token.

/** 50 tin gần nhất của phòng, cũ trước mới sau. */
export const fetchMessages = (roomId, signal) => apiFetch(`/api/v2/rooms/${roomId}/messages`, { signal });

export const postMessage = (roomId, text, token) =>
  apiFetch(`/api/v2/rooms/${roomId}/messages`, { method: 'POST', body: { text }, token });
