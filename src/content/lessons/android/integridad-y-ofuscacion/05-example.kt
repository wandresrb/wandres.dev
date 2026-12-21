// Esto es una heuristica de friccion, no un control de seguridad.
// Sirve para apartar al curioso; no detiene a nadie con intencion.
fun indiciosDeManipulacion(): Boolean =
    listOf("/system/xbin/su", "/system/bin/su", "/sbin/su")
        .any { java.io.File(it).exists() } ||
        Build.TAGS?.contains("test-keys") == true ||
        Build.FINGERPRINT.startsWith("generic")
