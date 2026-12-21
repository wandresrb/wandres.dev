// la entrada elige una clave, no escribe SQL: solo columnas permitidas pasan
const columnas = { fecha: 'creado_en', correo: 'email' } as const;
const columna = columnas[orden] ?? 'creado_en';
const { results } = await env.DB.prepare(`SELECT * FROM usuarios ORDER BY ${columna}`).all();
