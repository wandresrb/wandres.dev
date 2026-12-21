extension Estado {
    mutating func aplicar(_ evento: Evento) {
        switch (self, evento) {
        case (.inicial, .pedir), (.fallo, .pedir):
            self = .cargando
        case (.cargando, .llegaron(let arts)) where arts.isEmpty:
            self = .vacio
        case (.cargando, .llegaron(let arts)):
            self = .cargado(articulos: arts)
        case (.cargando, .rompio(let e)):
            self = .fallo(e)
        default:
            break                      // transiciones no validas: ignoradas
        }
    }
}
