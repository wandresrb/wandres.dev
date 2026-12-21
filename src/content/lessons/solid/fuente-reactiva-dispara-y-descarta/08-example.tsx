import { createResource, onCleanup } from "solid-js";

const [datos] = createResource(query, async (q) => {
  const controlador = new AbortController();
  onCleanup(() => controlador.abort()); // corre si la fuente cambia antes de resolver
  const res = await fetch(`/api/buscar?q=${q}`, { signal: controlador.signal });
  return res.json();
});
