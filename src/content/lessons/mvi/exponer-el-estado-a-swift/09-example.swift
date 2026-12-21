// Con SKIE: el flujo es una secuencia asincrona y la sellada una enumeracion
func observarEfectos() async {
    for await efecto in contenedor.efectos {
        switch onEnum(of: efecto) {
        case .confirmado: mostrarExito()
        case .rechazado(let r): mostrarError(r.motivo)
        case .requiereVerificacion(let v): abrir(v.url)
        }
    }
}
