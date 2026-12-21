import { combineReducers, type Reducer } from '@reduxjs/toolkit'

export function crearGestor(inicial: Record<string, Reducer>) {
  const reducers = { ...inicial }
  let combinado = combineReducers(reducers)
  return {
    reducer: (estado: any, accion: any) => combinado(estado, accion),
    añadir(clave: string, r: Reducer) {
      if (reducers[clave]) return
      reducers[clave] = r
      combinado = combineReducers(reducers)
    },
  }
}

// al cargar la pantalla diferida
const gestor = crearGestor({ sesion: sesionReducer })
gestor.añadir('admin', adminReducer)
store.replaceReducer(gestor.reducer)
