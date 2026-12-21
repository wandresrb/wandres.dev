// Cliente: valida y escribe contra el almacen local, con lecturas en ZQL
async function actualizarTitulo(tx, { id, titulo }) {
  const previo = await tx.query.issue.where("id", id).one().run();
  if (!previo.isLegacy && titulo.length > 100) {
    throw new Error("El titulo es demasiado largo");
  }
  await tx.mutate.issue.update({ id, title: titulo });
}

// Servidor: la misma regla mas lo que solo el servidor puede saber
async function actualizarTituloEnServidor(tx, args) {
  if (await pareceSpam(args.titulo)) throw new Error("Titulo sospechoso");
  await actualizarTitulo(tx, args); // la transaccion de servidor habla ZQL contra Postgres
}
