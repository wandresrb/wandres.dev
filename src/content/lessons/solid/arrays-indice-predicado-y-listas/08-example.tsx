setEstado("tareas", (t) => [...t, nueva]);                  // anadir al final
setEstado("tareas", (t) => t.filter((x) => x.id !== 2));    // quitar
setEstado("tareas", (t) => [...t].sort(cmp));               // reordenar
