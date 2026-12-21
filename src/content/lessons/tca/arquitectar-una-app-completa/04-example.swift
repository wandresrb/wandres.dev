targets: [
  .target(name: "Dominio"),                                        // valores puros
  .target(name: "SesionesCliente", dependencies: ["Dominio", .tca]), // interfaz
  .target(name: "SesionesClienteLive", dependencies: ["SesionesCliente"]),

  .target(name: "ListadoFeature", dependencies: ["SesionesCliente", .tca]),
  .target(name: "DetalleFeature", dependencies: ["SesionesCliente", .tca]),
  .target(name: "AjustesFeature", dependencies: ["Dominio", .tca]),

  .target(
    name: "AppFeature",
    dependencies: ["ListadoFeature", "DetalleFeature", "AjustesFeature", .tca]
  ),
]
