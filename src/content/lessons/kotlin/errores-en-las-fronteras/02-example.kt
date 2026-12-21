// Adaptador: unico sitio que conoce la tecnologia
class RepositorioSql(private val ds: DataSource) : RepositorioPedidos {

    override fun buscar(id: PedidoId): Salida<Pedido, ErrorRepositorio> =
        try {
            Salida.Exito(consultar(id))
        } catch (e: SQLTimeoutException) {
            Salida.Fallo(ErrorRepositorio.NoDisponible)
        } catch (e: SQLException) {
            Salida.Fallo(ErrorRepositorio.Averia(e))   // la causa viaja, no el tipo
        }
}
