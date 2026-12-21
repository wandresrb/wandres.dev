setState("todos", reconcile(frescos, { key: "id" })); // toda la colección
setState("todos", 3, reconcile(unaFila));             // solo la fila del índice 3
setState("perfil", "ajustes", reconcile(nuevos));     // un subobjeto anidado
