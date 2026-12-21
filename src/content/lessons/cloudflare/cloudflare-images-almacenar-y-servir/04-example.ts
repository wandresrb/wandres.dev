const imagen = await env.IMAGES.hosted.upload(request.body, {
  filename: "foto.jpg",
  metadata: { producto: "a-142" },
  creator: usuarioId,
});
return Response.json({ id: imagen.id, variantes: imagen.variants });
