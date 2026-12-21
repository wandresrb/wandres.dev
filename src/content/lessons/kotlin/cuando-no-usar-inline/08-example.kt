// Mide algo que no existe en produccion: un unico punto de llamada
fun ensayo() {
    repeat(10_000_000) { procesarLote(datos) { it.valido } }
}
