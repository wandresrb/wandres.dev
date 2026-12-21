do {
    let datos = try descargar("http://inseguro.com")
    print(datos)
} catch ErrorRed.sinConexion {
    print("Sin conexión")
} catch {
    print("Otro error: \(error)")   // 'error' está disponible por defecto
}
