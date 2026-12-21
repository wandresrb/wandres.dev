// Escribir una particion Parquet del dia; luego la consulta un motor externo.
await env.LAKE.put(`eventos/fecha=2026-07-30/parte-001.parquet`, buffer, {
  httpMetadata: { contentType: "application/vnd.apache.parquet" },
  storageClass: "InfrequentAccess",
});
