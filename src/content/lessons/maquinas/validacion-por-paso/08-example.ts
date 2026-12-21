const PASO_DE_CAMPO = {
  nombre: 'datos',
  email: 'datos',
  calle: 'direccion',
  ciudad: 'direccion',
  tarjeta: 'pago',
} as const

export function pasoCulpable(errores: Record<string, string>) {
  const campos = Object.keys(errores)
  return campos.length === 0 ? null : PASO_DE_CAMPO[campos[0] as keyof typeof PASO_DE_CAMPO]
}
