// fijar una variable publica solo para este test
import { vi, afterEach, it, expect } from 'vitest';
import { urlApi } from './config';

afterEach(() => vi.unstubAllEnvs());

it('usa la variable de entorno inyectada', () => {
  vi.stubEnv('PUBLIC_API_URL', 'https://test.local');
  expect(urlApi()).toBe('https://test.local/v1');
});
