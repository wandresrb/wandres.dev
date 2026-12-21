const BYTES_ID = 16;      // uuid binario
const BYTES_CONTADOR = 8; // entero de 64 bits

function metadatoCausal({ replicas, objetos, operaciones, porOperacion }) {
  const porVector = replicas * (BYTES_ID + BYTES_CONTADOR);
  const cuantos = porOperacion ? operaciones : objetos;
  return { porVector, total: porVector * cuantos };
}

metadatoCausal({ replicas: 60, objetos: 1, operaciones: 50_000, porOperacion: false });
// porVector 1440, total 1440 bytes: irrelevante
metadatoCausal({ replicas: 60, objetos: 1, operaciones: 50_000, porOperacion: true });
// porVector 1440, total 72 000 000 bytes: el metadato es el producto
