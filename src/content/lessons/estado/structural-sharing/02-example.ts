type Nodo = { valor: number; hijos: Record<string, Nodo> };

// Actualiza una hoja profunda copiando SOLO el camino raiz -> hoja.
function set(nodo: Nodo, camino: string[], valor: number): Nodo {
  if (camino.length === 0) return { ...nodo, valor };
  const [clave, ...resto] = camino;
  return {
    ...nodo,                                   // copia superficial: reusa hermanos
    hijos: { ...nodo.hijos, [clave]: set(nodo.hijos[clave], resto, valor) },
  };
}
