Draggable.create(".panel", {
  type: "y",
  bounds: ".contenedor",
  edgeResistance: 0.65,   // se pasa un poco y tira hacia dentro
  dragResistance: 0.15,   // se siente ligeramente pesado
});
