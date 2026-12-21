if (import.meta.hot) {
  import.meta.hot.accept((nuevo) => {
    if (!puedoAplicar(nuevo)) {
      // no puedo aplicar este cambio: que suba a mis importadores
      import.meta.hot.invalidate("cambio incompatible");
      return;
    }
    aplicar(nuevo);
  });
}
