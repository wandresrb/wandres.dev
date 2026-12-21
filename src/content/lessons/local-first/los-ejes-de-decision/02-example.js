// Eje 2: el conjunto de trabajo, medido y no imaginado.
async function perfilarVolumen(coleccion) {
  const registros = await coleccion.toArray();
  const bytes = registros.reduce(
    (acc, r) => acc + new Blob([JSON.stringify(r)]).size,
    0,
  );
  return {
    n: registros.length,
    mediaBytes: Math.round(bytes / Math.max(registros.length, 1)),
    totalMB: +(bytes / 1_048_576).toFixed(1),
  };
}

// Eje 3: clasificar las consultas que ya escribiste.
const consultas = [
  { nombre: "docsPorAutor", tipo: "rango" },
  { nombre: "docsRecientesConComentarios", tipo: "union" },
  { nombre: "resumenPorEtiqueta", tipo: "agregacion" },
];
const complejas = consultas.filter((c) => c.tipo !== "rango").length;
