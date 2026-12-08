/**
 * Ngưỡng badge của HUD (slide 30), giống client/src/features/reels/RecoilTelemetryHud.jsx.
 * @param {number} fps
 */
export function badgeFor(fps) {
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}
