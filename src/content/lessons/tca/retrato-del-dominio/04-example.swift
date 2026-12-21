// Incorrecto: el State deja de ser un valor
struct State {
  var articulos: [Articulo] = []
  var api: APIClient
  var alCompletar: () -> Void
}
