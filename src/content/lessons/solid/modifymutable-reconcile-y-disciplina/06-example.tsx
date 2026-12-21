// createStore: reconcile en la raiz a traves del setter
setEstado(reconcile(estadoCompletoDelServidor, { key: "id" }));

// createMutable: el mismo efecto, via modifyMutable porque no hay setter
modifyMutable(estado, reconcile(estadoCompletoDelServidor, { key: "id" }));
