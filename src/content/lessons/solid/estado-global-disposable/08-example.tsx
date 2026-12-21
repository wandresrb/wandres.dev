// Cierra la raiz previa cuando el bundler recarga este modulo en caliente.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    instancia?.dispose();
    instancia = null;
  });
}
