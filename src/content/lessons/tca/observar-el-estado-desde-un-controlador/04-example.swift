observe { [weak self] in
  guard let self else { return }
  cabecera.text = store.titulo
  contador.text = "\(store.elementos.count)"
}

observe { [weak self] in
  guard let self else { return }
  aplicarSnapshot(store.elementos)
}
