const punto = new Signal.State(
  { x: 0, y: 0 },
  { equals: (a, b) => a.x === b.x && a.y === b.y },  // igualdad estructural
);

punto.set({ x: 0, y: 0 });   // mismo contenido: equals lo corta, no notifica
punto.set({ x: 1, y: 0 });   // cambio real: notifica a los dependientes
