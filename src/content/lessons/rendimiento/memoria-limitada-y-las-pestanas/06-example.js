window.addEventListener('pageshow', (evento) => {
  if (evento.persisted) {
    // Ha vuelto de la cache de retroceso: no ha habido carga.
    // Refresca solo lo que caduca, como relojes o contadores.
    refrescarDatosVolatiles();
  }
});
