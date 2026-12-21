fn construir(nombre: String, email: String) -> Usuario {
    Usuario {
        nombre,            // en vez de 'nombre: nombre'
        email,             // en vez de 'email: email'
        activo: true,
        inicios_sesion: 0,
    }
}
