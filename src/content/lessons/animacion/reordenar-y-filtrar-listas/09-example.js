const lote = Flip.batch("reorganizar");

lote.add({
  getState: () => Flip.getState(".columna-a .tarea"),
  animate: (self) => Flip.from(self.state, { duration: 0.5, absolute: true }),
});

lote.add({
  getState: () => Flip.getState(".columna-b .tarea"),
  animate: (self) => Flip.from(self.state, { duration: 0.5, absolute: true }),
});

// Ejecuta las tres fases en el orden correcto
lote.run();
