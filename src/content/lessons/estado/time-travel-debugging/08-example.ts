// El registro exportado es el informe de error mas util que existe
function exportarSesion(inicial: unknown, log: Accion[], version: string) {
  return JSON.stringify({ version, inicial, log })
}
// Reproducirlo en local: mismo inicial, mismo log, mismo reductor, mismo fallo
