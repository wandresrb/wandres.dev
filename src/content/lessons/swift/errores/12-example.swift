func cargar() -> Result<String, ErrorRed> {
    .success("contenido")
    // o .failure(.datosCorruptos)
}

switch cargar() {
case .success(let datos): print(datos)
case .failure(let err):   print("Falló: \(err)")
}
