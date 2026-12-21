// Instalarlo es un paso explicito, y su capacidad es decision tuya
const pool = await sqlite3.installOpfsSAHPoolVfs({
  initialCapacity: 12,      // bases mas journals mas temporales
  directory: ".mi-app",     // aisla esta instancia de otras del mismo origen
});

const db = new pool.OpfsSAHPoolDb("/datos.sqlite3");  // ruta absoluta
