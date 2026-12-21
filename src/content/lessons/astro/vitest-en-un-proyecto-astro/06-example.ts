import { describe, it, expect, vi, beforeEach } from 'vitest';

// sustituye el modulo de datos entero antes de importar lo que lo usa
vi.mock('./db', () => ({
  guardarUsuario: vi.fn(async (u) => ({ id: 'u1', ...u })),
}));

import { registrar } from './usuarios';
import { guardarUsuario } from './db';

beforeEach(() => vi.clearAllMocks());

it('persiste y devuelve el usuario con id', async () => {
  const u = await registrar({ email: 'a@b.co' });
  expect(guardarUsuario).toHaveBeenCalledOnce();
  expect(u.id).toBe('u1');
});
