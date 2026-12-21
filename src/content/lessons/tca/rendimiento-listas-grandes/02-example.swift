// Caro de comparar y caro de copiar
struct State: Equatable, Identifiable {
  let id: UUID
  var miniatura: Data          // cientos de KB por fila
  var textoCompleto: String    // el documento entero
}

// Barato: el estado guarda referencias, no cargas
struct State: Equatable, Identifiable {
  let id: UUID
  var miniaturaURL: URL
  var resumen: String
}
