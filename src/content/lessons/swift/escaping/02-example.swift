var manejadores: [() -> Void] = []

func registrar(_ accion: @escaping () -> Void) {
  manejadores.append(accion)      // sobrevive a la llamada
}

func aplicarAhora(_ accion: () -> Void) {
  accion()                        // muere con la llamada
}
