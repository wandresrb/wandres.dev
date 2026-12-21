// Final de un test de integración exhaustivo: la ceremonia de apagado
await store.send(\.destination.dismiss)
await store.receive(\.observadorDeAlmacen.detenido)
await store.receive(\.telemetria.vaciada)
await store.send(\.view.desaparecio)
await clock.advance(by: .seconds(30))
await store.receive(\.banner.expirado) {
  $0.banner = nil
}
