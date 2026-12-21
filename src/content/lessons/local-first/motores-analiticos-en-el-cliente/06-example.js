// La tabla no esta en el dispositivo: se consulta donde vive.
await c.query(`
  CREATE TABLE directa AS
    SELECT * FROM 'https://origen/remoto.parquet'
`);

// Y a partir de ahi, SQL analitico normal.
const r = await c.query(`
  SELECT categoria, count(*) AS n, sum(importe) AS total
  FROM directa
  WHERE fecha >= DATE '2026-01-01'
  GROUP BY categoria
  ORDER BY total DESC
`);
