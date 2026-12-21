// Mudo: describe la mecánica y no dice nada del dominio.
dispatch({ type: 'usuario/set', payload: { verificado: true } })

// Legible: declara la intención y el historial cuenta una historia.
dispatch({ type: 'usuario/correoVerificado', payload: { id } })
