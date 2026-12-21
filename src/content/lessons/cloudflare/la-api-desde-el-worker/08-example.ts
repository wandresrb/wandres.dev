const meta = await env.BUCKET.head("video.mp4");
if (meta) {
  console.log(meta.size, meta.uploaded, meta.httpMetadata.contentType);
}
