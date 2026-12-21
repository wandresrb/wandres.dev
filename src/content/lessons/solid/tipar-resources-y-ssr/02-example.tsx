import { createResource, createSignal } from "solid-js";

interface Usuario { id: number; nombre: string }

const [id] = createSignal(1);

// T = Usuario, S = number, inferidos del fetcher y la fuente
const [usuario] = createResource(id, async (idActual): Promise<Usuario> => {
  const res = await fetch(`/api/usuario/${idActual}`);
  return res.json();
});

usuario;   // Resource<Usuario>
usuario(); // Usuario | undefined  <- el undefined no es opcional: es real
