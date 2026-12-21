// Antes: decision y efecto entrelazados, imposible de invocar sin mundo
async function alPulsarPublicar() {
  const ahora = Date.now()
  if (ahora - ultimoEnvio < 30_000) return mostrarAviso('Espera un poco')
  await fetch('/api/publicar', { method: 'POST', body: borrador })
}

// Despues: la decision es una funcion pura que devuelve una intencion
type Intencion =
  | { tipo: 'PUBLICAR'; cuerpo: string }
  | { tipo: 'AVISAR'; texto: string }

function decidirPublicacion(
  borrador: string,
  ahora: number,
  ultimoEnvio: number,
): Intencion {
  if (ahora - ultimoEnvio < 30_000) return { tipo: 'AVISAR', texto: 'Espera un poco' }
  return { tipo: 'PUBLICAR', cuerpo: borrador }
}
