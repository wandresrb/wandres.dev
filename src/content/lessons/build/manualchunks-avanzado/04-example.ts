// forma funcion: una regla que clasifica cada modulo por su id
manualChunks(id) {
  if (id.includes("node_modules")) {
    if (id.includes("react")) return "vendor-react";
    return "vendor";
  }
  if (id.includes("/src/rutas/admin/")) return "ruta-admin";
}
