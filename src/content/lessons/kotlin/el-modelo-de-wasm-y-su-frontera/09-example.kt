// Grano fino: una travesia por punto, mas una conversion de cadena por llamada
@JsExport
fun clasificar(etiqueta: String, valor: Double): String = modelo.clasificar(etiqueta, valor)

// Grano grueso: una sola travesia, la iteracion ocurre dentro del modulo
@JsExport
fun clasificarLote(entrada: String): String =
    Json.encodeToString(modelo.clasificarTodo(Json.decodeFromString(entrada)))
