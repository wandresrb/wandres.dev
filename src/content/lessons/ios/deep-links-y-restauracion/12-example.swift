func saneada(_ rutas: [Ruta]) -> [Ruta] {
    var resultado: [Ruta] = []
    for ruta in rutas {
        guard repositorio.existe(ruta) else { break }  // trunca, no descarta todo
        resultado.append(ruta)
    }
    return resultado
}
