const registros = trozos.map((texto, i) => ({
  id: `doc:${docId}#c:${i}`,               // determinista: reingestar sobrescribe
  values: data[i],
  metadata: { docId, pos: i, tenant },     // solo lo que vayas a filtrar
}));
await env.INDICE.upsert(registros);

await env.DB.batch(
  trozos.map((texto, i) =>
    env.DB.prepare(
      "INSERT OR REPLACE INTO chunks (id, doc_id, pos, texto) VALUES (?, ?, ?, ?)",
    ).bind(`doc:${docId}#c:${i}`, docId, i, texto),
  ),
);
