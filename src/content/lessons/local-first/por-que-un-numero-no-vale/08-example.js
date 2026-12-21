// Enviar el hecho en vez del resultado: correcto solo si cada mensaje
// se aplica exactamente una vez, que es justo lo que la red no ofrece
function aplicarDelta(r, delta) {
  return { ...r, valor: r.valor + delta.cantidad };
}

let cen = crearReplica("cen", 42);
const mensaje = { de: "ana", cantidad: 1 };

cen = aplicarDelta(cen, mensaje); // 43
cen = aplicarDelta(cen, mensaje); // 44 tras un reintento del transporte
