enum FalloDeCarga: Error, Equatable {
  case sinConexion
  case noAutorizado
  case servidor(codigo: Int)
  case respuestaIlegible
}

func cargarArticulos() async throws(FalloDeCarga) -> [Articulo]
