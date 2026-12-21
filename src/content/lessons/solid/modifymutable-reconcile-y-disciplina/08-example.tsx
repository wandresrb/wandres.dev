// Ingesta desde el servidor: reconcile preserva identidad
setEstado("tareas", reconcile(await cargar(), { key: "id" }));

// Edicion compuesta local: produce
setEstado(produce((s) => {
  s.filtro = "pendientes";
  s.tareas.forEach((t) => { if (t.vencida) t.prioridad = "alta"; });
}));

// Toque puntual: ruta
setEstado("tareas", (t) => t.id === 7, "hecha", true);

// Derivar del previo: actualizador
setEstado("contadorVistas", (n) => n + 1);
