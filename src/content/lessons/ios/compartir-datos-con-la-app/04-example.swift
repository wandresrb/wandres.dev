struct CargaWidget: Codable {
    let version: Int          // sube al cambiar la forma
    let saldo: Decimal
    let etiqueta: String
    let capturadoEn: Date
}

func publicar(_ carga: CargaWidget) throws {
    let url = Compartido.contenedor.appending(path: "widget.json")
    let datos = try JSONEncoder().encode(carga)
    try datos.write(to: url, options: [.atomic, .completeFileProtectionUnlessOpen])
    WidgetCenter.shared.reloadTimelines(ofKind: "SaldoWidget")
}
