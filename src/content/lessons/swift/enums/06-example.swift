enum Resultado {
    case exito(datos: String)
    case error(codigo: Int, mensaje: String)
    case cargando
}

let r = Resultado.error(codigo: 404, mensaje: "No encontrado")
