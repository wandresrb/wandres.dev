const contador = (valor: number): Comportamiento => (mensaje) => {
  if (mensaje.tipo === 'incrementar') {
    return { envios: [], creados: [], siguiente: contador(valor + 1) }
  }
  if (mensaje.tipo === 'leer') {
    return {
      envios: [[mensaje.responder, { tipo: 'valor', valor }]],
      creados: [],
      siguiente: contador(valor),
    }
  }
  return { envios: [], creados: [], siguiente: contador(valor) }
}
