switch codigo {
case .exito: manejar()
case .fallo: reintentar()
@unknown default:                 // avisa si el enum crece, pero compila
    registrar("caso desconocido")
}
