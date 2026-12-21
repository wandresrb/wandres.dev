func clasificar(_ error: CKError) -> Accion {
    switch error.code {
    case .networkUnavailable, .networkFailure, .serviceUnavailable,
         .requestRateLimited, .zoneBusy:
        return .esperar(error.retryAfterSeconds ?? esperaExponencialConRuido())
    case .changeTokenExpired:
        return .resincronizarZonaCompleta
    case .zoneNotFound, .userDeletedZone:
        return .recrearZonaYReencolar
    case .serverRecordChanged:
        return .fusionarYReintentar
    case .quotaExceeded, .notAuthenticated, .managedAccountRestricted,
         .permissionFailure, .invalidArguments:
        return .terminal
    case .partialFailure:
        return .descomponerLote(error.partialErrorsByItemID ?? [:])
    default:
        return .esperar(esperaExponencialConRuido())
    }
}
