// El duck completo: escritura, lectura y tipos en un solo modulo.
export type Estado = { lineas: string[] }

// Lectura: los consumidores nunca tocan la forma interna.
export const selectLineas = (raiz: { carrito: Estado }) => raiz.carrito.lineas
export const selectTotal = (raiz: { carrito: Estado }) => raiz.carrito.lineas.length

// Variante re-ducks cuando el modulo crece de fichero a carpeta:
// features/carrito/actions.ts, reducer.ts, selectors.ts, types.ts
// features/carrito/index.ts  reexporta exactamente la misma superficie
