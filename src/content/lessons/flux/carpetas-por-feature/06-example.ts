// features/carrito/index.ts: la unica puerta legitima
export { default as CarritoPanel } from './CarritoPanel'
export { agregar, vaciar } from './carritoSlice'
export { selectTotal } from './carritoSlice'
// el reducer lo importa solo app/store.ts
export { default as carritoReducer } from './carritoSlice'
