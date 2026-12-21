const s = actor.getSnapshot()

s.matches('pago')                    // prefijo de un segmento: parcial
s.matches('pago.validando')          // notacion de punto: camino completo
s.matches({ pago: 'validando' })     // notacion de objeto: identico al anterior

// Con tres niveles, ambas notaciones escalan igual:
s.matches('pago.tarjeta.3ds')
s.matches({ pago: { tarjeta: '3ds' } })
