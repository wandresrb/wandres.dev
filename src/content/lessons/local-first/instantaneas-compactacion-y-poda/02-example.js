// Base mas sufijo: la instantanea fija un punto, el registro anade lo posterior
const documento = {
  base: {
    version: { A: 40_000, B: 12_500 },   // hasta donde cubre
    hash: "b7f1c2...",                    // identidad por contenido
    estado: "...",                        // estructura ya materializada
  },
  sufijo: [],                             // operaciones posteriores a la base
};

function abrir(doc) {
  const s = cargar(doc.base.estado);      // sin reconstruir la historia
  for (const op of doc.sufijo) aplicar(s, op);
  return s;                               // coste proporcional al sufijo
}
