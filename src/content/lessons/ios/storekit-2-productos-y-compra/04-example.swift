enum ResultadoCompra { case exito, cancelada, pendiente }

func comprar(_ producto: Product) async throws -> ResultadoCompra {
    let resultado = try await producto.purchase(options: [
        .appAccountToken(identificadorAnonimoDeCuenta)
    ])

    switch resultado {
    case .success(let verificacion):
        let transaccion = try verificacion.payloadValue
        await acreditar(transaccion)        // primero se entrega el valor
        await transaccion.finish()          // y solo entonces se cierra
        return .exito
    case .userCancelled:
        return .cancelada
    case .pending:
        return .pendiente                   // llegara por Transaction.updates
    @unknown default:
        return .pendiente
    }
}
