// La clave nace con la intencion, no con el intento.
const clave = crypto.randomUUID()

async function confirmar(pedido: Pedido) {
  for (let intento = 0; intento < 3; intento++) {
    try {
      return await api.confirmar(pedido, { claveIdempotencia: clave })
    } catch (e) {
      if (!esTransitorio(e)) throw e
      await esperar(2 ** intento * 200)
    }
  }
  throw new Error("agotados los reintentos")
}
// El servidor guarda clave y respuesta. El segundo intento
// no vuelve a cobrar: devuelve la respuesta del primero.
