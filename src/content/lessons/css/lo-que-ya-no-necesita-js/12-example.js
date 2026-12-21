// Una sola fuente de verdad para la deteccion.
if (!CSS.supports('selector(:has(*))')) {
  import('./compat/has-fallback.js');
}
