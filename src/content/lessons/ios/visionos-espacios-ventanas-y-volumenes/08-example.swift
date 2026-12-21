@Environment(\.openWindow) private var abrirVentana

Button("Ver en tres dimensiones") {
    abrirVentana(id: "modelo")      // el volumen es un destino, no el punto de partida
}
