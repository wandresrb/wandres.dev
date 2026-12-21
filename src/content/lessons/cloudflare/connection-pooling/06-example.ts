// CORRECTO: la configuracion viaja con la transaccion que la necesita
await sql.begin(async (tx) => {
  await tx`SET LOCAL statement_timeout = 5000`;
  await tx`UPDATE pedidos SET estado = 'enviado' WHERE id = ${id}`;
});

// ANTIPATRON: transaccion larga solo para conservar un SET
// secuestra una conexion del pool y frena a los demas isolates
