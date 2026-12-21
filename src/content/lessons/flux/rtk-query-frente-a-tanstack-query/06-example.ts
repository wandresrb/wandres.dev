export const clavesPost = {
  todo: ["posts"] as const,
  listas: () => [...clavesPost.todo, "lista"] as const,
  lista: (filtro: string) => [...clavesPost.listas(), filtro] as const,
  detalle: (id: string) => [...clavesPost.todo, "detalle", id] as const,
};

// Invalidar todas las listas sin tocar los detalles ya cargados.
cliente.invalidateQueries({ queryKey: clavesPost.listas() });
