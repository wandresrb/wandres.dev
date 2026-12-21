struct Medicion: Identifiable {
    let id = UUID()
    let dia: Date
    let sensor: String
    let valor: Double
}

Chart(mediciones) { m in
    LineMark(
        x: .value("Dia", m.dia, unit: .day),
        y: .value("Temperatura", m.valor)
    )
    .foregroundStyle(by: .value("Sensor", m.sensor))
    .symbol(by: .value("Sensor", m.sensor))
    .interpolationMethod(.monotone)

    RuleMark(y: .value("Umbral", 30))
        .foregroundStyle(.red.opacity(0.5))
        .lineStyle(StrokeStyle(dash: [4, 4]))
        .annotation(position: .top, alignment: .leading) {
            Text("Umbral critico").font(.caption2)
        }
}
