func procesar() throws {
    print("abrir recurso")
    defer { print("cerrar recurso") }   // se ejecuta siempre al salir
    try descargar("https://x.com")
    // aunque esto lance, el 'defer' cierra el recurso
}
