// Correcto: comprobar y degradar
const soportaVista = 'startViewTransition' in document;
function navegar(actualizar) {
  if (soportaVista) document.startViewTransition(actualizar);
  else actualizar();
}
