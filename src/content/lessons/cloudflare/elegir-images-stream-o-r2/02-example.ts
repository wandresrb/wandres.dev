const original = await env.BUCKET.get("clips/a-142.mp4");
const clip = env.MEDIA.input(original.body)
  .transform({ width: 480, height: 270 })
  .output({ mode: "video", duration: "5s" });
return clip.response();
