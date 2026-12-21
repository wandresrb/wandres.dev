import fc from 'fast-check'

// El universal: ordenar una lista no cambia cual es su maximo.
fc.assert(
  fc.property(fc.array(fc.integer(), { minLength: 1 }), xs =>
    [...xs].sort().at(-1) === Math.max(...xs)),
)
