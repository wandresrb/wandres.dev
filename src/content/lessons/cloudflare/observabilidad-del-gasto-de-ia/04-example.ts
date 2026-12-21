const salida = await env.AI.run(modelo, entrada, { gateway: { id: "mi-gateway" } });
const idLog = env.AI.aiGatewayLogId;

// mas tarde, cuando el usuario valora la respuesta
const gateway = env.AI.gateway("mi-gateway");
await gateway.patchLog(idLog, { feedback: 1, score: 90 });
