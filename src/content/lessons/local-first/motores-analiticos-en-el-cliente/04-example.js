// Ingestion desde Arrow: representacion columnar a ambos lados,
// sin convertir cada fila a objetos de JavaScript.
const c = await db.connect();
await c.insertArrowTable(tabla, { name: "eventos" });

// Un fichero elegido por el usuario, sin cargarlo entero en memoria.
await db.registerFileHandle(
  "local.parquet",
  ficheroElegido,
  DuckDBDataProtocol.BROWSER_FILEREADER,
  true,
);

await c.query(`CREATE TABLE hechos AS SELECT * FROM 'local.parquet'`);
await c.close(); // cerrar la conexion libera memoria
