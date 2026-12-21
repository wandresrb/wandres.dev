// src/lib/precio.ts
export function conIva(base: number, tipo = 0.21): number {
  if (base < 0) throw new RangeError('base negativa');
  return Math.round(base * (1 + tipo) * 100) / 100;
}
