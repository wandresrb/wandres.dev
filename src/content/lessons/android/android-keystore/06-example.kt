class CofreLocal(private val clave: SecretKey) {

    fun cifrar(datos: ByteArray): ByteArray {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, clave)   // el IV lo genera el proveedor
        val cuerpo = cipher.doFinal(datos)
        return cipher.iv + cuerpo                 // IV al frente, no es secreto
    }

    fun descifrar(bloque: ByteArray): ByteArray {
        val iv = bloque.copyOfRange(0, 12)
        val cuerpo = bloque.copyOfRange(12, bloque.size)
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, clave, GCMParameterSpec(128, iv))
        return cipher.doFinal(cuerpo)             // lanza si la etiqueta no cuadra
    }
}
