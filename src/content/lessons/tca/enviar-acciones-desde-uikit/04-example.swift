extension ListaViewController: UITableViewDelegate, UITableViewDataSource {
  // Interrogacion: se responde leyendo el estado, aqui y ahora.
  func tableView(_ t: UITableView, numberOfRowsInSection s: Int) -> Int {
    store.elementos.count
  }

  func tableView(_ t: UITableView, canEditRowAt i: IndexPath) -> Bool {
    store.elementos[i.row].esBorrable
  }

  // Notificacion: se traduce a una accion y se olvida.
  func tableView(_ t: UITableView, didSelectRowAt i: IndexPath) {
    store.send(.filaSeleccionada(id: store.elementos[i.row].id))
  }
}
