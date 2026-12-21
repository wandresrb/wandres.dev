// Una sola salida: el opcional basta y no oculta nada.
@Presents var detalle: Detalle.State?

// Varias salidas excluyentes: el enum garantiza que solo hay una.
@Presents var destination: Destination.State?

// Concurrencia deliberada: dos ejes que sí pueden coexistir.
@Presents var destination: Destination.State?
@Presents var errorDeRed: AlertState<Action.Alerta>?
