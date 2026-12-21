const registrar: PagesFunction<Env> = async (context) => {
  const inicio = Date.now();
  const respuesta = await context.next();
  context.waitUntil(
    context.env.METRICAS.writeDataPoint({
      blobs: [new URL(context.request.url).pathname],
      doubles: [Date.now() - inicio, respuesta.status],
    }),
  );
  return respuesta;
};

const autorizar: PagesFunction<Env> = async (context) => {
  const token = context.request.headers.get("authorization");
  const identidad = token ? await verificar(token, context.env.CLAVE) : null;
  if (!identidad) return new Response("No autorizado", { status: 401 });
  context.data.identidad = identidad;
  return context.next();
};

export const onRequest = [registrar, autorizar];
