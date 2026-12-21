// Antipatron: el actor sin invariante, heredado de una clase con candado
actor Servicios {
    var sesion: Sesion?
    var carrito: [Articulo] = []
    var cacheImagenes: [URL: Datos] = [:]
    var metricas: [String: Int] = [:]
}
