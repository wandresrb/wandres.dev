// El patron que evita el ciclo de retencion mas comun
servicio.observar { [weak self] datos in
    guard let self else { return }
    self.aplicar(datos)
}

deinit {
    tarea?.cancel()
    NotificationCenter.default.removeObserver(self)
}
