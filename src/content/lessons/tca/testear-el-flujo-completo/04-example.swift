  // 4. Nueva busqueda que falla: el error tiene su propio estado final
  await store.send(.terminoCambio("zzz")) { $0.termino = "zzz" }
  await reloj.advance(by: .milliseconds(300))
  await store.receive(\.busquedaIniciada) { $0.cargando = true }
  await store.receive(\.fallo) {
    $0.cargando = false          // el indicador se apaga tambien al fallar
    $0.mensaje = "No se pudo buscar"
    $0.items = []
  }
}
