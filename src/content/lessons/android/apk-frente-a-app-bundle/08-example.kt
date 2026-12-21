val gestor = SplitInstallManagerFactory.create(context)
val peticion = SplitInstallRequest.newBuilder()
    .addModule("caracteristica_mapas")
    .build()

gestor.registerListener { estado ->
    when (estado.status()) {
        SplitInstallSessionStatus.DOWNLOADING -> mostrarProgreso(estado)
        SplitInstallSessionStatus.REQUIRES_USER_CONFIRMATION -> pedirConfirmacion(estado)
        SplitInstallSessionStatus.INSTALLED -> abrirPantallaDeMapas()
        SplitInstallSessionStatus.FAILED -> avisarDelError()
    }
}

gestor.startInstall(peticion)
