const ids = res.matches.map((m) => m.id);
const marcas = ids.map(() => "?").join(",");
const { results } = await env.DB.prepare(
  `SELECT id, doc_id, pos, texto FROM chunks WHERE id IN (${marcas})`,
).bind(...ids).all();

// SQL no conserva el orden de relevancia: hay que restaurarlo
const porId = new Map(results.map((r) => [r.id, r]));
const chunks = res.matches.map((m) => ({ ...porId.get(m.id), score: m.score }));
