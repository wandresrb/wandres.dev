import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit'

const contador = createSlice({
  name: 'contador',
  initialState: { valor: 0 },
  reducers: {
    // Immer permite "mutar": por debajo produce un estado nuevo inmutable
    incrementar: (state) => { state.valor += 1 },
    sumar: (state, action: PayloadAction<number>) => { state.valor += action.payload },
  },
})

export const { incrementar, sumar } = contador.actions
export const store = configureStore({ reducer: { contador: contador.reducer } })
