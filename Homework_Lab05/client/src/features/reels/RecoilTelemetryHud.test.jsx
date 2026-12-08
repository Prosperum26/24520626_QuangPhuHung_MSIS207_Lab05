import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RecoilTelemetryHud, badgeFor } from './RecoilTelemetryHud.jsx';

describe('badgeFor (H1-05, slide 30)', () => {
  it.each([
    [60.0, 'NOMINAL'],
    [59.4, 'NOMINAL'],
    [59.39, 'MARGINAL'],
    [55, 'MARGINAL'],
    [54.99, 'DESYNC'],
  ])('fps %s → %s', (fps, badge) => {
    expect(badgeFor(fps)).toBe(badge);
  });
});

describe('RecoilTelemetryHud (H1-05)', () => {
  it('shows fps, vertical recoil and sync offset like the slide example', () => {
    render(<RecoilTelemetryHud telemetry={{ fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 }} />);
    const hud = screen.getByRole('group', { name: 'Telemetry' });
    expect(hud).toHaveTextContent('60.0');
    expect(hud).toHaveTextContent('14.2°');
    expect(hud).toHaveTextContent('0 ms');
  });

  it('labels the badge with text, not only colour', () => {
    render(<RecoilTelemetryHud telemetry={{ fps: 54.8, verticalRecoilDeg: 13.9, syncOffsetMs: 41 }} />);
    const badge = screen.getByText('DESYNC');
    expect(badge).toHaveAttribute('data-state', 'DESYNC');
  });
});
