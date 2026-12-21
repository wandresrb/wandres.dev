// Ceder el turno: cierra todo, pausa, avisa. Reanudar es la operacion inversa
async function cederTurno(pool, db) {
  db.close();                 // pausar falla si queda algo abierto
  pool.pauseVfs();            // suelta los manejadores, deja los ficheros
  canal.postMessage("turno-libre");
}

async function tomarTurno(pool) {
  if (pool.isPaused()) await pool.unpauseVfs();
  return new pool.OpfsSAHPoolDb("/app.db");  // rutas absolutas obligatorias
}
