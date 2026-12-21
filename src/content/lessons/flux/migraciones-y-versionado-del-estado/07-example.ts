// Retirada documentada: por debajo del umbral no se interpreta, se descarta.
const VERSION_MINIMA_SOPORTADA = 5

const migrar = (guardado: unknown, version: number) => {
  if (version < VERSION_MINIMA_SOPORTADA) return undefined   // arranque limpio
  let s = guardado as Record<string, unknown>
  if (version < 6) s = { ...s, moneda: 'EUR' }
  if (version < 7) s = { ...s, importeCent: Math.round(Number(s.importe) * 100) }
  return s
}
