// SERVIDOR: precargar, esperar, deshidratar
const cliente = obtenerCliente()

await Promise.all([
  cliente.prefetchQuery({ queryKey: ['articulos'], queryFn: traerArticulos }),
  cliente.prefetchQuery({ queryKey: ['perfil', id], queryFn: () => traerPerfil(id) }),
])

const estado = dehydrate(cliente) // claves, datos y marcas de tiempo
