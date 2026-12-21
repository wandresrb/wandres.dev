// Swift sin ayudas: la exhaustividad se convierte en disciplina
switch efecto {
case let confirmado as PagoEfectoConfirmado: mostrarExito()
case let rechazado as PagoEfectoRechazado: mostrarError(rechazado.motivo)
default: break  // aqui se pierden en silencio los casos nuevos
}
