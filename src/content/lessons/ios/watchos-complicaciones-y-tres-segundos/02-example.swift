struct EstadoEntry: TimelineEntry {
    let date: Date
    let pendientes: Int
}

struct ComplicacionPendientes: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pendientes", provider: Proveedor()) { entry in
            Gauge(value: Double(entry.pendientes), in: 0...20) {
                Text("Tareas")
            } currentValueLabel: {
                Text("\(entry.pendientes)")
            }
            .gaugeStyle(.accessoryCircular)
        }
        .supportedFamilies([.accessoryCircular, .accessoryCorner, .accessoryRectangular])
    }
}
