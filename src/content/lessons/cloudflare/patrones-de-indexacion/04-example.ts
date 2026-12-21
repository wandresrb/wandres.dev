// el identificador codifica documento y posicion: determinista y reconstruible
const fragmentos = trocear(documento.texto, { palabras: 400, solape: 60 });

const vectores = fragmentos.map((texto, i) => ({
  id: `${documento.id}#${String(i).padStart(4, "0")}`,
  values: embeddings[i],
  namespace: documento.cliente,
  metadata: {
    doc_id: documento.id,
    posicion: i,
    idioma: documento.idioma,
    actualizado_en: documento.actualizadoEn,
  },
}));
