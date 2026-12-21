// clase y propiedad legibles en el propio nombre
export const puedeCancelarse = derivar(...)    // hecho del producto, no calculo
export function cancelarPedido(id: string) {}  // intencion, no mutacion
export const clavePedido = (id: string) => ["pedidos", id] as const  // remoto

// prohibido por convencion: revela implementacion y ata el interior
// export const getPedidosMap = ...
// export function setEstadoPedido(...)
