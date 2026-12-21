func saludar(a usuario: Usuario?) -> String {
    guard let usuario else { return "Hola, invitado" }

    // usuario ya no es opcional en TODO el resto de la funcion
    let apodo = usuario.apodo ?? usuario.nombre
    let saludo = "Hola, \(apodo)"
    return saludo
}
