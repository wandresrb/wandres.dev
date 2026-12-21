// superficie publica: intenciones y lecturas, nunca la forma interna
export type ItemCarrito = { readonly sku: string; readonly cantidad: number }

export const totalCarrito = derivar(estado, e => calcularTotal(e.lineas))
export const hayStockPendiente = derivar(estado, e => e.pendientes.size > 0)

export function anadirAlCarrito(sku: string, cantidad: number): void { /* ... */ }
export function vaciarCarrito(): void { /* ... */ }
// no se exporta: el mapa de lineas, los indices, ni el esquema de normalizacion
