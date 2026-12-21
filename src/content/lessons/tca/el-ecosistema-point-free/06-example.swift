@CasePathable
enum Estado {
  case cargando
  case error(String)
  case listo([Fila])
}

let e = Estado.error("sin red")
e.error                 // Optional<String>, sin escribir un if case
e.is(\.listo)           // Bool
var m = e; m.error?.append(" o sin permiso")   // escritura in situ
