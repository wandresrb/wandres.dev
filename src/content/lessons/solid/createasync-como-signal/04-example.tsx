import { query, createAsync } from "@solidjs/router";

// query dedupe y cachea por clave; se integra con preload y revalidacion
const getUsuario = query(async (id: number): Promise<Usuario> => {
  const r = await fetch(`/api/usuarios/${id}`);
  return r.json();
}, "usuario");
