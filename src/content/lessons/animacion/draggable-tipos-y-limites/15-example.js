Draggable.create(".tarjeta", {
  bounds: ".tablero",
  // Todo lo que tenga la clase "control" se comporta como pulsable
  clickableTest: (elemento) => elemento.closest(".control") !== null,
});
