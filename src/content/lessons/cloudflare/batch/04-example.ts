// una sola llamada para todas las inserciones
const sentencias = etiquetas.map((etiqueta) =>
  env.DB.prepare('INSERT INTO etiquetas (nombre) VALUES (?)').bind(etiqueta),
);
const resultados = await env.DB.batch(sentencias);
