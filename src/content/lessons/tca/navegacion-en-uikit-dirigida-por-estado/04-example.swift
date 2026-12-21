private weak var presentado: UIViewController?

private func observarDestino() {
  observe { [weak self] in
    guard let self else { return }
    switch (store.destino, presentado) {
    case (.some, .none):
      guard let hijo = store.scope(state: \.destino?.detalle, action: \.destino.detalle)
      else { return }
      let vc = DetalleViewController(store: hijo)
      presentado = vc
      present(vc, animated: true)
    case (.none, .some(let vc)):
      presentado = nil
      vc.dismiss(animated: true)
    default:
      break
    }
  }
}
