export function claseDeDispositivo(ms) {
  if (ms < 120) return 'rapido';    // portatil o gama alta
  if (ms < 400) return 'medio';     // gama media reciente
  if (ms < 900) return 'lento';     // gama media antigua o baja actual
  return 'muy-lento';               // gama baja antigua
}
