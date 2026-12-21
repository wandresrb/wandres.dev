interface Env {
  DB: D1Database;                 // fuente de verdad relacional
  MEDIA: R2Bucket;                // bytes opacos
  CACHE: KVNamespace;             // derivados de lectura global
  SALA: DurableObjectNamespace;   // coordinacion por entidad
  CONTABLE: Hyperdrive;           // el Postgres que no se mueve
}
