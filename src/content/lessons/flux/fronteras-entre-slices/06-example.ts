// app/selectores/pedido.ts: vive por encima de los tres dominios
import { createSelector } from '@reduxjs/toolkit'
import { selectLineas } from '../../features/carrito/carritoSlice'
import { selectDescuento } from '../../features/usuarios/usuariosSlice'
import { selectTipoIva } from '../../features/facturacion/facturacionSlice'

export const selectTotalPedido = createSelector(
  [selectLineas, selectDescuento, selectTipoIva],
  (lineas, descuento, iva) => lineas.length * (1 - descuento) * (1 + iva),
)
