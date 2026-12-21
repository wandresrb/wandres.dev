// Delegar en vez de esperar: la continuacion vuelve como mensaje.
function manejarBien(mensaje: Mensaje, yo: Direccion): Efecto {
  return {
    envios: [[pasarela, { tipo: 'cobrar', importe: mensaje.importe, responder: yo }]],
    creados: [],
    siguiente: cobrando(mensaje.importe), // estado explicito de espera
  }
}
