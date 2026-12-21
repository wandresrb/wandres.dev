enum ErrorDePago: Error {
    case saldoInsuficiente(faltan: Decimal)
    case tarjetaCaducada
}

func cobrar(_ importe: Decimal) throws -> Recibo {
    guard saldo >= importe else {
        throw ErrorDePago.saldoInsuficiente(faltan: importe - saldo)
    }
    return Recibo(importe: importe)
}
