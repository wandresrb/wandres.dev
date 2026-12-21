await store.send(.lineaAnadida(linea)) {
  $0.lineas.append(linea)
}
