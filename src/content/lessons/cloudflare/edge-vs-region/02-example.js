// El patron regional: un host fijo y un pool persistente,
// que solo tiene sentido si el compute vive junto a la base de datos.
const pool = new Pool({
  host: "db.us-east-1.internal",
  max: 20,
  idleTimeoutMillis: 30000,
});
