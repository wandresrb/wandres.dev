createEffect(
  on(rutaActual, (ruta, rutaPrevia) => {
    // ruta y rutaPrevia vienen de on; el resto es contexto inerte
    const scroll = posicionGuardada();     // lectura, no dispara
    if (ruta !== rutaPrevia) {
      registrarNavegacion(ruta, rutaPrevia, scroll);
    }
  })
);
