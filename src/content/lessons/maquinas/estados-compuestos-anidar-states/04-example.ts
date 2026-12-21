const actor = createActor(compra).start()

actor.getSnapshot().value            // 'carrito'   -> hoja en la raiz: cadena
actor.send({ type: 'PAGAR' })
actor.getSnapshot().value            // { pago: 'validando' }  -> ruta anidada
actor.send({ type: 'RECHAZAR' })
actor.getSnapshot().value            // { pago: 'rechazado' }

// La comparacion por igualdad deja de servir en cuanto hay profundidad:
actor.getSnapshot().value === 'pago' // false SIEMPRE, aunque estemos en pago
