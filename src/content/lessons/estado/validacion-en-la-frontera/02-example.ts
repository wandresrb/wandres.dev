import { z } from "zod";

const esquemaUsuario = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  nombre: z.string().min(1),
  creadoEn: z.coerce.date(),
  rol: z.enum(["admin", "editor", "lector"]),
});

// Una sola verdad: el tipo nace del esquema
export type Usuario = z.infer<typeof esquemaUsuario>;

export async function traerUsuario(id: string): Promise<Usuario> {
  const respuesta = await fetch(`/api/usuarios/${id}`);
  const crudo: unknown = await respuesta.json();
  return esquemaUsuario.parse(crudo); // aquí ocurre la comprobación real
}
