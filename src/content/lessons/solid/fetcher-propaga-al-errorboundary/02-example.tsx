import { createResource } from "solid-js";

async function cargarUsuario(id: string) {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`); // rechazo controlado
  return res.json();
}

const [usuario] = createResource(() => id(), cargarUsuario);
// si el fetcher rechaza, usuario.error queda listo; nada ha "explotado" aun
