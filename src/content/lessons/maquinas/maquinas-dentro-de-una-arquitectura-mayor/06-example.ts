// La senal lee la maquina. Nunca al reves.
const modo = createMemo(() => snapshot().value)
const puedePagar = createMemo(() => modo() === 'listo' && lineas().length > 0)

// Derivado en la capa reactiva, no en el contexto de la maquina.
const totalConImpuestos = createMemo(() =>
  lineas().reduce((suma, l) => suma + l.precio * l.cantidad, 0) * 1.21
)

// El unico camino de vuelta pasa por un evento explicito y nombrado.
const confirmar = () => actor.send({ type: 'CONFIRMAR' })
