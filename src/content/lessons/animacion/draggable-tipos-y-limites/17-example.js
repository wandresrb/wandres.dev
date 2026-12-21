Draggable.create(".pieza", {
  bounds: ".tablero",
  onDrag: function () {
    const encima = Draggable.hitTest(this.target, ".casilla-destino", "50%");
    document.querySelector(".casilla-destino").classList.toggle("resaltada", encima);
  },
  onDragEnd: function () {
    if (Draggable.hitTest(this.target, ".casilla-destino", "50%")) colocar(this.target);
  },
});
