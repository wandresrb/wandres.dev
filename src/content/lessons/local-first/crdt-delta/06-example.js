// Acumular deltas en local y vaciar por tiempo o por tamano
let pendiente = {};

function aplicarLocal(d) {
  estado    = mezclar(estado, d);
  pendiente = mezclar(pendiente, d); // la asociatividad lo autoriza
}

function vaciar(enviar) {
  if (Object.keys(pendiente).length === 0) return;
  enviar(pendiente);
  pendiente = {}; // solo tras confirmar; si no, se reintenta sin dano
}
