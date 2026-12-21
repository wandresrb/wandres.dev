withDependencies {
  $0.uuid = .incrementing
  $0.date = .constant(Date(timeIntervalSince1970: 0))
  $0.continuousClock = ImmediateClock()
} operation: {
  // Aqui dentro el mundo es el que acabas de describir
  let feature = Feature()
  // ...
}
// Al salir, el contenedor vuelve a ser el de antes
