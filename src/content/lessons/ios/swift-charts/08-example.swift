BarMark(x: .value("Mes", v.mes), y: .value("Ingresos", v.ingresos))
    .accessibilityLabel(v.mes.formatted(.dateTime.month(.wide)))
    .accessibilityValue(v.ingresos.formatted(.currency(code: "EUR")))
