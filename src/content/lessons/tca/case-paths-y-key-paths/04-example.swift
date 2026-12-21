@CasePathable
enum Accion {
  case incrementar
  case texto(String)
  case hijo(Hijo.Action)
}

let a: Accion = .texto("hola")

// Extraer: devuelve un opcional
if let s = a.texto { print(s) }

// Comprobar sin desestructurar
if a.is(\.texto) { print("es texto") }

// Construir mediante el case path
let b = Accion.texto("adios")
