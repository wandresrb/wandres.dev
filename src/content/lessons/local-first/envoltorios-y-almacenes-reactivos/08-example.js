// El sintoma que cierra el diagnostico: una union escrita a mano.
async function docsConAutor(desde) {
  const docs = await db.docs.where("actualizado").above(desde).toArray();
  const ids = [...new Set(docs.map((d) => d.autorId))];
  const autores = await db.autores.bulkGet(ids);          // segunda vuelta
  const porId = new Map(autores.filter(Boolean).map((a) => [a.id, a]));
  return docs
    .map((d) => ({ ...d, autor: porId.get(d.autorId) }))
    .filter((d) => d.autor && d.autor.activo)              // filtro en memoria
    .sort((a, b) => b.comentarios - a.comentarios);        // orden en memoria
}
