import { createSlice } from '@reduxjs/toolkit'

const carrito = createSlice({
  name: 'carrito',
  initialState: { lineas: [] as string[] },
  reducers: {
    agregar: (s, a: { payload: string }) => { s.lineas.push(a.payload) },
    vaciar: (s) => { s.lineas = [] },
  },
  selectors: { total: (s) => s.lineas.length },
})

export const { agregar, vaciar } = carrito.actions
export const { total } = carrito.selectors
export default carrito.reducer
