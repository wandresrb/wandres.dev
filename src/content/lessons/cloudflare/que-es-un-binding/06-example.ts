// modelo tradicional: el codigo puede apuntar a donde quiera
const db = await conectar(process.env.DB_URL ?? urlArbitraria);

// con un binding: solo existe lo declarado, no hay cadena que reapuntar
const filas = await env.DB.prepare('SELECT 1').all();
