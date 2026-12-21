import type { Reducer, AnyAction } from '@reduxjs/toolkit'

const DESHACER = 'historial/deshacer'
const REHACER = 'historial/rehacer'

export function conHistorial<T>(
  reducer: Reducer<T>,
  opciones: { limite: number; ignorar: (a: AnyAction) => boolean },
): Reducer<Historial<T>> {
  return (estado, accion) => {
    if (estado === undefined) {
      return { pasado: [], presente: reducer(undefined, accion), futuro: [] }
    }
    if (accion.type === DESHACER) return deshacer(estado)
    if (accion.type === REHACER) return rehacer(estado)

    const siguiente = reducer(estado.presente, accion)
    // Si el reducer devolvio la misma referencia, no paso nada digno de historia.
    if (siguiente === estado.presente) return estado
    if (opciones.ignorar(accion)) return { ...estado, presente: siguiente }

    const pasado = [...estado.pasado, estado.presente].slice(-opciones.limite)
    return { pasado, presente: siguiente, futuro: [] }
  }
}
