// Retomar una subida ya iniciada, con la clave y el uploadId guardados.
const subida = env.BUCKET.resumeMultipartUpload("video.mp4", uploadId);
const parte = await subida.uploadPart(4, siguienteTrozo);
