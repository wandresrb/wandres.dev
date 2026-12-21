// worker-configuration.d.ts (generado, no editar a mano)
declare namespace Cloudflare {
  interface Env {
    MI_KV: KVNamespace;
    DB: D1Database;
    MI_BUCKET: R2Bucket;
    AI: Ai;
    MODO: string;
  }
}
interface Env extends Cloudflare.Env {}
