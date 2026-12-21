function actualizar(mutacion) {
  if (!document.startViewTransition) {
    mutacion();
    return;
  }
  document.startViewTransition(mutacion);
}
