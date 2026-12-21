/// Devuelve los resultados que coinciden con el texto dado.
///
/// La búsqueda recorre el índice invertido y puntúa cada documento
/// por frecuencia de término. No modifica el índice ni toca la red.
///
/// - Parameters:
///   - texto: El término a buscar. Una cadena vacía devuelve un array vacío.
///   - limite: Número máximo de resultados. Por defecto no hay límite.
/// - Returns: Los resultados ordenados de mayor a menor puntuación.
/// - Throws: `BusquedaError.indiceCorrupto` si el índice no se puede leer.
/// - Complexity: O de n log n sobre el número de documentos indexados.
func buscar(_ texto: String, limite: Int = .max) throws -> [Resultado]
