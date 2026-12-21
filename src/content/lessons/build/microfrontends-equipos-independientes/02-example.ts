// La shell registra cada microfrontend por su URL versionada.
registerRemotes([
  { name: "busqueda", entry: "https://cdn.example.com/busqueda/v4/mf-manifest.json" },
  { name: "catalogo", entry: "https://cdn.example.com/catalogo/v9/mf-manifest.json" },
  { name: "carrito", entry: "https://cdn.example.com/carrito/v2/mf-manifest.json" },
]);
