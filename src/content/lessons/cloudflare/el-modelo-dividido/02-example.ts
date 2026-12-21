export const onRequest: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);
  const destino = new URL(url.pathname.replace(/^\/api/, ""), context.env.API_BASE);
  destino.search = url.search;

  const saliente = new Request(destino, context.request);
  saliente.headers.set("x-origen", "pages");
  saliente.headers.set("x-version-cliente", context.env.VERSION_BUILD);

  return fetch(saliente);
};
