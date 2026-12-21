fun ErrorRed.accion(): Accion = when (this) {
    ErrorRed.SinConexion, ErrorRed.TiempoAgotado -> Accion.Reintentar
    is ErrorRed.Servidor -> Accion.ReintentarMasTarde
    ErrorRed.SesionCaducida -> Accion.Identificarse
    is ErrorRed.DemasiadasPeticiones -> Accion.EsperarAutomatico(esperaSegundos)
    is ErrorRed.Validacion -> Accion.CorregirFormulario(campos)
    is ErrorRed.SinPermiso, ErrorRed.NoEncontrado -> Accion.Ninguna
    is ErrorRed.ContratoRoto -> Accion.ReportarYRegistrar
}
