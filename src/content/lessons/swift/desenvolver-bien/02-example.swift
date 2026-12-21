// if let: la ausencia es una rama legítima del flujo
if let apodo = usuario.apodo {
    mostrar(apodo)
} else {
    mostrarNombreLegal(usuario.nombre)
}

// guard let: la ausencia significa que esta función no tiene nada que hacer
func enviar(a destinatario: Usuario) throws {
    guard let correo = destinatario.correo else {
        throw EnvioError.sinDireccion
    }
    // a partir de aquí, y hasta el final de la función, correo es un String
    try transporte.enviar(a: correo)
}
