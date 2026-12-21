function runComputation(node: Computation<any>) {
  const listenerAnterior = Listener;   // 1) guarda quien escuchaba antes
  const ownerAnterior = Owner;
  Listener = Owner = node;             // 2) YO soy ahora el que escucha
  try {
    node.value = node.fn(node.value);  // 3) corre el cuerpo: aqui se leen signals
  } finally {
    Listener = listenerAnterior;       // 4) restaura, pase lo que pase
    Owner = ownerAnterior;
  }
}
