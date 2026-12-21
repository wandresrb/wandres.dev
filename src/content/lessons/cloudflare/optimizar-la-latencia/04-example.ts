const cache = caches.default;
const clave = new Request(new URL(req.url).toString(), req);
let res = await cache.match(clave);
if (!res) {
  res = await fetch(URL_ORIGEN);
  res = new Response(res.body, res);
  res.headers.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  ctx.waitUntil(cache.put(clave, res.clone()));
}
return res;
