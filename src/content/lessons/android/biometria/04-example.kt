fun crearClaveAtada(): SecretKey {
    val generador = KeyGenerator.getInstance("AES", "AndroidKeyStore")
    generador.init(
        KeyGenParameterSpec.Builder("clave_biometrica", PURPOSE_ENCRYPT or PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setUserAuthenticationRequired(true)
            // Cero segundos: una autenticacion por cada operacion, sin ventana.
            .setUserAuthenticationParameters(0, AUTH_BIOMETRIC_STRONG)
            // Inscribir una huella nueva invalida la clave: es lo que queremos.
            .setInvalidatedByBiometricEnrollment(true)
            .build(),
    )
    return generador.generateKey()
}

fun pedirAutorizacion(actividad: FragmentActivity, cipher: Cipher) {
    val prompt = BiometricPrompt(
        actividad,
        ContextCompat.getMainExecutor(actividad),
        object : BiometricPrompt.AuthenticationCallback() {
            override fun onAuthenticationSucceeded(r: BiometricPrompt.AuthenticationResult) {
                // El valor esta aqui, no en el hecho de que nos hayan llamado.
                val habilitado = requireNotNull(r.cryptoObject?.cipher)
                revelarCredencial(habilitado)
            }
            override fun onAuthenticationError(codigo: Int, mensaje: CharSequence) {
                manejarError(codigo)
            }
        },
    )
    val info = BiometricPrompt.PromptInfo.Builder()
        .setTitle("Confirma tu identidad")
        .setNegativeButtonText("Cancelar")
        .setAllowedAuthenticators(BIOMETRIC_STRONG)
        .setConfirmationRequired(true)   // imprescindible en modalidades pasivas
        .build()

    prompt.authenticate(info, BiometricPrompt.CryptoObject(cipher))
}
