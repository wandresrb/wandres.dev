// Almacenamiento asincrono: la instancia viaja con el flujo de ejecucion
import { AsyncLocalStorage } from 'node:async_hooks'

const contexto = new AsyncLocalStorage<Store>()
export const storeActual = () => contexto.getStore()!

export const manejar = (peticion: Request) =>
  contexto.run(crearStorePeticion(), () => renderizar(peticion))
