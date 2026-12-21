// data/usuarios.ts
import { query } from "@solidjs/router";

export const getUsuario = query(async (id: string) => {
  const res = await fetch(`/api/usuarios/${id}`);
  if (!res.ok) throw new Error("usuario no encontrado");
  return (await res.json()) as Usuario;
}, "usuario");
