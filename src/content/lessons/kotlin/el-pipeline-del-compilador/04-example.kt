// Sintacticamente impecable, semanticamente imposible.
fun demo() {
    val data = 1          // 'data' es palabra clave blanda: vale como nombre
    inexistente(data)     // el parser no protesta; el frontend si
}
