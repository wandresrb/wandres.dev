// Carrera clasica: TSan la senala aunque el resultado parezca correcto
final class Contador {
    private var valor = 0
    func incrementar() { valor += 1 }      // lectura y escritura sin proteccion
    var actual: Int { valor }
}

// Una de las correcciones idiomaticas: aislar el estado en un actor
actor ContadorSeguro {
    private var valor = 0
    func incrementar() { valor += 1 }
    var actual: Int { valor }
}
