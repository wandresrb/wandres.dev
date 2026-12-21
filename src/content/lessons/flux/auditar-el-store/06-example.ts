const destino = (f: FilaDeAuditoria): string => {
  if (f.procedencia === 'muerto') return 'borrar ahora, riesgo cero'
  if (f.procedencia === 'derivado') return 'convertir en selector, no migra'
  if (f.procedencia === 'servidor') return 'cache de datos, leccion 2'
  if (f.lectores <= 1) return 'bajar a useState o a la URL'
  return 'estado de cliente real, leccion 3'
}

const plan = filas.map((f) => [f.ruta, destino(f)] as const)
