// El fallo util y el fallo molesto se ven igual; solo tu sabes cual es cual
await store.send(.guardarPulsado) {
  $0.guardando = true
  $0.pulsaciones = 1      // ¿lo añades porque lo querias o porque el test se queja?
}
