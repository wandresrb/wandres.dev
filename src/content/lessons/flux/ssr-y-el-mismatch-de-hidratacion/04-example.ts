// En servidor, una instancia por peticion; en cliente, una sola para toda la sesion.
let deCliente: Store | undefined

export function obtenerStore(inicial?: Partial<Estado>) {
  if (typeof window === 'undefined') return crearStore(inicial)  // nunca compartir
  deCliente ??= crearStore(inicial)
  return deCliente
}
