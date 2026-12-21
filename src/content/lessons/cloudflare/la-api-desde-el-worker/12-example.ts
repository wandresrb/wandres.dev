let cursor: string | undefined;
do {
  const pagina = await env.BUCKET.list({ prefix: "fotos/", cursor, limit: 1000 });
  for (const obj of pagina.objects) {
    console.log(obj.key, obj.size);
  }
  cursor = pagina.truncated ? pagina.cursor : undefined;
} while (cursor);
