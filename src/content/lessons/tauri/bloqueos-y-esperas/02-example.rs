// mal: si algo falla en medio, la transacción se queda abierta
let tx = conn.transaction()?;
hacer_algo(&tx)?;          // si esto devuelve error, se sale sin cerrar
tx.commit()?;
