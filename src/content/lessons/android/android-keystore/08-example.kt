fun descifrarSeguro(bloque: ByteArray): Resultado = try {
    Resultado.Ok(cofre.descifrar(bloque))
} catch (e: KeyPermanentlyInvalidatedException) {
    KeyStore.getInstance("AndroidKeyStore").apply { load(null) }.deleteEntry(ALIAS)
    Resultado.RequiereNuevoRegistro          // reconstruir, jamas reintentar
} catch (e: AEADBadTagException) {
    Resultado.DatoCorrupto                   // integridad rota: no confiar en el
}
