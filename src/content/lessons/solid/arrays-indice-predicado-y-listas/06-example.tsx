// Lista explicita de indices
setEstado("tareas", [0, 2, 4], "hecha", true);

// Rango: desde, hasta, cada cuanto
setEstado("tareas", { from: 0, to: 3 }, "hecha", true);

// Predicado: la funcion decide que elementos entran
setEstado("tareas", (t) => !t.hecha, "hecha", true);      // marca las pendientes
setEstado("tareas", (t) => t.id === 2, "texto", "revisar"); // por identidad de negocio
