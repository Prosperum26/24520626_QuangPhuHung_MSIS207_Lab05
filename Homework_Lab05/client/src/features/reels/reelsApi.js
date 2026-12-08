import { apiFetch } from '../../lib/api.js';

/** @param {AbortSignal} signal huỷ request khi rời trang (AbortController) */
export const fetchReels = (signal) => apiFetch('/api/v2/reels', { signal });

/**
 * Ký kháng nghị cho một reel. Server trả 201 { endorsements } hoặc ném ApiError 409 nếu đã ký.
 * @param {string} id
 * @param {string} token Firebase ID token
 */
export const endorseReel = (id, token) => apiFetch(`/api/v2/reels/${id}/signatures`, { method: 'POST', token });
