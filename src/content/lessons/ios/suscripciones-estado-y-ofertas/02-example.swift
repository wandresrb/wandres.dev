func situacion(de producto: Product) async -> Situacion {
    guard let suscripcion = producto.subscription,
          let estados = try? await suscripcion.status else { return .sinDatos }

    // En grupos familiares puede haber varias; se elige la mas favorable
    for estado in estados {
        guard case .verified(let renovacion) = estado.renewalInfo else { continue }
        switch estado.state {
        case .subscribed:
            return renovacion.willAutoRenew ? .activa : .activaPeroCancelada
        case .inGracePeriod:
            return .enGracia(hasta: renovacion.gracePeriodExpirationDate)
        case .inBillingRetryPeriod:
            return .reintentandoCobro
        case .expired:
            return .caducada(motivo: renovacion.expirationReason)
        case .revoked:
            return .revocada
        default:
            return .sinDatos
        }
    }
    return .sinDatos
}
