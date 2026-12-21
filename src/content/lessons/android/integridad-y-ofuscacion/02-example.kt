// En el cliente: pedir y transportar. Nada mas.
class Integridad(private val gestor: StandardIntegrityManager) {

    suspend fun tokenPara(retoDelServidor: String): String {
        val proveedor = gestor.prepareIntegrityToken(
            PrepareIntegrityTokenRequest.builder()
                .setCloudProjectNumber(NUMERO_DE_PROYECTO)
                .build(),
        ).await()

        val respuesta = proveedor.request(
            StandardIntegrityTokenRequest.builder()
                .setRequestHash(retoDelServidor)   // ata el token a la operacion
                .build(),
        ).await()

        return respuesta.token()   // opaco: no se abre ni se interpreta aqui
    }
}
