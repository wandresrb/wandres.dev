// Rompe el pliegue: el mismo historial da un resultado distinto cada vez.
function reducer(state: Estado, accion: Accion): Estado {
  if (accion.type === 'nota/crear') {
    return { ...state, ultima: { id: crypto.randomUUID(), en: Date.now() } }
  }
  return state
}
