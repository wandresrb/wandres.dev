HttpClient(OkHttp) {
    engine {
        preconfigured = clienteOkHttpCompartido
        // o bien: addInterceptor(...), config { ... }
    }
}
