// Cada replica mantiene un mapa disperso: id de replica -> contador
function crearReloj(idPropio) {
  return { idPropio, v: Object.create(null) };
}

function eventoLocal(reloj) {
  const v = reloj.v;
  v[reloj.idPropio] = (v[reloj.idPropio] ?? 0) + 1; // solo la coordenada propia
  return { ...v }; // el sello inmutable que viaja con el evento
}

function alRecibir(reloj, selloRemoto) {
  const v = reloj.v;
  for (const id of Object.keys(selloRemoto)) {
    v[id] = Math.max(v[id] ?? 0, selloRemoto[id]); // maximo puntual, coordenada a coordenada
  }
  v[reloj.idPropio] = (v[reloj.idPropio] ?? 0) + 1; // recibir tambien es un evento local
  return { ...v };
}
