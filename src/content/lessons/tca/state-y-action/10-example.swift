// Frágil: campos sueltos permiten combinaciones que no deberían existir
struct State {
  var cargando = false
  var datos: [Articulo] = []
  var error: String? = nil
}
