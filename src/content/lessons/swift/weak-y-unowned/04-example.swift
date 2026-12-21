servicio.cargar { [weak self] resultado in
    guard let self else { return }   // una sola lectura, un solo retain
    self.mostrar(resultado)
    self.registrar(resultado)        // ya es una referencia fuerte local
}
