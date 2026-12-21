switch cont.yield(muestra) {
case .enqueued(let restantes) where restantes < 4:
    reducirCadencia()            // aviso temprano de saturacion
case .dropped:
    contadorDePerdidas += 1      // el flujo va por detras
case .terminated:
    detenerSensor()              // ya no escucha nadie
default:
    break
}
