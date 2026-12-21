when (estado) {
    EstadoPermiso.CONCEDIDO -> mostrarClimaLocal()
    EstadoPermiso.PEDIBLE -> pedirUbicacion.launch(PERMISO_APROXIMADO)
    EstadoPermiso.EXPLICABLE -> explicar { pedirUbicacion.launch(PERMISO_APROXIMADO) }
    EstadoPermiso.BLOQUEADO -> mostrarBuscadorDeCiudad()
}
