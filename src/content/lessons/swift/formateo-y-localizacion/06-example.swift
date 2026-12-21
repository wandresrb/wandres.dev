let leido = try Decimal("1.234,56 €", strategy: Decimal.FormatStyle.Currency(code: "EUR")
  .locale(Locale(identifier: "es_ES"))
  .parseStrategy)
