enum EventoDeProducto {
    case notaGuardada(origen: Origen, longitud: TramoDeLongitud, adjuntos: Int)
    case sincronizacionCompletada(duracion: TramoDeDuracion, resultado: Resultado)
    case suscripcionIniciada(plan: Plan, pantallaDeOrigen: Origen)

    var nombre: String {
        switch self {
        case .notaGuardada: "nota_guardada"
        case .sincronizacionCompletada: "sincronizacion_completada"
        case .suscripcionIniciada: "suscripcion_iniciada"
        }
    }
}

enum TramoDeLongitud: String {
    case corta, media, larga   // tramos, no el valor exacto ni el texto
}
