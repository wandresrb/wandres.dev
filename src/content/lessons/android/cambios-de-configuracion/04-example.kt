override fun onDestroy() {
    super.onDestroy()
    if (isChangingConfigurations) {
        // adios tecnico: habra otra instancia inmediatamente
    } else {
        // adios real: el usuario se ha ido o el sistema esta terminando la tarea
    }
}
