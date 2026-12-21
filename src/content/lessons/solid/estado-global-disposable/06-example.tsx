export function cerrarSesion() {
  instancia?.dispose(); // mata la raiz entera y todo lo colgado de ella
  instancia = null;     // el proximo usarSesion() construye una raiz nueva
}
