import postgres from 'postgres';

// el driver de siempre; solo cambia la cadena de conexion
const sql = postgres(env.HYPERDRIVE.connectionString);
const filas = await sql`SELECT id, titulo FROM articulos ORDER BY creado DESC LIMIT 20`;
