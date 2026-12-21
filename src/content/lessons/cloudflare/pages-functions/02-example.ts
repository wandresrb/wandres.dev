export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { params, env } = context;
  const fila = await env.DB.prepare("SELECT * FROM usuarios WHERE id = ?")
    .bind(params.id)
    .first();
  if (!fila) return new Response("No encontrado", { status: 404 });
  return Response.json(fila);
};

export const onRequestDelete: PagesFunction<Env> = async ({ params, env }) => {
  await env.DB.prepare("DELETE FROM usuarios WHERE id = ?").bind(params.id).run();
  return new Response(null, { status: 204 });
};
