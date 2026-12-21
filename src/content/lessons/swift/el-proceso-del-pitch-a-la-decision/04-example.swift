// El encabezado de una propuesta condensa todo lo anterior
// Propuesta: SE-0413
// Estado: implementada en Swift 6.0
// Gestor de revision: un miembro del grupo de direccion del lenguaje
// Implementacion: rama del compilador enlazada en el documento
// Revisiones: hilo del pitch, primera revision, segunda revision, decision
func leer(_ ruta: Ruta) throws(ErrorDeArchivo) -> Datos {
    // Los errores tipados llegaron ocho anos despues de rechazarse
    // por primera vez, con otra motivacion completamente distinta.
    try sistema.contenido(de: ruta)
}
