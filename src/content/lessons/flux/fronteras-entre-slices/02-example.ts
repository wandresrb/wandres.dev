// Acoplamiento silencioso: carrito conoce la forma interna de usuarios.
// Ninguna importacion lo delata; un cambio en usuarios lo rompe en silencio.
export const selectDescuento = (s: RootState) =>
  s.usuarios.actual.plan === 'premium' ? 0.2 : 0

// Frontera respetada: carrito consume la superficie publica de usuarios.
import { selectPlan } from '../usuarios/usuariosSlice'
export const selectDescuentoOk = (s: RootState) =>
  selectPlan(s) === 'premium' ? 0.2 : 0
