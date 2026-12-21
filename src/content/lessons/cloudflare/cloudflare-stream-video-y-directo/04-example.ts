const video = await env.STREAM.upload(urlDelOriginal);
const token = await env.STREAM.video(video.uid).generateToken();
await env.STREAM.video(video.uid).update({ meta: { name: "Clase 07" } });
