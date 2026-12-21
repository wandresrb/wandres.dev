// El padre no lee nada del hijo: pasa un store.
FilaView(store: store.scope(state: \.fila, action: \.fila))

// El padre lee el hijo entero: queda atado a todas sus mutaciones.
FilaView(datos: store.fila)
