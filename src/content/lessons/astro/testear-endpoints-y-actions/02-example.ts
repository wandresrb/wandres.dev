// src/pages/api/notas.test.ts
import { describe, it, expect } from 'vitest';
import { GET } from './notas';

describe('GET /api/notas', () => {
  it('responde 200 con una lista', async () => {
    const context = { url: new URL('http://local/api/notas') };
    const res = await GET(context as any);

    expect(res.status).toBe(200);
    const cuerpo = await res.json();
    expect(Array.isArray(cuerpo)).toBe(true);
  });
});
