func leer(_ ruta: String) throws(ErrorArchivo) -> Datos {
    let f = try abrir(ruta)
    defer { f.cerrar() }
    return try f.leerTodo()
}
