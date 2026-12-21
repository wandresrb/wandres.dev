interface Env {
  MEDIA: R2Bucket;            // bytes grandes: video, imagenes, copias
  DB: D1Database;             // el modelo relacional: usuarios, cursos, pedidos
  SALA: DurableObjectNamespace; // coordinacion en vivo por entidad
  CONFIG: KVNamespace;        // lectura masiva, cambio raro, desfase tolerado
  LEGACY: Hyperdrive;         // el Postgres corporativo que no se mueve
}
