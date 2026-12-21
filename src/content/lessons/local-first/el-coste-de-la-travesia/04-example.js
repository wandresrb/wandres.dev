// Mal: tres cruces y tres transacciones
await db.ejecutar('INSERT INTO notas VALUES (?, ?)', [id, texto]);
await db.ejecutar('UPDATE contadores SET n = n + 1 WHERE k = ?', ['notas']);
await db.ejecutar('INSERT INTO diario VALUES (?, ?)', [id, Date.now()]);

// Bien: un cruce, una transaccion, atomicidad de regalo
await db.lote([
  ['INSERT INTO notas VALUES (?, ?)', [id, texto]],
  ['UPDATE contadores SET n = n + 1 WHERE k = ?', ['notas']],
  ['INSERT INTO diario VALUES (?, ?)', [id, Date.now()]],
]);
