// Modelo lambda: el codigo fuera del handler corre en el arranque en frio
const db = crearConexion();          // se ejecuta al arrancar la instancia
const modelo = cargarModeloPesado(); // 300 ms extra en cada cold start

export async function handler(evento) {
  // esto ya corre con la instancia caliente
  return await db.consulta(evento.id);
}
