function montar(contenedor) {
  const ro = new ResizeObserver(...);      // 1
  const mq = matchMedia(...);              // 2
  let raf = null;                          // 3
  const bitmaps = [];                      // 4

  return {
    destruir() {
      ro.disconnect();
      mq.removeEventListener('change', manejar);
      cancelAnimationFrame(raf);
      for (const b of bitmaps) b.close();   // ImageBitmap no lo libera el GC a tiempo
      contenedor.replaceChildren();
    },
  };
}
