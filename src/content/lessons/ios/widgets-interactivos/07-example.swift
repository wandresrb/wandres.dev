struct ComprarAhora: AppIntent {
    static let title: LocalizedStringResource = "Comprar"
    static let openAppWhenRun = true      // el flujo continua en la app

    func perform() async throws -> some IntentResult {
        Rutas.compartido.destinoPendiente = .checkout
        return .result()
    }
}
