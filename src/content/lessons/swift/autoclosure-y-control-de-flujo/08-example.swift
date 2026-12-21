func ?? <T>(
  opcional: T?,
  porDefecto: @autoclosure () throws -> T
) rethrows -> T {
  switch opcional {
  case let valor?: return valor
  case nil: return try porDefecto()
  }
}

let config = cache[clave] ?? leerDelDisco(clave)   // no toca el disco si hay cache
