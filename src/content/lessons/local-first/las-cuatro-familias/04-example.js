// Familia 1: el motor es del navegador, tu expresas rangos sobre indices.
const recientes = await db.docs
  .where("actualizado")
  .above(desde)
  .limit(50)
  .toArray();

// Familia 2: el motor es tuyo, expresas intencion y el planifica.
const { rows } = await pg.query(`
  SELECT d.id, d.titulo, count(c.id) AS comentarios
  FROM docs d LEFT JOIN comentarios c ON c.doc_id = d.id
  WHERE d.actualizado > $1
  GROUP BY d.id, d.titulo
  ORDER BY comentarios DESC
  LIMIT 50
`, [desde]);

// Familia 3: el estado ya esta en memoria, leer es mirar.
const fila = store.getRow("docs", "d17");

// Familia 4: escribes local y alguien mas se ocupa de propagarlo.
const docs = z.query.docs.where("autorId", usuarioActual).limit(50);
