// La traducción vive en la presentación, no en el dominio
func mensaje(para error: ErrorDeReserva) -> Mensaje {
    switch error {
    case .sinPlazas(let alternativas):
        Mensaje(texto: "No quedan plazas ese día", accion: .proponer(alternativas))
    case .fueraDePlazo(let limite):
        Mensaje(texto: "El plazo terminó el \(limite.formateada)", accion: .ninguna)
    case .yaReservado(let id):
        Mensaje(texto: "Ya tienes esta reserva", accion: .abrir(id))
    }
}
