async function arrancar() {
  const db = await abrirBase();
  const hayDatos = await tieneAlgo(db);

  if (!hayDatos) {
    // Indistinguible de una primera visita: no es un error, es un estado
    await rehidratarDesdeElServidor();   // idempotente y reanudable
    await ofrecerImportarDesdeFichero(); // por si no hay sesion ni red
  }
  return db;
}
