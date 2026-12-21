return .run { send in
  var lote: [Medida] = []
  for await medida in sensor.flujo() {
    lote.append(medida)
    if lote.count >= 50 {
      await send(.medidasRecibidas(lote))
      lote.removeAll(keepingCapacity: true)
    }
  }
}
.cancellable(id: CancelID.sensor, cancelInFlight: true)
