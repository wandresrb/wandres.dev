// Error simetrico: todo cambia de identidad, la memoizacion deja de servir.
const siguiente = structuredClone(estado)
siguiente.tareas.lista[0].hecha = true

// Comparticion estructural: solo el camino tocado es nuevo.
const siguiente = {
  ...estado,
  tareas: {
    ...estado.tareas,
    lista: estado.tareas.lista.map((t, i) =>
      i === 0 ? { ...t, hecha: true } : t,
    ),
  },
}
