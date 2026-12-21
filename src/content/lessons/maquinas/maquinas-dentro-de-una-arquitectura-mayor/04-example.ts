// El puente: una direccion son eventos, la otra son acciones. Nada mas.
import { createActor } from 'xstate'
import { store } from './store'
import { checkout } from './checkout'

const actor = createActor(checkout).start()

// Maquina hacia contenedor: cada cambio de modo se publica como accion.
let anterior: unknown = null
actor.subscribe((snap) => {
  if (snap.value !== anterior) {
    anterior = snap.value
    store.dispatch({ type: 'checkout/modo', payload: snap.value })
  }
})

// Contenedor hacia maquina: solo lo que la maquina necesita para decidir.
store.subscribe(() => {
  const carrito = store.getState().carrito
  actor.send({ type: 'CARRITO_CAMBIO', lineas: carrito.lineas.length })
})
