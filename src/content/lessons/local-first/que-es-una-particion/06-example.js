// Esto no es deteccion de fallo: es una decision con nombre propio.
const PLAZO_MS = 5000;

async function pedirConPlazo(url, señal) {
  const reloj = new Promise((_, rechazar) =>
    setTimeout(() => rechazar(new ParticionSospechada(url)), PLAZO_MS)
  );
  // Si gana el reloj, no sabemos nada del servidor: solo que decidimos no esperar mas.
  return Promise.race([fetch(url, { signal: señal }), reloj]);
}
