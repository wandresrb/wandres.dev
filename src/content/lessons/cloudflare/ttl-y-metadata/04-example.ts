await env.MI_KV.put("logo.png", bytes, {
  metadata: { contentType: "image/png", version: 3, subidoPor: "ada" },
});

// una sola llamada devuelve valor Y metadata
const { value, metadata } = await env.MI_KV.getWithMetadata("logo.png", {
  type: "stream",
});
