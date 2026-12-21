assert(
  inventario.allSatisfy { $0.cantidad >= 0 },
  "Inventario con cantidades negativas: \(inventario.filter { $0.cantidad < 0 })"
)
