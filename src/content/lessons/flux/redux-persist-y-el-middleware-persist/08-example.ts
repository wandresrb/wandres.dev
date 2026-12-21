// Fusion profunda solo donde hace falta, y explicita.
merge: (guardado, actual) => {
  const g = guardado as Partial<Estado>
  return {
    ...actual,
    ...g,
    tabla: { ...actual.tabla, ...(g.tabla ?? {}) },   // sin esto se pierde lo nuevo
  }
},
