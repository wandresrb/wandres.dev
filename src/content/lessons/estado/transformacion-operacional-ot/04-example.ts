// Modelo cliente-servidor: el cliente guarda lo que aun no le han confirmado
let pendientes: Op[] = []

function alRecibirDelServidor(remota: Op) {
  let op = remota
  const nuevasPendientes: Op[] = []
  for (const local of pendientes) {
    nuevasPendientes.push(transformar(local, op))  // mis pendientes se ajustan
    op = transformar(op, local)                    // la remota se ajusta a mi
  }
  pendientes = nuevasPendientes
  aplicarEnDocumento(op)
}
