import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// H2-07: llms.txt và robots.txt là contract công bố cho agent; test giữ chúng khớp với code.
// Vitest chạy ở thư mục client/.
const read = (file) => readFileSync(resolve('public', file), 'utf8');

describe('public/llms.txt (H2-07)', () => {
  const llms = read('llms.txt');

  it.each(['queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal'])('documents the %s tool', (name) => {
    expect(llms).toContain(name);
  });

  it.each([
    'GET /api/v2/reels ',
    'GET /api/v2/reels/:id/telemetry',
    'GET /api/v2/reels/:id/ban-timeline',
    'POST /api/v2/appeals',
    'GET /api/v2/appeals',
  ])('lists endpoint %s', (endpoint) => {
    expect(llms).toContain(endpoint);
  });

  it('states the safety policies and the published limits', () => {
    expect(llms).toMatch(/requestUserInteraction/);
    expect(llms).toMatch(/100 requests? per minute/);
    expect(llms).toMatch(/10 requests? per minute/);
    expect(llms).toMatch(/untrusted/i);
    expect(llms).not.toMatch(/BẢN NHÁP/);
  });
});

describe('public/robots.txt (H2-07)', () => {
  const robots = read('robots.txt');

  it('keeps crawlers out of the API and the agent/chat screens but allows llms.txt', () => {
    expect(robots).toMatch(/^Disallow: \/api\/$/m);
    expect(robots).toMatch(/^Disallow: \/copilot$/m);
    expect(robots).toMatch(/^Disallow: \/chat$/m);
    expect(robots).toMatch(/^Allow: \/llms\.txt$/m);
  });
});
