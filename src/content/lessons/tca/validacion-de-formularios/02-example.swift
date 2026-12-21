@ObservableState
struct State: Equatable {
  var nombre = ""
  var correo = ""
  var edad = ""
  var aceptaTerminos = false
  var tocados: Set<Campo> = []
  var intentoEnvio = false
  var enviando = false
  var errorRemoto: [Campo: String] = [:]

  var errores: [Campo: String] {
    var e: [Campo: String] = [:]
    if nombre.trimmingCharacters(in: .whitespaces).isEmpty {
      e[.nombre] = "El nombre es obligatorio"
    }
    if !correo.contains("@") {
      e[.correo] = "Introduce un correo valido"
    }
    if Int(edad).map({ $0 < 18 }) ?? true {
      e[.edad] = "Debes ser mayor de edad"
    }
    if !aceptaTerminos {
      e[.terminos] = "Debes aceptar los terminos"
    }
    return e.merging(errorRemoto) { _, remoto in remoto }
  }

  var esValido: Bool { errores.isEmpty }
  var puedeEnviar: Bool { esValido && !enviando }

  func errorVisible(_ campo: Campo) -> String? {
    guard tocados.contains(campo) || intentoEnvio else { return nil }
    return errores[campo]
  }
}
