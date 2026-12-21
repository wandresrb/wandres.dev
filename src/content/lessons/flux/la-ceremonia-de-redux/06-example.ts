import { createSlice, configureStore } from '@reduxjs/toolkit'

const counter = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1 }, // Immer: mutas y produce inmutable
  },
})

export const { increment } = counter.actions
export const store = configureStore({ reducer: { counter: counter.reducer } })
