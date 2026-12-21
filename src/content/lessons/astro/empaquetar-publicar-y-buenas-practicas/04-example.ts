import { z } from 'astro/zod';

const esquema = z.object({
  saludo: z.string().default('hola'),
  intensidad: z.number().min(1).max(10).default(3),
});

export default function miIntegracion(opciones: unknown) {
  const opts = esquema.parse(opciones);
  return { name: 'astro-mi-integracion', hooks: { /* ... */ } };
}
