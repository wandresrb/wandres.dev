private lazy var incrementar = UIButton(
  type: .system,
  primaryAction: UIAction(title: "Incrementar") { [weak self] _ in
    self?.store.send(.incrementarPulsado)
  }
)

private lazy var refrescar: UIRefreshControl = {
  let control = UIRefreshControl()
  control.addTarget(self, action: #selector(refrescarTirado), for: .valueChanged)
  return control
}()

@objc private func refrescarTirado() {
  store.send(.refrescarTirado)
}
