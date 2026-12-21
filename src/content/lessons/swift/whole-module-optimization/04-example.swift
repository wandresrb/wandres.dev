// Sin la palabra final. Con vision de modulo, el compilador prueba
// que nadie hereda de Cache dentro del modulo y despacha directo.
// Archivo a archivo, la misma llamada pasa por la tabla virtual.
internal class Cache {
    private var datos: [String: Int] = [:]
    func leer(_ clave: String) -> Int? { datos[clave] }
}
