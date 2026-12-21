final class BandejaViewController: UIViewController {
  private let store: StoreOf<Bandeja>

  private func abrirDetalle(id: Mensaje.ID) {
    store.send(.filaSeleccionada(id: id))
  }

  private func empujarDetalle(_ hijo: StoreOf<Detalle>) {
    let vc = UIHostingController(rootView: DetalleView(store: hijo))
    vc.title = "Detalle"
    navigationController?.pushViewController(vc, animated: true)
  }
}
