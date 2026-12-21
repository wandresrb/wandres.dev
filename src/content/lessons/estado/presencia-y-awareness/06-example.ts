// Limitacion de frecuencia con ultimo valor: descarta los intermedios
let pendiente: Presencia | null = null
let programado = false

function publicar(p: Presencia) {
  pendiente = p                     // solo importa el mas reciente
  if (programado) return
  programado = true
  setTimeout(() => {
    enviar({ ...pendiente!, visto: Date.now() })
    programado = false
  }, 40)
}

// Expiracion: los ausentes desaparecen solos, sin mensaje de despedida
setInterval(() => {
  const ahora = Date.now()
  for (const [id, p] of mapa) if (ahora - p.visto > 15000) mapa.delete(id)
}, 5000)
