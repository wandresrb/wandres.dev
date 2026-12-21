let cache = null;

export function obtenerCargador( renderer ) {
  if ( ! cache ) cache = crearCargador( renderer );
  return cache.loader;
}

export function liberarCargador() {
  if ( ! cache ) return;
  cache.draco.dispose();   // termina los workers y revoca los object URLs
  cache.ktx2.dispose();
  cache = null;
}
