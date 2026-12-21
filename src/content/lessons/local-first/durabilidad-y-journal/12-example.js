// Un lote largo troceado en transacciones cortas y reanudables
async function importar(filas, tam = 1000) {
  for (let i = 0; i < filas.length; i += tam) {
    db.exec("BEGIN");
    for (const f of filas.slice(i, i + tam)) insertar(f);
    db.exec(`UPDATE progreso SET hecho = ${i + tam}`);  // en la misma transaccion
    db.exec("COMMIT");
  }
}
