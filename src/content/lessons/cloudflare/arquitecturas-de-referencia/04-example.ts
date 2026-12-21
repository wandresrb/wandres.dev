// El aislamiento no se comprueba en cada consulta: se establece una vez y se transporta.
type Ctx = { tenantId: string; plan: "free" | "pro" };

async function conInquilino(req: Request, env: Env): Promise<Ctx> {
  const claims = await verificarToken(req, env.JWKS);
  if (!claims.tid) throw new Response("sin inquilino", { status: 403 });
  const plan = await env.PLANES.get(claims.tid, "json");
  return { tenantId: claims.tid, plan: plan?.nivel ?? "free" };
}
