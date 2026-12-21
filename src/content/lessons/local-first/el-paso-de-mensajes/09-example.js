let saldo = 0;

// ATOMICO: nadie se cuela entre la lectura y la escritura
self.onmessage = ({ data }) => {
  const s = saldo;
  saldo = s + data.importe;
};
