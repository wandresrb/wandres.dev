// commonMain: toda la configuracion es comun
fun crearCliente(motor: HttpClientEngine) = HttpClient(motor) {
    install(ContentNegotiation) { json(Json { ignoreUnknownKeys = true }) }
    install(HttpRequestRetry) { retryOnServerErrors(maxRetries = 3); exponentialDelay() }
    defaultRequest { url("https://api.ejemplo.com/") }
}

// androidMain
actual fun motorDePlataforma(): HttpClientEngine = OkHttp.create { }
