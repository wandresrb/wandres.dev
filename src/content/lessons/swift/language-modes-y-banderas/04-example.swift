// Un modulo migrado y otro que todavia no lo esta,
// en el mismo paquete y en el mismo binario final
.target(name: "Nucleo", swiftSettings: [.swiftLanguageMode(.v6)]),
.target(name: "Heredado", swiftSettings: [.swiftLanguageMode(.v5)])
