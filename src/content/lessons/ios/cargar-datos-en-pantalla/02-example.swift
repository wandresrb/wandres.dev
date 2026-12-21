enum Carga<Valor> {
    case inicial
    case cargando
    case exito(Valor)
    case fallo(Error)

    var valor: Valor? {
        if case .exito(let v) = self { return v }
        return nil
    }
}
