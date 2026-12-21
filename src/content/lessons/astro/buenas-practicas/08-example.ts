import { z } from 'astro:schema';

const esquema = z.object({
  email: z.string().email(),
  edad: z.coerce.number().int().min(18).max(120),
});

const resultado = esquema.safeParse(datosCrudos);
if (!resultado.success) {
  // rechaza: nunca dejes pasar lo que no encaja
}
// a partir de aqui, resultado.data es un valor tipado y de confianza
