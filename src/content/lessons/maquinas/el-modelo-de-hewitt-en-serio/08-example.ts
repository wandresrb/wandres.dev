// La entrega esta garantizada, luego el mensaje leer llega SIEMPRE
// y el actor se detiene: el programa termina en todas las ejecuciones.
// Pero el retardo no tiene cota, luego el total devuelto no tiene cota.
const detenido: Comportamiento = () => ({ envios: [], creados: [], siguiente: detenido })

const contando = (n: number): Comportamiento => (mensaje, yo) => {
  if (mensaje.tipo === 'leer') {
    return {
      envios: [[mensaje.responder, { tipo: 'valor', valor: n }]],
      creados: [],
      siguiente: detenido,
    }
  }
  return { envios: [[yo, { tipo: 'incrementar' }]], creados: [], siguiente: contando(n + 1) }
}
