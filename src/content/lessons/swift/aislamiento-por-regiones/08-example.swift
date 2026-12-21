actor Archivo {
    func guardar(_ informe: sending Informe) { ... }
}

// Fabrica que promete devolver algo desconectado
func nuevoInforme(desde datos: [String]) -> sending Informe {
    let i = Informe()
    i.lineas = datos
    return i
}
