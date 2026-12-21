// caduca en una hora a partir de ahora (plazo relativo)
await env.MI_KV.put("sesion:abc", datos, { expirationTtl: 3600 });

// caduca en un instante concreto (fecha absoluta, Unix en segundos)
const medianoche = Math.floor(new Date("2026-08-01T00:00:00Z").getTime() / 1000);
await env.MI_KV.put("promo:verano", datos, { expiration: medianoche });
