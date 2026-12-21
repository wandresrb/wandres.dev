actor Cuenta {
    let titular: String          // let de tipo Sendable: accesible desde fuera sin await
    private var saldo: Decimal   // aislado

    init(titular: String, saldo: Decimal) {
        self.titular = titular
        self.saldo = saldo
    }

    func ingresar(_ cantidad: Decimal) {
        saldo += cantidad        // sincrono: ya estamos dentro del dominio
    }

    func retirar(_ cantidad: Decimal) throws -> Decimal {
        guard saldo >= cantidad else { throw ErrorBanco.fondosInsuficientes }
        saldo -= cantidad
        return saldo
    }
}
