// Reemplazo: una línea, pero remonta todo el <For> y relanza cada efecto
setState("todos", frescos);

// reconcile: una línea, recorre y compara, pero solo toca lo que difiere
setState("todos", reconcile(frescos, { key: "id" }));
