import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${env.ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: env.R2_KEY_ID, secretAccessKey: env.R2_SECRET },
});

// Firmar una URL que autoriza SUBIR una clave concreta durante una hora.
const urlSubida = await getSignedUrl(
  s3,
  new PutObjectCommand({ Bucket: "mi-bucket", Key: "usuarios/42/avatar.png", ContentType: "image/png" }),
  { expiresIn: 3600 },
);
// Devuelves urlSubida al cliente; el cliente hace PUT directo a R2.
