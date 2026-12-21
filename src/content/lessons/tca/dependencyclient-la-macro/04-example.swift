// Sin la macro, la closure se llama por posición:
try await cliente.buscar("swift", 2)

// Con la macro existe además el método con etiquetas:
try await cliente.buscar(texto: "swift", pagina: 2)
