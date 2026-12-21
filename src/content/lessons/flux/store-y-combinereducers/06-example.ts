import { configureStore } from '@reduxjs/toolkit'
import usuarioReducer from './usuarioSlice'
import todosReducer from './todosSlice'

export const store = configureStore({
  reducer: {                 // configureStore llama a combineReducers por ti
    usuario: usuarioReducer,
    todos: todosReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
