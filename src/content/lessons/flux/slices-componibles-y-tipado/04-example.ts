import { create, type StateCreator } from 'zustand'

export type AuthSlice = {
  usuario: string | null
  entrar: (u: string) => void
  salir: () => void
}

export type CarritoSlice = {
  lineas: Linea[]
  anadir: (l: Linea) => void
  vaciarSiSinSesion: () => void
}

export type Tienda = AuthSlice & CarritoSlice   // la interseccion es el store

export const crearAuth: StateCreator<Tienda, [], [], AuthSlice> = (set) => ({
  usuario: null,
  entrar: (u) => set({ usuario: u }),
  salir: () => set({ usuario: null }),
})

export const useTienda = create<Tienda>()((...a) => ({
  ...crearAuth(...a),
  ...crearCarrito(...a),
}))
