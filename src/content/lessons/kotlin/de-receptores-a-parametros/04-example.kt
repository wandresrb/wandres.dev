// Diseno antiguo. La instancia capturaba el contexto de su construccion.
context(Transaccion)
class Repositorio {
    fun guardar(p: Pedido) = registrar(p)   // que transaccion, y hasta cuando
}
