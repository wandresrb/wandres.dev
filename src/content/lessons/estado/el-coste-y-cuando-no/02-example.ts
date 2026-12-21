// Los eventos viejos no se reescriben: se traducen antes de plegar
type PagoV1 = { tipo: 'PagoRecibido'; v: 1; total: number }
type PagoV2 = { tipo: 'PagoRecibido'; v: 2; base: number; impuesto: number }

function alDia(e: PagoV1 | PagoV2): PagoV2 {
  if (e.v === 2) return e
  // Suposicion historica documentada: antes el impuesto iba incluido al 21 por ciento
  const base = Math.round((e.total / 1.21) * 100) / 100
  return { tipo: 'PagoRecibido', v: 2, base, impuesto: e.total - base }
}
