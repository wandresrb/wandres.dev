async function aplicarRemoto(op, reloj, db) {
  if (!Number.isSafeInteger(op.t) || op.t < 0) return; // marca no confiable
  const t = reloj.recibir(op.t);
  // El contador y el dato se guardan juntos, en la misma transaccion
  await db.transaccion(["ops", "meta"], "readwrite", async (tx) => {
    await tx.ops.put({ ...op, tLocal: t });
    await tx.meta.put({ clave: "relojLamport", valor: reloj.t });
  });
}
