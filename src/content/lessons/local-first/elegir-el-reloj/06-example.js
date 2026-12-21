// Tres responsabilidades, tres estructuras, ninguna solapada
const operacion = {
  id: { contador: 42, replica: "r7" }, // identidad y desempate determinista
  hlc: 1738500000123n,                 // cronologia presentable, opcional
  payload: { campo: "titulo", valor: "Borrador" },
};

const documento = {
  resumen: { r7: 42, r3: 118 }, // que tengo ya, para calcular deltas
};

// Ninguna de las dos estructuras se usa para el trabajo de la otra
const yaLoTengo = (op, doc) => op.id.contador <= (doc.resumen[op.id.replica] ?? 0);
