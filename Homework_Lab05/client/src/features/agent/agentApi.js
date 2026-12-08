import { apiFetch } from '../../lib/api.js';

// HW2: API cho 3 tool WebMCP và trang /copilot.
export const fetchTelemetry = (reelId) => apiFetch(`/api/v2/reels/${reelId}/telemetry`);
export const fetchBanTimeline = (reelId) => apiFetch(`/api/v2/reels/${reelId}/ban-timeline`);
export const stageAppeal = (body, token) => apiFetch('/api/v2/appeals', { method: 'POST', body, token });
export const fetchAppeals = (signal) => apiFetch('/api/v2/appeals', { signal });
