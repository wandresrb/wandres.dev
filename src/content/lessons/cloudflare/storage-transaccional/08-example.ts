// varias escrituras bajo una condicion: o se aplican todas, o ninguna
await this.state.storage.transaction(async (txn) => {
  const saldo = (await txn.get<number>("saldo")) ?? 0;
  if (saldo < 100) throw new Error("saldo insuficiente"); // revierte el bloque
  await txn.put("saldo", saldo - 100);
  await txn.put("ultimo-cargo", Date.now());
});
