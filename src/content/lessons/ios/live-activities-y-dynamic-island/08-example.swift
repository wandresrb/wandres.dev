// Local
await actividad.update(ActivityContent(state: nuevoEstado, staleDate: .now.addingTimeInterval(300)))

// Escuchar el token para el servidor
for await token in actividad.pushTokenUpdates {
    await Servidor.registrar(token: token.map { String(format: "%02x", $0) }.joined())
}

// Terminar
await actividad.end(ActivityContent(state: estadoFinal, staleDate: nil),
                    dismissalPolicy: .after(.now.addingTimeInterval(900)))
