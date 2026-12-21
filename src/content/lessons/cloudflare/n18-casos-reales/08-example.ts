// El mismo cliente de S3 de siempre, apuntando a R2.
const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${env.ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: env.R2_KEY_ID, secretAccessKey: env.R2_SECRET },
});
