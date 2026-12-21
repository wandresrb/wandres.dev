// bundle.iife.js  —  formato iife: se envuelve y expone un global
var MiApp = (function () {
  "use strict";
  function render(t) { /* ... */ }
  const titulo = "Hola";
  render(titulo);
  return { titulo };
})();
