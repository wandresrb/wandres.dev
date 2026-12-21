import { AwsClient } from "aws4fetch";

app.post("/api/documentos/subida", async (c) => {
  const usuario = c.get("usuario")!;
  const clave = `org/${usuario.orgId}/${crypto.randomUUID()}`;

  const r2 = new AwsClient({
    accessKeyId: c.env.R2_ACCESS_KEY_ID,
    secretAccessKey: c.env.R2_SECRET_ACCESS_KEY,
    service: "s3",
  });

  const destino = new URL(
    `https://${c.env.R2_CUENTA}.r2.cloudflarestorage.com/${c.env.R2_BUCKET}/${clave}`,
  );
  destino.searchParams.set("X-Amz-Expires", "600");
  const firmada = await r2.sign(new Request(destino, { method: "PUT" }), {
    aws: { signQuery: true },
  });

  await c.env.DB.prepare(
    "INSERT INTO documentos (clave, org, autor, estado) VALUES (?, ?, ?, 'pendiente')",
  ).bind(clave, usuario.orgId, usuario.id).run();

  return c.json({ url: firmada.url, clave });
});
