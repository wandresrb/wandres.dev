val cliente = HttpClient(OkHttp) {
    install(ContentNegotiation) { json(analizador) }
    install(HttpTimeout) {
        connectTimeoutMillis = 10_000
        requestTimeoutMillis = 30_000
        socketTimeoutMillis = 15_000
    }
    defaultRequest {
        url("https://api.ejemplo.com/v1/")
        header("Accept", "application/json")
    }
}

suspend fun producto(id: String): ProductoDto =
    cliente.get("productos/$id") {
        parameter("expandir", "precio")
    }.body()
