import { subscribe } from 'valtio'
import { derive } from 'valtio/utils'

const derivado = derive({ doble: (get) => get(estado).contador * 2 })
subscribe(estado, () => console.log('cambio', estado.contador))
