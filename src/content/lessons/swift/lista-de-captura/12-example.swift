cargar { [weak self] resultado in
  guard let self else { return }
  self.estado = .cargado(resultado)
}
