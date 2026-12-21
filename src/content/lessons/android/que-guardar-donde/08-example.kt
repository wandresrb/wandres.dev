// la clave se genera una vez y jamas sale del hardware seguro
val spec = KeyGenParameterSpec.Builder("clave_sesion",
        KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
    .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
    .setUserAuthenticationRequired(true)     // exige huella o patron para usarla
    .build()
