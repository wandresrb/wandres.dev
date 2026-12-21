// Secuencial por accidente: tres viajes uno detras de otro.
const perfil = await fetch(URL_PERFIL).then((r) => r.json());
const pedidos = await fetch(URL_PEDIDOS).then((r) => r.json());
const avisos = await fetch(URL_AVISOS).then((r) => r.json());

// Paralelo: el coste total es el del mas lento, no la suma.
const [perfil2, pedidos2, avisos2] = await Promise.all([
  fetch(URL_PERFIL).then((r) => r.json()),
  fetch(URL_PEDIDOS).then((r) => r.json()),
  fetch(URL_AVISOS).then((r) => r.json()),
]);
