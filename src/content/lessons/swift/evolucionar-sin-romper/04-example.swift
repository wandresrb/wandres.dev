switch estado {
case .activo: activar()
case .pausado: pausar()
@unknown default: registrar("estado no reconocido")
}
