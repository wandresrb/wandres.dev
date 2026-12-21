// El esqueleto comun, expresado como tipo: cada campo es una decision ya tomada.
interface Env {
  ASSETS: Fetcher;                    // el borde que no ejecuta codigo
  NEGOCIO: Service<Negocio>;          // la capa que decide, por RPC
  CONFIG: KVNamespace;                // caliente: mucho leido, poco cambiado
  DB: D1Database;                     // la verdad estructurada
  SALAS: DurableObjectNamespace;      // coordinacion por entidad
  EVENTOS: Queue<Evento>;             // lo que el usuario no espera
}
