enum Action {
  case listado(Listado.Action)
}

// En Listado:
enum Action {
  case fila(IdentifiedActionOf<Fila>)
}
