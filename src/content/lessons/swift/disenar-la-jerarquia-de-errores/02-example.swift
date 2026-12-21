// Dominio: lo entiende el negocio, tiene acción
enum ErrorDeReserva: Error {
    case sinPlazas(alternativas: [Fecha])
    case fueraDePlazo(limite: Fecha)
    case yaReservado(identificador: String)
}

// Técnico: lo entiende quien opera el sistema
enum ErrorDeTransporte: Error {
    case tiempoAgotado(segundos: Int)
    case respuestaInvalida(codigo: Int)
    case cuerpoIlegible(causa: any Error)
}
