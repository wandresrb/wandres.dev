func filtrarConcurrente(_ predicado: (Int) -> Bool, sobre datos: [Int]) -> [Int] {
  withoutActuallyEscaping(predicado) { escapante in
    datos.filter(escapante)
  }
}
