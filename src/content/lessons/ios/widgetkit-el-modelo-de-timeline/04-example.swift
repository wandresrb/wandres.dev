struct Proveedor: AppIntentTimelineProvider {
    func placeholder(in context: Context) -> Entrada {
        Entrada(date: .now, saldo: 0, capturadoEn: .now, estaObsoleto: false)
    }

    func snapshot(for configuracion: Ajustes, in context: Context) async -> Entrada {
        if context.isPreview { return .ejemplo }
        return await Entrada.actual(cuenta: configuracion.cuenta)
    }

    func timeline(for configuracion: Ajustes, in context: Context) async -> Timeline<Entrada> {
        let base = await Entrada.actual(cuenta: configuracion.cuenta)
        let ahora = Date.now
        let entradas = (0..<6).map { paso in
            base.proyectada(a: ahora.addingTimeInterval(Double(paso) * 900))
        }
        return Timeline(entries: entradas, policy: .after(ahora.addingTimeInterval(5400)))
    }
}
