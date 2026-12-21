targets: [
  // Dominio: no depende de nada
  .target(name: "Modelos"),

  // Clientes: interfaz e implementacion separadas
  .target(name: "APIClient",     dependencies: ["Modelos", .tca]),
  .target(name: "APIClientLive", dependencies: ["APIClient"]),
  .target(name: "Almacen",       dependencies: ["Modelos", .tca]),
  .target(name: "AlmacenLive",   dependencies: ["Almacen"]),

  // Features: dependen de dominio e interfaces, nunca entre si
  .target(name: "PerfilFeature",  dependencies: ["APIClient", "Modelos", .tca]),
  .target(name: "AjustesFeature", dependencies: ["Almacen", "Modelos", .tca]),

  // Raiz: lo unico que conoce a todos
  .target(
    name: "AppFeature",
    dependencies: ["PerfilFeature", "AjustesFeature", "APIClientLive", "AlmacenLive", .tca]
  ),
]
