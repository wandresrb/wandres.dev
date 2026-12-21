@DependencyClient
struct Ajustes: Sendable {
  var idioma: @Sendable () -> String = { "es" }    // sin throws: exige defecto
  var version: @Sendable () throws -> String       // con throws: la macro se apaña
  var registrar: @Sendable (_ evento: String) -> Void   // Void: no hay problema
}
