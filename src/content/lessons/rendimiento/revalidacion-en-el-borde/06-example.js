// Coalescencia dentro de un aislado. Solo una peticion al origen
// por clave y por aislado.
const enVuelo = new Map();

async function traerCoalescido(clave, traer) {
  const existente = enVuelo.get(clave);
  if (existente) return (await existente).clone();

  const promesa = traer();
  enVuelo.set(clave, promesa);
  try {
    const respuesta = await promesa;
    return respuesta.clone();
  } finally {
    enVuelo.delete(clave);
  }
}
