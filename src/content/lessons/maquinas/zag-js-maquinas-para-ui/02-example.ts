import * as menu from '@zag-js/menu'
import { useMachine, normalizeProps } from '@zag-js/react'

export function useMenu(id: string) {
  const servicio = useMachine(menu.machine, { id })        // 1. la maquina, viva y con identidad
  const api = menu.connect(servicio, normalizeProps)       // 2. proyeccion a propiedades de DOM
  return api                                                // 3. el framework solo reparte props
}
