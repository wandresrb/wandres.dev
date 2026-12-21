import { z } from "zod";

const esquemaRegistro = z.object({
  email: z.string().email("Introduce un correo valido"),
  password: z.string().min(8, "Minimo 8 caracteres"),
  confirmar: z.string(),
  edad: z.number().int().min(18, "Debes ser mayor de edad"),
});

// El tipo se deriva del esquema: una sola verdad, no dos
type Registro = z.infer<typeof esquemaRegistro>;
