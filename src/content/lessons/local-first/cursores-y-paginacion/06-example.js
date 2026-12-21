const indice = tx.objectStore("notas").index("por_libreta_fecha");

// Solo claves: ni un solo valor se deserializa
const soloClaves = indice.openKeyCursor(rango);
const ids = [];
soloClaves.onsuccess = () => {
  const cursor = soloClaves.result;
  if (!cursor) return;
  ids.push(cursor.primaryKey);
  cursor.continue();
};
