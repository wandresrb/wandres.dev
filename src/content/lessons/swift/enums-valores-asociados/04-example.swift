enum Peticion {
    case get(ruta: String)
    case post(ruta: String, cuerpo: Data)
    case borrar(id: UUID)
    case ninguna
}

let p = Peticion.post(ruta: "/usuarios", cuerpo: Data())
