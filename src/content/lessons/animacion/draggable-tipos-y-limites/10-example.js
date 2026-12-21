const [arrastrable] = Draggable.create(".ficha", { bounds: ".tablero" });
window.addEventListener("resize", () => arrastrable.applyBounds(".tablero"));
