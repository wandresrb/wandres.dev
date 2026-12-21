// El precio mensual equivalente de un plan anual: calculo con Decimal,
// presentacion con el formato que la propia tienda expone
func precioMensualEquivalente(de anual: Product) -> String? {
    guard let periodo = anual.subscription?.subscriptionPeriod,
          periodo.unit == .year else { return nil }
    let meses = Decimal(12 * periodo.value)
    let porMes = anual.price / meses
    return porMes.formatted(anual.priceFormatStyle)
}
