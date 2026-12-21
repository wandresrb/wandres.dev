// modelo tradicional: la app posee el secreto y lo maneja a mano
const url = process.env.DATABASE_URL; // postgres://usuario:clave@host:5432/db
const db = await conectar(url);
const filas = await db.query('SELECT 1');
