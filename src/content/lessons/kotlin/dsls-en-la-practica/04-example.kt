fun Application.modulo() {
    install(ContentNegotiation) {
        json()
    }
    routing {
        get("/salud") {
            call.respondText("ok")
        }
        route("/api") {
            post("/pedidos") { /* ... */ }
        }
    }
}
