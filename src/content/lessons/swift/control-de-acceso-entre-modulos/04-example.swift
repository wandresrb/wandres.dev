public struct Coordenada {
    public var latitud: Double
    public var longitud: Double
    // el inicializador por miembros existe, pero es internal
}
// desde otro modulo: Coordenada(latitud: 0, longitud: 0)  no compila
