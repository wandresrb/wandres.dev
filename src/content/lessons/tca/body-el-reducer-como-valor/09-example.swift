// Mal: se ejecuta en CADA accion despachada.
var body: some ReducerOf<Self> {
  let formateador = DateFormatter()   // caro, y reconstruido cada vez
  Reduce { state, action in ... }
}

// Bien: el coste vive fuera del body.
private let formateador = DateFormatter()
var body: some ReducerOf<Self> {
  Reduce { state, action in ... }     // captura la propiedad ya construida
}
