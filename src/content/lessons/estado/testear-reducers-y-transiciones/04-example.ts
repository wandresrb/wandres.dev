// En vez de afirmar solo el campo que interesa, afirma el estado
// de partida con el delta declarado. Sigue detectando interferencias.
const despues = reducer(antes, { tipo: 'ALTERNAR' })
expect(despues).toEqual({ ...antes, abierto: !antes.abierto })
