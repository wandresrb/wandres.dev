reducers: {
  // BIEN: muta el borrador y no devuelve nada
  anadir: (estado, accion: PayloadAction<Todo>) => {
    estado.items.push(accion.payload);
  },
  // BIEN: devuelve estado nuevo sin tocar el borrador
  reiniciar: () => inicial,
  // MAL: mutar Y devolver a la vez rompe Immer
  // roto: (estado) => { estado.n += 1; return estado; },
}
