suspend fun abrirConexion(pool: Pool): Conexion =
    suspendCancellableCoroutine { cont ->
        pool.pedir { conexion ->
            cont.resume(conexion) { _, noEntregada, _ -> noEntregada.close() }
        }
        cont.invokeOnCancellation { pool.abortarPeticion() }
    }
