VStack {
    Cabecera()
        .transaction { t in t.animation = nil }   // este trozo salta
    Contenido()                                   // este hereda la animación
}

// O al revés: forzar un cambio deliberadamente instantáneo desde el origen
withTransaction(Transaction(animation: nil)) {
    irAlFinal.toggle()
}
