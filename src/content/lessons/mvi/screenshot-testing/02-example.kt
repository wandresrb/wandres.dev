private val estadosDeReferencia = listOf(
    "vacio" to CarritoState(),
    "cargando" to CarritoState(cargando = true),
    "error" to CarritoState(error = "Sin conexion"),
    "una-linea" to CarritoState(lineas = listOf(lineaCorta())),
    "nombre-largo" to CarritoState(lineas = listOf(lineaConNombreDe120Caracteres())),
)

@Test
fun `capturas del carrito en tema claro y oscuro`() {
    estadosDeReferencia.forEach { (nombre, estado) ->
        listOf(false, true).forEach { oscuro ->
            capturar(nombre = "carrito-$nombre-${if (oscuro) "oscuro" else "claro"}") {
                TemaApp(oscuro = oscuro) {
                    CarritoPantalla(estado = estado, alEnviar = {})
                }
            }
        }
    }
}
