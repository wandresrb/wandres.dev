// src/actions/schemas.ts
import { z } from 'astro:schema';
export const suscribirInput = z.object({ email: z.string().email() });

// src/actions/schemas.test.ts
import { suscribirInput } from './schemas';

it('rechaza un email malformado', () => {
  const r = suscribirInput.safeParse({ email: 'no-es-email' });
  expect(r.success).toBe(false);
});
