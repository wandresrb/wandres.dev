// tolera hasta 5 minutos de valor viejo a cambio de lecturas mas calientes
const config = await env.MI_KV.get("config:activa", {
  type: "json",
  cacheTtl: 300,
});
