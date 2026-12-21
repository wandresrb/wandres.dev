async fetch(request: Request, env: Env): Promise<Response> {
  const clave = `originales/${crypto.randomUUID()}.jpg`;
  await env.MEDIA.put(clave, request.body);
  await env.MINIATURAS.send({ clave, tamanos: [256, 1024] });
  return Response.json({ clave }, { status: 202 });
}
