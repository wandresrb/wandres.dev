// contrato legitimo: tipos, claves y funciones puras
export type PedidoId = string & { readonly marca: unique symbol }
export const clavePedido = (id: PedidoId) => ["pedidos", id] as const
export function esCancelable(estado: EstadoPedido): boolean { /* pura */ }

// hipertrofia: el contrato empieza a poseer estado y a hablar con la red
// export const storePedidos = crearStore(...)   <- ya no es un contrato
// export async function traerPedido(id) { ... } <- arrastra el cliente http
