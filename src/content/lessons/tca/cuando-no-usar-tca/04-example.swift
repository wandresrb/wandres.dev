// Sintomas de una adopcion sin apetito, todos vistos en produccion
enum Action {
  case hacerTodo(bloque: @Sendable () async -> Void)  // el reducer deja de decidir
  case reemplazarEstado(State)                        // la vista escribe el modelo entero
  case coordinador(Coordinador)                       // una referencia mutable en el valor
  case evento(nombre: String, datos: [String: Any])   // el enum deja de enumerar nada
}
