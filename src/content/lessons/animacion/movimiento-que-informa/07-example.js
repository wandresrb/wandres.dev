function cerrar(panel, disparador) {
  disparador.focus();              // primero el foco, con el panel aun visible
  panel.inert = true;
  panel.animate(salida, { duration: 180, fill: "forwards" })
       .finished.then(() => panel.remove());
}
