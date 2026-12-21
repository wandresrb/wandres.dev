// Objetivo de dominio: cero dependencias, sobrevive a cualquier migracion
.target(name: "Dominio"),

// Objetivo de feature: aqui y solo aqui entra la arquitectura
.target(name: "PedidoFeature", dependencies: [
  "Dominio",
  .product(name: "ComposableArchitecture", package: "swift-composable-architecture"),
]),
