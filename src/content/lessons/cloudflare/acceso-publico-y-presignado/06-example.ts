import { GetObjectCommand } from "@aws-sdk/client-s3";

// Firmar una URL que autoriza DESCARGAR un objeto privado durante cinco minutos.
const urlDescarga = await getSignedUrl(
  s3,
  new GetObjectCommand({ Bucket: "mi-bucket", Key: "facturas/2026-07.pdf" }),
  { expiresIn: 300 },
);
