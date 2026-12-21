export function crearRegistro() {
  const acciones: Array<() => void> = [];
  return {
    /** Apunta un recurso con su liberación y lo devuelve. */
    anotar<T>(recurso: T, liberar: () => void): T {
      acciones.push(liberar);
      return recurso;
    },
    /** Atajo para cualquier objeto con destroy(). */
    conDestroy<T extends { destroy(): void }>(recurso: T): T {
      acciones.push(() => recurso.destroy());
      return recurso;
    },
    liberarTodo() {
      for (let i = acciones.length - 1; i >= 0; i--) acciones[i]();
      acciones.length = 0;
    },
  };
}
