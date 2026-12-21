// cada await es un viaje completo: cinco idas y vuelta a la primaria
for (const etiqueta of etiquetas) {
  await env.DB.prepare('INSERT INTO etiquetas (nombre) VALUES (?)').bind(etiqueta).run();
}
