alTerminar = { [weak self] in
  guard let self else { return }
  print("fin de \(self.titulo)")
}
