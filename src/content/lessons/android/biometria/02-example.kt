val gestor = BiometricManager.from(context)
val requisito = BIOMETRIC_STRONG          // no aceptamos clase debil

when (gestor.canAuthenticate(requisito)) {
    BiometricManager.BIOMETRIC_SUCCESS -> lanzarPrompt()
    BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED -> pedirInscripcion()
    BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE,
    BiometricManager.BIOMETRIC_ERROR_SECURITY_UPDATE_REQUIRED ->
        usarCredencialDelDispositivo()
    else -> reintentarMasTarde()
}
