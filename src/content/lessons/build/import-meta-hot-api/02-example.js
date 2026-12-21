// aceptar el propio modulo, sin callback: se reejecuta al completo
if (import.meta.hot) {
  import.meta.hot.accept();
}

// aceptar el propio modulo con callback: recibes el nuevo namespace
if (import.meta.hot) {
  import.meta.hot.accept((nuevo) => {
    if (nuevo) render(nuevo.estado);
  });
}
