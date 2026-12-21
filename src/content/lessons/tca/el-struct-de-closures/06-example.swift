await withDependencies {
  $0.clienteArticulos.cargar = { [.demo, .otro] }   // solo este endpoint
} operation: {
  // el resto del cliente conserva el valor que tuviera
}
