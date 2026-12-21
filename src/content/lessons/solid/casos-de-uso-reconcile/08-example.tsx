setState(reconcile(instantaneaGlobal));              // raíz: un snapshot completo
setState("todos", reconcile(lista, { key: "id" }));  // rama: la colección que llegó
setState("todos", i, reconcile(uno));                // hoja: un elemento por su índice
