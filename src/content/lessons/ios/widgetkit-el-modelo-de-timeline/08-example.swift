@Environment(\.widgetFamily) private var familia
@Environment(\.widgetRenderingMode) private var modo

var body: some View {
    switch familia {
    case .systemSmall:  Resumen(entry: entry)          // una sola cifra
    case .systemMedium: ResumenConTendencia(entry: entry)
    default:            Detalle(entry: entry)
    }
}

Text(entry.saldo, format: .currency(code: "EUR"))
    .privacySensitive()
