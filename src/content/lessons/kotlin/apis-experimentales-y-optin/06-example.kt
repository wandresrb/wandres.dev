// Consentimiento local: la decision muere aqui
@OptIn(RedExperimental::class)
internal fun abrirTodas(hosts: List<String>): List<Conexion> =
    conectarPorLotes(hosts)

// Consentimiento propagado: quien me llame tambien tendra que firmar
@RedExperimental
public fun abrirTodasPublica(hosts: List<String>): List<Conexion> =
    conectarPorLotes(hosts)
