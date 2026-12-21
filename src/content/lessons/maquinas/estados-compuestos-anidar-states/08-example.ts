// El hijo llega a final -> el compuesto emite onDone -> el padre transita.
actor.send({ type: 'PAGAR' })
actor.send({ type: 'AUTORIZAR' })
actor.getSnapshot().value    // 'confirmada', no { pago: 'autorizado' }
