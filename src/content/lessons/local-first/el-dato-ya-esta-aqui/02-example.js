// Cliente-servidor: la clave de cache coincide con la peticion,
// asi que invalidar es nombrar lo que ya sabias nombrar
await api.post('/proyectos/7/notas', nota);
cache.invalidar(['notas', 7]);   // la biblioteca vuelve a pedir por red

// Base local: la escritura termino y el mundo no se ha enterado
await db.ejecutar(
  'INSERT INTO notas (id, proyecto, texto) VALUES (?, ?, ?)',
  [id, 7, texto]
);
// no hay respuesta que inspeccionar ni cabecera que leer:
// la fila esta en disco y la lista de la pantalla sigue siendo la de antes
