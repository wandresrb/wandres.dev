function actualizar(nodo) {
  // ...
  limpiar(nodo);      // <-- destruye lo que creo la pasada anterior
  desatar(nodo);
  // ... ejecutar el cuerpo, que creara cosas nuevas
}
