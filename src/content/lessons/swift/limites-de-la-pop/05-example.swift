enum Pago {
    case efectivo(Decimal)
    case tarjeta(numero: String, cuota: Int)
    case transferencia(iban: String)
}

func comision(de pago: Pago) -> Decimal {
    switch pago {
    case .efectivo: return 0
    case .tarjeta(_, let cuota): return cuota > 1 ? 3 : 1
    case .transferencia: return Decimal(0.5)
    }
}
