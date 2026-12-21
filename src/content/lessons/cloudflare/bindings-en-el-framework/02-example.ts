export async function loader({ context }: LoaderFunctionArgs) {
  const { env } = context.cloudflare;

  const usuario = await env.DB
    .prepare("SELECT * FROM usuarios WHERE id = ?")
    .bind(1)
    .first();

  const preferencias = await env.KV.get("prefs:1");

  const resumen = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    prompt: "Resume el perfil del usuario en una linea",
  });

  return { usuario, preferencias, resumen };
}
