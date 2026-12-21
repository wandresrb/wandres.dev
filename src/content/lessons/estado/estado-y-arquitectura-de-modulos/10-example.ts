// el dominio declara lo que necesita, no de donde viene
export type FuentePermisos = { puede: (accion: string) => boolean }

export function crearDominioFacturas(deps: { permisos: FuentePermisos }) {
  const puedeEditar = derivar(() => deps.permisos.puede("editar-factura"))
  return { puedeEditar }
}

// la composicion ocurre solo en el arranque: alli si se conoce todo
const facturas = crearDominioFacturas({ permisos: sesion })
