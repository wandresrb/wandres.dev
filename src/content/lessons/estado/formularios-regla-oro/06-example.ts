import { z } from 'zod';

const esquemaAlta = z.object({
  email: z.string().email('Email no valido'),
  edad: z.number().int().min(18, 'Debes ser mayor de edad'),
});
type Alta = z.infer<typeof esquemaAlta>; // el tipo se deriva del esquema
