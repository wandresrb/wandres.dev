const subida = await env.STREAM.createDirectUpload({ maxDurationSeconds: 600 });
return Response.json({ uploadURL: subida.uploadURL, uid: subida.uid });
