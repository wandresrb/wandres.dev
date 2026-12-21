// modelo sin estructura: el trabajo escapa de la funcion que lo crea
func cargarPerfil() {
    DispatchQueue.global().async {
        let datos = descargarSincrono()      // nadie espera esto
        DispatchQueue.main.async { pintar(datos) }
    }
}                                            // la funcion ya termino
