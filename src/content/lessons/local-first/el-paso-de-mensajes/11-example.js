// YA NO ES ATOMICO: el await cede el turno
self.onmessage = async ({ data }) => {
  const s = saldo;                    // lees aqui
  await registrarEnDisco(data);       // otro mensaje entra y modifica saldo
  saldo = s + data.importe;           // escribes con un valor caducado
};
