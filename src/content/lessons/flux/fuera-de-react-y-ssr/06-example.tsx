'use client'
import { createContext, useContext, useRef, type ReactNode } from 'react'
import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'

type TiendaStore = ReturnType<typeof crearTiendaStore>

export const crearTiendaStore = (inicial?: Partial<Tienda>) =>
  createStore<Tienda>()((set) => ({ ...estadoBase, ...inicial, /* acciones */ }))

const Ctx = createContext<TiendaStore | null>(null)

export function TiendaProvider({ children, inicial }: { children: ReactNode; inicial?: Partial<Tienda> }) {
  const ref = useRef<TiendaStore>()
  if (!ref.current) ref.current = crearTiendaStore(inicial)   // una sola vez por arbol
  return <Ctx.Provider value={ref.current}>{children}</Ctx.Provider>
}

export function useTienda<T>(sel: (s: Tienda) => T): T {
  const store = useContext(Ctx)
  if (!store) throw new Error('useTienda fuera de TiendaProvider')
  return useStore(store, sel)
}
