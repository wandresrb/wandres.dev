// NO necesita integracion: es solo un modulo que se importa
export function formatearFecha(d: Date): string {
  return d.toISOString().slice(0, 10);
}
