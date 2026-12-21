import OSLog

enum Perfil {
  static let medidor = OSSignposter(
    subsystem: "com.ejemplo.app", category: .pointsOfInterest
  )
}

// En el punto sospechoso, dentro de un efecto o de una funcion cara:
let estado = Perfil.medidor.beginInterval("preparar documentos")
defer { Perfil.medidor.endInterval("preparar documentos", estado) }
