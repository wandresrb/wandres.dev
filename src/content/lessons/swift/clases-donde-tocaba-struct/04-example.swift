struct Filtro: Equatable, Hashable, Sendable {
    var texto = ""
    var soloActivos = false

    func conSoloActivos(_ v: Bool) -> Filtro {     // estilo funcional
        var copia = self; copia.soloActivos = v; return copia
    }
}

func aplicarPresetSemanal(_ f: Filtro) -> [Registro] {
    consultar(con: f.conSoloActivos(true))          // no toca al llamante
}
