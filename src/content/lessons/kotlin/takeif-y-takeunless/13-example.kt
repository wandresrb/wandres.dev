// El recurso se cierra aunque el bloque lance
conexion.use { c ->
    c.preparar("select 1").use { sentencia -> sentencia.ejecutar() }
}
