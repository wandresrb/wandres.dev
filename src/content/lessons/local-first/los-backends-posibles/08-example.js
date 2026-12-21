// El grupo de manejadores hay que instalarlo explicitamente, y es asincrono
const pool = await sqlite3.installOpfsSAHPoolVfs({ initialCapacity: 8 });
const db = new pool.OpfsSAHPoolDb("/cuaderno.sqlite3"); // ruta absoluta obligatoria
// El grupo trae utilidades propias de administracion
pool.getFileNames();
pool.importDb("/cuaderno.sqlite3", bytesDeUnaCopiaDeSeguridad);
