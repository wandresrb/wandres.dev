export function cerrarSesion() {
  instancia?.dispose();   // destruye la raiz y todo lo colgado de ella
  instancia = null;       // el proximo usarSesion() construye una raiz limpia
}
