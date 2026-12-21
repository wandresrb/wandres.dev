// dominio/carrito.ts  ·  ninguna importacion de framework
export type Linea = { id: string; cantidad: number }
export function agregar(lineas: Linea[], id: string): Linea[] { /* ... */ }
export function total(lineas: Linea[], iva: number): number { /* ... */ }
