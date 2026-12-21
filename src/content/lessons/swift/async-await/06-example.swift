func cargarPerfil() async -> (String, Int) {
    async let nombre = obtenerNombre()   // arrancan
    async let edad = obtenerEdad()        // ambas a la vez

    return (await nombre, await edad)     // esperas los dos resultados
}
