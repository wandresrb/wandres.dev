const suave = await env.LIMITE_SUAVE.limit({ key: `form:${ip}` });
const duro = await env.LIMITE_DURO.limit({ key: `form:${ip}` });

if (!duro.success) return respuesta429();
const exigirPrueba = !suave.success; // solo a partir del segundo escalon
