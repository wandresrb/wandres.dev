const objeto = await env.BUCKET.get("originales/a-142.jpg");
if (!objeto) return new Response("No existe", { status: 404 });

const salida = await env.IMAGES.input(objeto.body)
  .transform({ width: 640 })
  .transform({ blur: 12 })
  .output({ format: "image/avif", quality: 80 });

return salida.response();
