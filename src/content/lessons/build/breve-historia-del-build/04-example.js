// AMD (RequireJS): declara las dependencias antes de usarlas y las carga sin bloquear
define(["jquery"], function ($) {
  return function pintar() {
    $("body").append("<p>hola</p>");
  };
});
