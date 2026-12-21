struct Usuario {
  var nombre: String
  var edad: Int
}

let alNombre = \Usuario.nombre     // WritableKeyPath: leer y escribir siempre

@CasePathable
enum Resultado {
  case exito(String)
  case fallo(any Error)
}

// El case path: extraer puede fallar, construir nunca
let aExito = \Resultado.Cases.exito
