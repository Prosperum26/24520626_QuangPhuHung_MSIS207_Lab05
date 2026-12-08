import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

describe('API robots.txt (H2-07)', () => {
  it('disallows crawling the whole API host', async () => {
    const res = await request(createApp()).get('/robots.txt');
    expect(res.status).toBe(200);
    expect(res.type).toBe('text/plain');
    expect(res.text).toBe('User-agent: *\nDisallow: /\n');
  });
});
