func montarPantalla() async throws -> Pantalla {
    async let perfil  = api.perfil()        // arranca ya
    async let noticias = api.noticias()     // arranca ya, en paralelo
    async let ajustes  = api.ajustes()      // arranca ya

    // aqui sigue corriendo codigo sincrono mientras las tres trabajan
    let plantilla = plantillaPorDefecto()

    return try await Pantalla(perfil: perfil,
                              noticias: noticias,
                              ajustes: ajustes,
                              plantilla: plantilla)
}
