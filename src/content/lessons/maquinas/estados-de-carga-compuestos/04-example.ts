export function vistaDe(snapshot: Snapshot) {
  const conDatos = snapshot.matches({ datos: 'presente' })
  const trabajando = snapshot.matches({ red: 'trabajando' })
  const falla = snapshot.matches({ red: 'fallando' })

  if (!conDatos && trabajando) return 'esqueleto'
  if (!conDatos && falla) return 'errorTotal'
  if (!conDatos) return 'vacio'
  if (trabajando) return 'refrescando'
  if (falla) return 'datosConAviso'
  return 'limpio'
}
