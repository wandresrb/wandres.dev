// Escribir. put devuelve un R2Object con los metadatos resultantes.
const subido = await env.BUCKET.put("informe.pdf", request.body, {
  httpMetadata: { contentType: "application/pdf" },
  customMetadata: { autor: "willy", version: "3" },
});

// Borrar una clave, o muchas de una vez.
await env.BUCKET.delete("informe.pdf");
await env.BUCKET.delete(["tmp/a.bin", "tmp/b.bin", "tmp/c.bin"]);
