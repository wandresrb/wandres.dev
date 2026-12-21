// Estrategia A: escribir la respuesta. Rapida, asume respuesta completa.
onSuccess: (real) =>
  setTareas((prev) => prev.map((t) => (t.id === "temporal" ? real : t))),

// Estrategia B: invalidar y refetch. Un viaje mas, coherencia garantizada.
onSuccess: () => invalidar(["tareas"]),
