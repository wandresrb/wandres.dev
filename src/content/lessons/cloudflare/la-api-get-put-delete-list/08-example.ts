const { value, metadata } = await env.MI_KV.getWithMetadata("usuario:42", {
  type: "json",
});
