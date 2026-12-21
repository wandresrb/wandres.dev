// Síntoma de valor mal modelado como referencia
final class Coordenada {          // dos coordenadas iguales son la misma coordenada
    var lat: Double
    var lon: Double
    init(lat: Double, lon: Double) { self.lat = lat; self.lon = lon }
}

// Síntoma de entidad mal modelada como valor
struct Conexion {                 // ¿quién la cierra? ¿cuál de las copias es la real?
    var id: UUID
    var abierta: Bool
}
