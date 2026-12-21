@State private var diaSeleccionado: Date?

Chart(mediciones) { m in
    LineMark(x: .value("Dia", m.dia), y: .value("Valor", m.valor))

    if let d = diaSeleccionado, let punto = medicion(en: d) {
        RuleMark(x: .value("Seleccion", d))
            .foregroundStyle(.secondary)
            .annotation(position: .topTrailing, overflowResolution: .init(x: .fitToPlot)) {
                Text(punto.valor, format: .number.precision(.fractionLength(1)))
                    .padding(6)
                    .background(.regularMaterial, in: .rect(cornerRadius: 8))
            }
    }
}
.chartXSelection(value: $diaSeleccionado)
.chartScrollableAxes(.horizontal)
.chartXVisibleDomain(length: 3600 * 24 * 30)
