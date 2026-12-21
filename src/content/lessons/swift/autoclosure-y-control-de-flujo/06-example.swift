// Aproximacion a la declaracion de la biblioteca estandar
static func && (
  lhs: Bool,
  rhs: @autoclosure () throws -> Bool
) rethrows -> Bool {
  lhs ? try rhs() : false
}
