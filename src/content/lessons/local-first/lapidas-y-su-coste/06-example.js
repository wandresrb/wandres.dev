const bytes = (v) => new TextEncoder().encode(JSON.stringify(v)).length;

const vivos = [];
const lapidas = [];
for (let i = 0; i < 20000; i++) {
  if (i % 20 === 0) vivos.push({ id: "A:" + i, ch: "x" });   // sobrevive uno de cada veinte
  else lapidas.push({ id: "A:" + i });
}

bytes(vivos);                     // mil caracteres visibles
bytes(lapidas);                   // diecinueve mil lapidas
bytes(lapidas) / bytes(vivos);    // el estado pesa mas de diez veces el valor
