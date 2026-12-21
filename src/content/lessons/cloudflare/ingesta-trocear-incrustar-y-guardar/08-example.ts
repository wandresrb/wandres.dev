export async function reingestar(env: Env, docId: string, texto: string) {
  // 1. fuera todo lo viejo, en los dos almacenes
  const viejos = await env.DB.prepare("SELECT id FROM chunks WHERE doc_id = ?")
    .bind(docId).all<{ id: string }>();
  if (viejos.results.length > 0) {
    await env.INDICE.deleteByIds(viejos.results.map((r) => r.id));
    await env.DB.prepare("DELETE FROM chunks WHERE doc_id = ?").bind(docId).run();
  }
  // 2. y ahora la version nueva, entera
  await ingestar(env, docId, texto);
}
