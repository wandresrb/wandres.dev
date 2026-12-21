extension BandejaViewController: UIAdaptivePresentationControllerDelegate {
  func presentationControllerDidDismiss(_ controller: UIPresentationController) {
    presentado = nil
    store.send(.destino(.dismiss))
  }
}

// Para el retroceso de una pila, en el controlador hijo
override func didMove(toParent parent: UIViewController?) {
  super.didMove(toParent: parent)
  if parent == nil { store.send(.cerradoPorElUsuario) }
}
