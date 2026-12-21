export async function GET({ locals }) {
  const { env } = locals.runtime;
  const valor = await env.CACHE.get("clave");
  return new Response(valor ?? "sin dato");
}
