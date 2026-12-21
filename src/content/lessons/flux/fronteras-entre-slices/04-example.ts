import { createSlice } from '@reduxjs/toolkit'
import { sesionCerrada } from '../sesion/sesionSlice'

const carrito = createSlice({
  name: 'carrito',
  initialState: { lineas: [] as string[] },
  reducers: { agregar: (s, a: { payload: string }) => { s.lineas.push(a.payload) } },
  extraReducers: (builder) => {
    // carrito escucha a sesion; sesion no sabe que carrito existe
    builder.addCase(sesionCerrada, (s) => { s.lineas = [] })
  },
})
