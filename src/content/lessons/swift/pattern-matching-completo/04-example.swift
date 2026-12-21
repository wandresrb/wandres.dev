func cuadrante(_ punto: (Int, Int)) -> String {
    switch punto {
    case (0, 0):            return "origen"
    case (_, 0):            return "eje horizontal"
    case (0, _):            return "eje vertical"
    case let (x, y) where x > 0 && y > 0:  return "primer cuadrante"
    case (..<0, 1...):      return "segundo cuadrante"
    default:                return "tercero o cuarto"
    }
}
