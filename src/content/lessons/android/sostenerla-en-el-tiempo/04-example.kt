// Verificacion escalonada: el codigo tolera ambos regimenes durante la migracion.
val puedeProgramarExactas: Boolean =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        alarmManager.canScheduleExactAlarms()
    } else {
        true
    }

if (puedeProgramarExactas) {
    programarRecordatorioExacto()
} else {
    // Degradacion honesta: aviso aproximado y explicacion en la interfaz.
    programarRecordatorioAproximado()
    registrarEvento("recordatorio_degradado")
}
