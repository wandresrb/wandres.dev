if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
    !tieneAcceso(this, Manifest.permission.POST_NOTIFICATIONS)
) {
    pedirNotificaciones.launch(Manifest.permission.POST_NOTIFICATIONS)
}
