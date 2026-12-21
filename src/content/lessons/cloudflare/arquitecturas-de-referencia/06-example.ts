// El presupuesto no es una alerta a posteriori: es una condicion previa a la llamada.
const gasto = await env.PRESUPUESTO.get(`org:${tenantId}`, "json");
if (gasto.acumulado >= gasto.techoMensual) {
  return Response.json({ error: "presupuesto agotado" }, { status: 429 });
}
const salida = await env.AI.run(modelo, entrada, { gateway: { id: "principal" } });
ctx.waitUntil(env.CONTABILIDAD.send({ tenantId, modelo, tokens: salida.usage }));
