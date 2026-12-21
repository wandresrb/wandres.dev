// first: la primera fila, o null si no hay ninguna
const usuario = await env.DB.prepare('SELECT * FROM usuarios WHERE id = ?').bind(id).first();

// all: todas las filas, en la propiedad results
const { results } = await env.DB
  .prepare('SELECT * FROM usuarios ORDER BY creado_en DESC LIMIT 20')
  .all();

// run: para escrituras; devuelve metadatos de la operacion
const info = await env.DB.prepare('INSERT INTO usuarios (email) VALUES (?)').bind(correo).run();
