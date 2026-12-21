export async function GET({ locals }) {
  const { env } = locals.runtime;
  const banner = await env.KV.get("banner");
  return new Response(banner ?? "");
}
