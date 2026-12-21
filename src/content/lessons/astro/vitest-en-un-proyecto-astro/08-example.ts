import { vi, afterEach, it, expect } from 'vitest';
import { haCaducado } from './sesion';

afterEach(() => vi.useRealTimers());

it('marca la sesion como caducada tras una hora', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));
  const creada = Date.now();
  vi.setSystemTime(new Date('2026-01-01T11:01:00Z'));
  expect(haCaducado(creada)).toBe(true);
});
