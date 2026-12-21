fun main() {
    with(Conexion("ejemplo.org")) {
        "PING".enviar()      // legal: with aporta el receptor de despacho
    }
}
