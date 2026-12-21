// Tres canales sobre la misma asociacion, con politicas deliberadamente distintas
const ops = pc.createDataChannel("ops", {
  negotiated: true, id: 1, ordered: true          // fiable y ordenado: operaciones
});

const presencia = pc.createDataChannel("presencia", {
  negotiated: true, id: 2,
  ordered: false, maxPacketLifeTime: 500          // caduca: cursores y estado efimero
});

const bloques = pc.createDataChannel("bloques", {
  negotiated: true, id: 3,
  ordered: false                                   // fiable pero sin orden: trozos
});
