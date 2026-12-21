function assertNunca(x: never): never {
  throw new Error(`Evento no manejado: ${JSON.stringify(x)}`)
}

function reducerExhaustivo(estado: Estado, evento: Evento): Estado {
  switch (evento.tipo) {
    case 'ANADIR': return { ...estado, items: [...estado.items, evento.item] }
    case 'VACIAR': return { ...estado, items: [] }
    case 'ALTERNAR': return { ...estado, abierto: !estado.abierto }
    // Si manana anades un evento y olvidas su caso, esta linea deja de compilar
    default: return assertNunca(evento)
  }
}
