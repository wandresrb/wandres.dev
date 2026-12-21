class Conexion(val host: String) {

    fun String.enviar(): Boolean {
        // this        -> el String, receptor de extension
        // this@Conexion -> la Conexion, receptor de despacho
        println("enviando ${this.length} bytes a ${this@Conexion.host}")
        return true
    }

    fun ejecutar() {
        "PING".enviar()      // legal: hay receptor de despacho
    }
}

fun main() {
    "PING".enviar()          // error: enviar no existe en este ambito
}
